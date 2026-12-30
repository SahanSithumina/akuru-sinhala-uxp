$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot
$sign = Join-Path $PSScriptRoot '..\Akuru-Windows\build\ZXPSignCmd.exe'
if ((git hash-object --no-filters $sign) -ne 'f5df2ed805e04a4d3c6adc722f602d4df6c762f7') {throw "Expected Adobe ZXPSignCmd 4.1.3 x64"}
$compiler=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
# Never sign the development folder. Package only the files below.
$stage=Join-Path $PSScriptRoot 'build\stage'
$panelFiles=@(
    'CSXS\manifest.xml','panel.js','legacy.js','singlish.js',
    'index.html','panel.css','host.jsx','assets\brand.png','assets\credit.png',
    'assets\panel.png','assets\panel@2x.png','assets\panel_x2.png'
)
if(Test-Path -LiteralPath $stage){
    foreach($item in @((Get-Item -LiteralPath $stage)) + @(Get-ChildItem -Force -Recurse -LiteralPath $stage)){
        if($item.Attributes -band [IO.FileAttributes]::ReparsePoint){throw 'Cannot build through linked directories or files.'}
    }
}
foreach($name in $panelFiles){
    $dest=Join-Path $stage $name
    New-Item -ItemType Directory -Path (Split-Path -Parent $dest) -Force | Out-Null
     $source=if($name -in @('legacy.js','singlish.js','assets\credit.png')){'..\Akuru-Windows\panel'}else{'panel'}
    Copy-Item -LiteralPath (Join-Path $source $name) -Destination $dest
}
Copy-Item -LiteralPath '..\LICENSE','..\THIRD_PARTY_NOTICES.md' -Destination $stage
$id=[Guid]::NewGuid().ToString('N')
$cert=Join-Path $PSScriptRoot "build\$id.p12"
$pass=[Guid]::NewGuid().ToString('N')
$archive="build\Akuru-$id.zxp"
try {
    & $sign -selfSignedCert LK Western "Mr Graphic" "Akuru Illustrator panel" $pass $cert
    if($LASTEXITCODE -or !(Test-Path -LiteralPath $cert)){throw "Certificate creation failed"}
    $actual=Get-ChildItem -LiteralPath $stage -File -Force -Recurse | ForEach-Object { $_.FullName.Substring($stage.Length+1) }
    $expected=$panelFiles+@('LICENSE','THIRD_PARTY_NOTICES.md')
    if(Compare-Object $expected $actual){throw 'Unexpected staging files. Start with an empty build/stage directory.'}
    & $sign -sign $stage $archive $cert $pass
    if($LASTEXITCODE -or !(Test-Path -LiteralPath $archive)){throw "CEP package signing failed"}
} finally {
    if(Test-Path -LiteralPath $cert){Remove-Item -LiteralPath $cert}
}
& $sign -verify $archive
if($LASTEXITCODE){throw "CEP package verification failed"}
$compiler=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$common=@('/nologo','/optimize+','/codepage:65001','/reference:System.IO.Compression.dll','/reference:System.Drawing.dll','/reference:System.Windows.Forms.dll',"/resource:$archive,Akuru.zxp",'/resource:panel\assets\brand.png,brand.png')
& $compiler @common /target:exe /define:TEST /out:build\InstallerTest.exe installer\Setup.cs
if($LASTEXITCODE){throw "Test compilation failed"}
& .\build\InstallerTest.exe
if($LASTEXITCODE){throw "Installer test failed"}
& $compiler @common /target:winexe /win32icon:installer\akuru.ico /resource:installer\akuru.ico,Akuru.ico /out:Akuru-Ai-Setup.exe installer\Setup.cs
if($LASTEXITCODE){throw "Setup compilation failed"}
Set-Content -LiteralPath build\latest-archive.txt -Value $archive
Copy-Item -LiteralPath 'Akuru-Ai-Setup.exe' -Destination 'Akuru-Illustrator-Setup.exe'
Copy-Item -LiteralPath 'installer\akuru.ico' -Destination 'Akuru-Illustrator.ico'
Get-FileHash -LiteralPath 'Akuru-Illustrator-Setup.exe'


