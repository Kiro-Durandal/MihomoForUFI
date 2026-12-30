param(
    [Parameter(Mandatory = $false)]
    [ValidatePattern('^[A-Za-z0-9_.-]+$')]
    [string]$Owner = 'Kiro-Durandal',

    [Parameter(Mandatory = $false)]
    [ValidatePattern('^[A-Za-z0-9_.-]+$')]
    [string]$Repository = 'MihomoForUFI',

    [Parameter(Mandatory = $false)]
    [ValidatePattern('^v[A-Za-z0-9._-]+$')]
    [string]$Tag = 'v2.6-rc2.5.1',
    [switch]$Release
)

$ErrorActionPreference = 'Stop'
$sourceRoot = [IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot))
$rootName = 'Mihomo-UFI-Device-Manager-Beta2.6-RC2.5.1'
$assetName = "$rootName-arm64.tar"
$upgradeAssetName = "$rootName-upgrade.tar"
$dist = [IO.Path]::GetFullPath((Join-Path $sourceRoot 'dist'))
$work = [IO.Path]::GetFullPath((Join-Path $sourceRoot '.release-work'))
$payload = Join-Path $work $rootName

$gitMetadataPrefix = [IO.Path]::GetFullPath((Join-Path $sourceRoot '.git')) + [IO.Path]::DirectorySeparatorChar
$testFixturePrefix = Join-Path $sourceRoot '.test-config-transaction-'

if ($Tag -ne 'v2.6-rc2.5.1') {
    throw 'This RC2.5.1 source only accepts the immutable tag v2.6-rc2.5.1.'
}
if ($Owner -cne 'Kiro-Durandal' -or $Repository -cne 'MihomoForUFI') {
    throw 'This release source is pinned to Kiro-Durandal/MihomoForUFI.'
}

foreach ($target in @($dist, $work)) {
    if (-not $target.StartsWith($sourceRoot + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) {
        throw "Unsafe build path: $target"
    }
    if ((Test-Path -LiteralPath $target) -and ((Get-Item -LiteralPath $target -Force).Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        throw "Build output must not be a link: $target"
    }
}

$runtimeVersion = 'v1.19.34'
$runtimeAssetName = "mihomo-android-arm64-v8-$runtimeVersion.gz"
$runtimePath = Join-Path $sourceRoot "runtime/$runtimeAssetName"
$runtimeLicensePath = Join-Path $sourceRoot 'runtime\LICENSE.mihomo'
$runtimeProvenancePath = Join-Path $sourceRoot 'runtime\MIHOMO-PROVENANCE.md'
$runtimeSourceAssetName = "mihomo-$runtimeVersion-source.tar.gz"
$runtimeSourceArchivePath = Join-Path $sourceRoot "runtime/$runtimeSourceAssetName"
$expectedGzipBytes = 21755016
$expectedGzipSha256 = '48a71fc6a68e2909587176e0ab7185d8f2fac298fa96ccdacf30ea86ab2359b5'
$expectedRuntimeBytes = 64007896
$expectedRuntimeSha256 = '1369bebba2b7a6fe971fe6ece0cb5aa18c81e49c89dd8340f43e5e7583d3da36'
$expectedLicenseSha256 = '3972dc9744f6499f0f9b2dbf76696f2ae7ad8af9b23dde66d6af86c9dfb36986'
$expectedRuntimeSourceBytes = 1299232
$expectedRuntimeSourceSha256 = 'e3284a44f1052f1c454c90d418faa244516c2470bf232b455ea18fc4f5fa6028'

function Assert-PinnedFile($file, $bytes, $sha256) {
    if (-not (Test-Path -LiteralPath $file -PathType Leaf) -or (Get-Item -LiteralPath $file).Length -ne $bytes -or
        (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash.ToLowerInvariant() -ne $sha256) {
        throw "Missing or invalid pinned upstream asset: $file"
    }
}
Assert-PinnedFile $runtimePath $expectedGzipBytes $expectedGzipSha256
Assert-PinnedFile $runtimeSourceArchivePath $expectedRuntimeSourceBytes $expectedRuntimeSourceSha256

# Stream the official gzip once to verify its ELF and expanded hash. Its
# compressed bytes can then go straight into the installer.
$runtimeStream = [IO.File]::OpenRead($runtimePath)
$decompressor = [IO.Compression.GZipStream]::new($runtimeStream, [IO.Compression.CompressionMode]::Decompress)
$runtimeHeader = [byte[]]::new(20)
$buffer = [byte[]]::new(131072)
$hasher = [Security.Cryptography.IncrementalHash]::CreateHash([Security.Cryptography.HashAlgorithmName]::SHA256)
try {
    $decompressor.ReadExactly($runtimeHeader)
    $hasher.AppendData($runtimeHeader)
    $total = $runtimeHeader.Length
    while (($length = $decompressor.Read($buffer, 0, $buffer.Length)) -gt 0) {
        $total += $length
        if ($total -gt $expectedRuntimeBytes) { throw 'Runtime exceeds its expected expanded size.' }
        $hasher.AppendData($buffer, 0, $length)
    }
    $unpackedHash = [Convert]::ToHexString($hasher.GetHashAndReset()).ToLowerInvariant()
    if ($total -ne $expectedRuntimeBytes -or $unpackedHash -ne $expectedRuntimeSha256 -or
        $runtimeHeader[0] -ne 0x7f -or $runtimeHeader[1] -ne 0x45 -or
        $runtimeHeader[2] -ne 0x4c -or $runtimeHeader[3] -ne 0x46 -or
        $runtimeHeader[4] -ne 2 -or $runtimeHeader[5] -ne 1 -or
        [BitConverter]::ToUInt16($runtimeHeader, 18) -ne 183) {
        throw 'Expanded runtime does not match the pinned Android ELF64 AArch64 binary.'
    }
} finally {
    $hasher.Dispose()
    $decompressor.Dispose()
    $runtimeStream.Dispose()
}
if (-not (Test-Path -LiteralPath $runtimeLicensePath -PathType Leaf) -or
    (Get-FileHash -LiteralPath $runtimeLicensePath -Algorithm SHA256).Hash.ToLowerInvariant() -ne $expectedLicenseSha256) {
    throw 'runtime/LICENSE.mihomo is missing or differs from the pinned upstream GPL-3.0 license.'
}
if (-not (Test-Path -LiteralPath $runtimeProvenancePath -PathType Leaf)) {
    throw 'runtime/MIHOMO-PROVENANCE.md is missing.'
}
$runtimeSourceEntries = @(& tar -tzf $runtimeSourceArchivePath)
if ($LASTEXITCODE -ne 0) {
    throw 'The Mihomo corresponding-source archive cannot be listed by tar.'
}
foreach ($requiredEntry in @(
    "mihomo-$($runtimeVersion.TrimStart('v'))/LICENSE",
    "mihomo-$($runtimeVersion.TrimStart('v'))/go.mod",
    "mihomo-$($runtimeVersion.TrimStart('v'))/main.go"
)) {
    if ($runtimeSourceEntries -cnotcontains $requiredEntry) {
        throw "The Mihomo corresponding-source archive is missing $requiredEntry."
    }
}

$template = Join-Path $sourceRoot 'config\config.template.yaml'
$templateText = Get-Content -LiteralPath $template -Raw
if ($templateText.Contains('__REVIEW_REQUIRED__')) {
    throw 'config.template.yaml is still marked __REVIEW_REQUIRED__.'
}
$unresolved = [regex]::Matches($templateText, '__[A-Z0-9_]+__') |
    ForEach-Object Value |
    Where-Object { $_ -ne '__SUBSCRIPTION_URL__' } |
    Sort-Object -Unique
if ($unresolved) {
    throw "Unresolved configuration placeholders: $($unresolved -join ', ')"
}
$subscriptionPlaceholders = [regex]::Matches($templateText, '(?m)^    url: __SUBSCRIPTION_URL__\r?$')
if ($subscriptionPlaceholders.Count -ne 1) {
    throw 'config.template.yaml must contain exactly one main subscription placeholder.'
}
$controllerDefaults = [regex]::Matches($templateText, '(?m)^external-controller: 0\.0\.0\.0:9099\r?$')
if ($controllerDefaults.Count -ne 1) {
    throw 'config.template.yaml must expose the reviewed controller endpoint 0.0.0.0:9099.'
}
$controllerSecrets = [regex]::Matches($templateText, "(?m)^secret: '123456'\r?$")
$allControllerSecrets = [regex]::Matches($templateText, '(?m)^secret\s*:.*\r?$')
if ($controllerSecrets.Count -ne 1 -or $allControllerSecrets.Count -ne 1) {
    throw 'config.template.yaml must contain the requested initial controller secret.'
}
if ($templateText -match '(?m)^proxies\s*:\s*\r?$') {
    throw 'config.template.yaml must not contain inline proxy nodes.'
}
if ($templateText -match '(?mi)^\s+(?:server|server-port|uuid|password|private-key|client-id|client-secret|short-id|psk|token)\s*:') {
    throw 'config.template.yaml contains a node address or credential field.'
}

$jsPath = Join-Path $sourceRoot 'mihomo-ufi-device-manager-beta2.6-rc2.5.1.js'
$jsText = Get-Content -LiteralPath $jsPath -Raw
$embeddedPattern = '(?m)^  const EMBEDDED_RELEASE = [^\r\n]+;$'
if ([regex]::Matches($jsText, $embeddedPattern).Count -ne 1) { throw 'Missing or ambiguous JS release marker' }

$scanFiles = Get-ChildItem -LiteralPath $sourceRoot -Recurse -Force -File |
    Where-Object {
        $_.FullName -notlike "$dist*" -and
        $_.FullName -notlike "$work*" -and
        -not $_.FullName.StartsWith($testFixturePrefix, [StringComparison]::OrdinalIgnoreCase) -and
        -not $_.FullName.StartsWith($gitMetadataPrefix, [StringComparison]::OrdinalIgnoreCase) -and
        $_.Name -ne 'direct-ipv4.txt' -and
        $_.Name -ne 'mihomo'
    }
$forbidden = @(
    '-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----',
    '(?i)\b(?:ss|ssr|vmess|vless|trojan|hysteria2?|tuic|wireguard)://',
    '(?i)(?:token|password|passwd|private-key)\s*:\s*["''][^_<{][^"'']+["'']',
    '(?i)https?://[^\s"'']+[?&](?:token|key|auth|password)=[^\s&"'']+',
    '(?i)\b[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\b'
)
foreach ($file in $scanFiles) {
    if ($file.Extension -notin @('.sh', '.js', '.go', '.md', '.yaml', '.yml', '.json', '.txt', '.ps1', '')) { continue }
    $text = Get-Content -LiteralPath $file.FullName -Raw -ErrorAction SilentlyContinue
    foreach ($pattern in $forbidden) {
        if ($text -match $pattern) {
            throw "Potential credential pattern in $($file.FullName). Review it manually."
        }
    }
}



if (Test-Path -LiteralPath $work) { Remove-Item -LiteralPath $work -Recurse -Force }
if (Test-Path -LiteralPath $dist) { Remove-Item -LiteralPath $dist -Recurse -Force }
New-Item -ItemType Directory -Path $payload -Force | Out-Null
New-Item -ItemType Directory -Path $dist -Force | Out-Null

# Compile a standalone, on-demand Android helper. Neither Go nor a YAML
# runtime is needed on the device. Include it in both release variants.
$helperPath = Join-Path $work 'stage2'
$helperArchive = Join-Path $work 'stage2.gz'
$previous = @($env:GOOS,$env:GOARCH,$env:CGO_ENABLED)
Push-Location (Join-Path $sourceRoot 'bootstrap')
try {
    $env:GOOS='android'
    $env:GOARCH='arm64'
    $env:CGO_ENABLED='0'
    & go build -mod=readonly -trimpath -buildvcs=false -ldflags="-s -w" -o $helperPath .
    if ($LASTEXITCODE -ne 0) { throw 'Stage2 build failed' }
} finally {
    $env:GOOS,$env:GOARCH,$env:CGO_ENABLED = $previous
    Pop-Location
}
$helperBytes=[IO.File]::ReadAllBytes($helperPath)
if ([BitConverter]::ToUInt16($helperBytes,18) -ne 183 -or [BitConverter]::ToUInt16($helperBytes,16) -ne 3) {
    throw 'Expected a PIE Android ARM64 executable'
}
$stream=[IO.File]::Create($helperArchive)
$encoder=[IO.Compression.GZipStream]::new($stream,[IO.Compression.CompressionLevel]::SmallestSize)
try { $encoder.Write($helperBytes,0,$helperBytes.Length) } finally { $encoder.Dispose(); $stream.Dispose() }
Copy-Item -LiteralPath $helperArchive -Destination $payload
$payloadItems = @(
    'bootstrap/licenses',
    'STAGE2.md',
    'AUDIT.md',
    'CHANGELOG.md',
    'CONFIG-REVIEW.md',
    'LICENSE',
    'README.md',
    'SECURITY.md',
    'THIRD_PARTY_NOTICES.md',
    'install.sh',
    'install-upgrade.sh',
    'ufi-backend.sh',
    'scripts',
    'config/config.template.yaml',
    'rules/GamePlatform.yaml',
    'runtime/LICENSE.mihomo',
    'runtime/MIHOMO-PROVENANCE.md',
    'runtime/README.md',
    'tools/check-forwarding.sh'
)
foreach ($item in $payloadItems) {
    $target = Join-Path $payload $item
    New-Item -ItemType Directory -Path (Split-Path -Parent $target) -Force | Out-Null
    Copy-Item -LiteralPath (Join-Path $sourceRoot $item) -Destination $target -Recurse
}
$payloadGzipPath = Join-Path $payload 'runtime\mihomo.gz'
Copy-Item -LiteralPath $runtimePath -Destination $payloadGzipPath

$hashLines = Get-ChildItem -LiteralPath $payload -Recurse -File |
    Where-Object Name -ne 'SHA256SUMS.txt' |
    Sort-Object FullName |
    ForEach-Object {
        $relative = [IO.Path]::GetRelativePath($payload, $_.FullName).Replace('\', '/')
        $hash = (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
        "$hash  $relative"
    }
[IO.File]::WriteAllText((Join-Path $payload 'SHA256SUMS.txt'), ([string]::Join("`n", $hashLines) + "`n"), [Text.UTF8Encoding]::new($false))

$asset = Join-Path $dist $assetName
Push-Location $work
try {
    & tar -cf $asset $rootName
    if ($LASTEXITCODE -ne 0) { throw 'tar failed.' }
} finally {
    Pop-Location
}

$assetInfo = Get-Item -LiteralPath $asset
$assetHash = (Get-FileHash -LiteralPath $asset -Algorithm SHA256).Hash.ToLowerInvariant()
$assetUrl = "https://github.com/$Owner/$Repository/releases/download/$Tag/$assetName"
# Existing installs already have the core: publish a script-only upgrade too.
$upgradeParent = Join-Path $work 'upgrade'
$upgradePayload = Join-Path $upgradeParent $rootName
New-Item -ItemType Directory -Path $upgradePayload -Force | Out-Null
Copy-Item -LiteralPath $helperArchive -Destination $upgradePayload
# The already imported UI performs the upgrade and is shipped separately.
foreach ($item in ($payloadItems | Where-Object { -not $_.StartsWith('runtime/') -and -not $_.EndsWith('.js') })) {
    $target = Join-Path $upgradePayload $item
    New-Item -ItemType Directory -Path (Split-Path -Parent $target) -Force | Out-Null
    Copy-Item -LiteralPath (Join-Path $sourceRoot $item) -Destination $target -Recurse
}
$upgradeHashLines = Get-ChildItem -LiteralPath $upgradePayload -Recurse -File |
    Sort-Object FullName | ForEach-Object {
        $relative = [IO.Path]::GetRelativePath($upgradePayload, $_.FullName).Replace('\', '/')
        $hash = (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
        "$hash  $relative"
    }
[IO.File]::WriteAllText((Join-Path $upgradePayload 'SHA256SUMS.txt'),
    ([string]::Join("`n", $upgradeHashLines) + "`n"), [Text.UTF8Encoding]::new($false))
$upgradeAsset = Join-Path $dist $upgradeAssetName
Push-Location $upgradeParent
try {
    & tar -cf $upgradeAsset $rootName
    if ($LASTEXITCODE -ne 0) { throw 'upgrade tar failed.' }
} finally { Pop-Location }
$upgradeHash = (Get-FileHash -LiteralPath $upgradeAsset -Algorithm SHA256).Hash.ToLowerInvariant()
$runtimeSourceAssetPath = Join-Path $dist $runtimeSourceAssetName
Copy-Item -LiteralPath $runtimeSourceArchivePath -Destination $runtimeSourceAssetPath
$runtimeSourceUrl = "https://github.com/$Owner/$Repository/releases/download/$Tag/$runtimeSourceAssetName"
$manifest = [ordered]@{
    schema = 1
    version = '2.6-RC2.5.1'
    published = [bool]$Release
    local_build = -not $Release
    package = [ordered]@{
        name = $assetName
        root_dir = $rootName
        url = $assetUrl
        sha256 = $assetHash
        bytes = $assetInfo.Length
    }
    upgrade_package = [ordered]@{
        name = $upgradeAssetName
        root_dir = $rootName
        url = "https://github.com/$Owner/$Repository/releases/download/$Tag/$upgradeAssetName"
        sha256 = $upgradeHash
        bytes = (Get-Item -LiteralPath $upgradeAsset).Length
    }
    third_party_source = [ordered]@{
        component = 'MetaCubeX/mihomo'
        version = $runtimeVersion
        license = 'GPL-3.0-only'
        name = $runtimeSourceAssetName
        url = $runtimeSourceUrl
        upstream = "https://github.com/MetaCubeX/mihomo/tree/$runtimeVersion"
        sha256 = $expectedRuntimeSourceSha256
        bytes = $expectedRuntimeSourceBytes
    }
}
$manifestPath = Join-Path $dist 'release-manifest.json'
$manifestJson = ($manifest | ConvertTo-Json -Depth 5).Replace("`r`n", "`n") + "`n"
[IO.File]::WriteAllText($manifestPath, $manifestJson, [Text.UTF8Encoding]::new($false))
[IO.File]::WriteAllText((Join-Path $sourceRoot 'release-manifest.json'), $manifestJson, [Text.UTF8Encoding]::new($false))

$jsAssetPath = Join-Path $dist (Split-Path -Leaf $jsPath)
# Both archives exclude the JS so embedded hashes have no circular dependency.
$embedded = [ordered]@{
    schema = $manifest.schema
    version = $manifest.version
    core = $runtimeVersion
    package = $manifest.package
    upgrade_package = $manifest.upgrade_package
} | ConvertTo-Json -Depth 4 -Compress
$jsText = [regex]::Replace($jsText, $embeddedPattern, "  const EMBEDDED_RELEASE = $embedded;")
[IO.File]::WriteAllText($jsPath, $jsText, [Text.UTF8Encoding]::new($false))
[IO.File]::WriteAllText($jsAssetPath, $jsText, [Text.UTF8Encoding]::new($false))
$releaseChecksumPath = Join-Path $dist 'SHA256SUMS.release.txt'
$releaseHashLines = Get-ChildItem -LiteralPath $dist -File |
    Where-Object Name -ne 'SHA256SUMS.release.txt' |
    Sort-Object Name |
    ForEach-Object {
        $hash = (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
        "$hash  $($_.Name)"
    }
[IO.File]::WriteAllText(
    $releaseChecksumPath,
    ([string]::Join("`n", $releaseHashLines) + "`n"),
    [Text.UTF8Encoding]::new($false)
)

$sourceChecksumPath = Join-Path $sourceRoot 'SHA256SUMS.txt'
$sourceHashLines = Get-ChildItem -LiteralPath $sourceRoot -Recurse -Force -File |
    Where-Object {
        $_.FullName -ne $sourceChecksumPath -and
        $_.FullName -ne $runtimePath -and
        $_.FullName -ne $runtimeSourceArchivePath -and
        $_.Name -ne 'direct-ipv4.txt' -and
        $_.FullName -notlike "$dist*" -and
        $_.FullName -notlike "$work*" -and
        -not $_.FullName.StartsWith($testFixturePrefix, [StringComparison]::OrdinalIgnoreCase) -and
        -not $_.FullName.StartsWith($gitMetadataPrefix, [StringComparison]::OrdinalIgnoreCase)
    } |
    Sort-Object FullName |
    ForEach-Object {
        $relative = [IO.Path]::GetRelativePath($sourceRoot, $_.FullName).Replace('\', '/')
        $hash = (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
        "$hash  $relative"
    }
[IO.File]::WriteAllText(
    $sourceChecksumPath,
    ([string]::Join("`n", $sourceHashLines) + "`n"),
    [Text.UTF8Encoding]::new($false)
)

Write-Host "Built: $asset"
Write-Host "Upgrade without Mihomo core: $upgradeAsset"
Write-Host "Manifest: $manifestPath"
Write-Host "UFI-Tools front end: $jsAssetPath"
Write-Host "Release checksums: $releaseChecksumPath"
Write-Host "Mihomo corresponding source: $runtimeSourceAssetPath"
Write-Host "Mihomo source SHA-256: $expectedRuntimeSourceSha256"
Write-Host "SHA-256: $assetHash"
Write-Host "Embedded both TAR checksums for $Tag"
Write-Host 'The source manifest and SHA256SUMS.txt were refreshed for the release commit.'
