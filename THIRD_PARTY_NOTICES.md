# Third-party notices

The original Mihomo UFI-Tools manager code and documentation in this
repository are licensed under the MIT License in the repository root.

Release packages also contain the following independent third-party program:

## MetaCubeX/mihomo v1.19.34

- Project: https://github.com/MetaCubeX/mihomo
- Release: https://github.com/MetaCubeX/mihomo/releases/tag/v1.19.34
- License: GNU General Public License version 3 (`GPL-3.0-only`)
- License text in the installer payload: `runtime/LICENSE.mihomo`
- Provenance record: `runtime/MIHOMO-PROVENANCE.md`
- Unmodified AArch64 executable SHA-256:
  `1369bebba2b7a6fe971fe6ece0cb5aa18c81e49c89dd8340f43e5e7583d3da36`
- Original compressed asset SHA-256:
  `48a71fc6a68e2909587176e0ab7185d8f2fac298fa96ccdacf30ea86ab2359b5`
- Corresponding source archive release asset:
  `mihomo-v1.19.34-source.tar.gz`
- Corresponding source archive SHA-256:
  `e3284a44f1052f1c454c90d418faa244516c2470bf232b455ea18fc4f5fa6028`
- Upstream source tag: https://github.com/MetaCubeX/mihomo/tree/v1.19.34

The source archive is distributed beside, rather than inside, the installer
archive so that it is easy to inspect and download independently.

The MIT License for this project's original files does not relicense Mihomo.
Mihomo remains governed by the GNU GPL version 3. This project is not affiliated
with or endorsed by MetaCubeX.

## MiCatty subscription helper

The standalone stage2 executable includes the Go standard library and
golang.org/x/net/publicsuffix v0.65.0 (BSD), and go.yaml.in/yaml/v3 v3.0.6
(MIT and Apache-2.0). See bootstrap/licenses for license texts and notices.
The Public Suffix List data uses MPL 2.0. The corresponding source is available
at https://github.com/publicsuffix/list/tree/d6c92f1bbb7433e5db7b8405c25d4035fb8ff376
and the license at https://mozilla.org/MPL/2.0/.

## TweetNaCl.js 1.0.3

The entry plugin uses TweetNaCl.js (nacl-fast.min.js) for Ed25519 verification. Source https://github.com/dchest/tweetnacl-js . See frontend/vendor/LICENSE for the public domain dedication.
