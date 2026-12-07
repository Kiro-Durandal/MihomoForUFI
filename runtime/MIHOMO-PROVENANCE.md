# Mihomo runtime provenance

The installer carries the official gzip as `runtime/mihomo.gz` after verifying
the compressed digest, ELF header and expanded executable digest.

- Project: MetaCubeX/mihomo
- Version/tag: `v1.19.34`
- Release: https://github.com/MetaCubeX/mihomo/releases/tag/v1.19.34
- Corresponding source: https://github.com/MetaCubeX/mihomo/tree/v1.19.34
- Original asset: `mihomo-android-arm64-v8-v1.19.34.gz`
- Original asset URL: https://github.com/MetaCubeX/mihomo/releases/download/v1.19.34/mihomo-android-arm64-v8-v1.19.34.gz
- Original asset bytes: `21755016`
- Original asset SHA-256: `48a71fc6a68e2909587176e0ab7185d8f2fac298fa96ccdacf30ea86ab2359b5`
- Decompressed executable bytes: `64007896`
- Decompressed executable SHA-256: `1369bebba2b7a6fe971fe6ece0cb5aa18c81e49c89dd8340f43e5e7583d3da36`
- Binary format: ELF64, little-endian, AArch64 (`e_machine=183`)
- Embedded version marker: `v1.19.34`
- Embedded Go marker: `go1.26.11`
- Verified on: `2026-12-07`

The corresponding tag archive is a separate companion asset.

- Source asset: `mihomo-v1.19.34-source.tar.gz`
- Source asset bytes: `1299232`
- Source asset SHA-256: `e3284a44f1052f1c454c90d418faa244516c2470bf232b455ea18fc4f5fa6028`
- Archive root: `mihomo-1.19.34/`

Mihomo is distributed under GNU GPL version 3. The upstream license text is
included verbatim as `runtime/LICENSE.mihomo`. Keep the license and this
provenance file beside every release payload that contains the executable, and
keep the corresponding source archive available with that release.
