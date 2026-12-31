param([ValidateSet('prepare','finish')][string]$Phase='prepare')
$ErrorActionPreference='Stop'
# CI reconstructs the signed artifacts with detached signatures only.
if ($env:MICATTY_VERIFY_SIGNATURES -eq '1') {
  & node (Join-Path $PSScriptRoot 'sign.cjs') $Phase
  if($LASTEXITCODE){throw 'Release signature verification failed'}
  return
}
# On Windows store only the CurrentUser DPAPI envelope outside the source tree.
$temporary = -not $env:MICATTY_SIGNING_DER_HEX
try {
  if($temporary){
    if(-not $IsWindows){throw 'Set MICATTY_SIGNING_DER_HEX on the signing runner.'}
    $location=Join-Path $PSScriptRoot '../../.micatty-tools/micatty-ed25519.dpapi'
    $scope=[Security.Cryptography.DataProtectionScope]::CurrentUser
    if(-not (Test-Path -LiteralPath $location)){
      if(Test-Path -LiteralPath (Join-Path $PSScriptRoot '../frontend/public.hex')){throw 'The existing signing key is required.'}
      [IO.Directory]::CreateDirectory((Split-Path -Parent $location)) | Out-Null
      $hex=& node -e "const c=require('node:crypto');process.stdout.write(c.generateKeyPairSync('ed25519').privateKey.export({format:'der',type:'pkcs8'}).toString('hex'))"
      if($LASTEXITCODE -ne 0 -or $hex.Length -lt 64){throw 'Key generation failed'}
      $protected=[Security.Cryptography.ProtectedData]::Protect([Convert]::FromHexString($hex),$null,$scope)
      $stream=[IO.File]::Open($location,[IO.FileMode]::CreateNew)
      try{$stream.Write($protected,0,$protected.Length)}finally{$stream.Dispose()}
    }
    $env:MICATTY_SIGNING_DER_HEX=[Convert]::ToHexString([Security.Cryptography.ProtectedData]::Unprotect([IO.File]::ReadAllBytes($location),$null,$scope))
  }
  & node (Join-Path $PSScriptRoot 'sign.cjs') $Phase
  if($LASTEXITCODE){throw 'Signing failed'}
} finally { if($temporary){Remove-Item Env:MICATTY_SIGNING_DER_HEX -ErrorAction SilentlyContinue} }
