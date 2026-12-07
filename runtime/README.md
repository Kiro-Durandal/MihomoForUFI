# Runtime payload

The local release workspace uses the pinned Android arm64 runtime and its
corresponding upstream source archive.

```text
runtime/mihomo-android-arm64-v8-v1.19.34.gz
runtime/mihomo-v1.19.34-source.tar.gz
```

Its exact version, upstream URLs, compressed/decompressed SHA-256 values and
ELF architecture are recorded in `MIHOMO-PROVENANCE.md`. The upstream GPL-3.0
license is stored as `LICENSE.mihomo`. Both metadata files belong in source
control. The build script verifies both downloaded files. The full installer
contains the official gzip unchanged and expands it before use.

The source archive is Git-ignored and copied to `dist/` as a separate release
asset. See `MIHOMO-PROVENANCE.md` for download links and hashes.

The installer accepts optional offline seed assets in a manually prepared
package. The standard release includes only the allowlisted runtime files.

```text
runtime/ui/
runtime/providers/
runtime/GeoIP.dat
runtime/GeoSite.dat
runtime/country.mmdb
runtime/geoip.metadb
```

Do not copy a personal `config.yaml`, provider cache, logs, cache database or
subscription response into this directory. The release archive SHA-256 and
byte size must be written to `release-manifest.json` after the archive is built.

