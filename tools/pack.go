// Reproduce the signed release on Windows and Linux without copying signing keys.
package main

import (
	"archive/tar"
	"compress/gzip"
	"crypto/sha256"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"time"
)

func check(err error) {
	if err != nil {
		panic(err)
	}
}

func main() {
	if len(os.Args) != 4 {
		panic("expected gzip|tar source destination")
	}
	kind, src, dest := os.Args[1], os.Args[2], os.Args[3]
	f, err := os.Create(dest)
	check(err)
	if kind == "gzip" {
		buf, err := os.ReadFile(src)
		check(err)
		gz, err := gzip.NewWriterLevel(f, gzip.BestCompression)
		check(err)
		_, err = gz.Write(buf)
		check(err)
		check(gz.Close())
		check(f.Close())
		return
	}
	if kind != "tar" {
		panic("unknown package type")
	}
	tree := os.DirFS(src)
	var entries []string
	check(fs.WalkDir(tree, ".", func(name string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if !d.IsDir() && !d.Type().IsRegular() {
			return fmt.Errorf("unsupported file %s", name)
		}
		if name != "SHA256SUMS.txt" {
			entries = append(entries, name)
		}
		return nil
	}))
	sort.Strings(entries)
	var sums strings.Builder
	for _, name := range entries {
		info, err := fs.Stat(tree, name)
		check(err)
		if info.IsDir() {
			continue
		}
		buf, err := fs.ReadFile(tree, name)
		check(err)
		fmt.Fprintf(&sums, "%x  %s\n", sha256.Sum256(buf), name)
	}
	check(os.WriteFile(filepath.Join(src, "SHA256SUMS.txt"), []byte(sums.String()), 0644))
	entries = append(entries, "SHA256SUMS.txt")
	out := tar.NewWriter(f)
	for _, name := range entries {
		info, err := fs.Stat(tree, name)
		check(err)
		path := filepath.Base(src)
		if name != "." {
			path += "/" + name
		}
		h := &tar.Header{Name: path, Mode: 0644, Typeflag: tar.TypeReg, Format: tar.FormatUSTAR, ModTime: time.Unix(1704067200, 0)}
		if info.IsDir() {
			h.Typeflag = tar.TypeDir
			h.Mode = 0755
			h.Name += "/"
		} else {
			h.Size = info.Size()
			if strings.HasSuffix(name, ".sh") {
				h.Mode = 0755
			}
		}
		check(out.WriteHeader(h))
		if !info.IsDir() {
			data, err := fs.ReadFile(tree, name)
			check(err)
			_, err = out.Write(data)
			check(err)
		}
	}
	check(out.Close())
	check(f.Close())
}
