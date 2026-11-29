[CmdletBinding()]
param(
    [ValidateSet('Debug', 'Release')]
    [string]$Configuration = 'Debug',
    [ValidateSet('All', 'HelloTriangle', 'MovingTriangle', 'TransformTriangle', 'CubeCamera', 'TexturedCube')]
    [string]$Target = 'All',
    [switch]$Test,
    [switch]$Run
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

# Works from ordinary PowerShell; a Developer Command Prompt is not required.
$cmakeCommand = Get-Command cmake -ErrorAction SilentlyContinue
if ($cmakeCommand) {
    $renderLabCmake = $cmakeCommand.Source
} else {
    $vswhere = Join-Path ${env:ProgramFiles(x86)} 'Microsoft Visual Studio\Installer\vswhere.exe'
    $installation = $null
    if (Test-Path -LiteralPath $vswhere) {
        $installation = & $vswhere -latest -version '[17.0,18.0)' -products '*' -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath
    }
    if (-not $installation) {
        $candidate = Join-Path $env:ProgramFiles 'Microsoft Visual Studio\2022\Community'
        if (Test-Path -LiteralPath $candidate) { $installation = $candidate }
    }
    if (-not $installation) { throw 'Visual Studio 2022 C++ tools were not found. Install Desktop development with C++.' }
    $renderLabCmake = Join-Path $installation 'Common7\IDE\CommonExtensions\Microsoft\CMake\CMake\bin\cmake.exe'
    if (-not (Test-Path -LiteralPath $renderLabCmake)) { throw 'Install C++ CMake tools for Windows through Visual Studio Installer.' }
}

Push-Location -LiteralPath $PSScriptRoot
try {
    & $renderLabCmake --preset vs2022
    if ($LASTEXITCODE -ne 0) { throw "CMake configure failed ($LASTEXITCODE)." }
    $buildArguments = @('--build', '--preset', $Configuration.ToLowerInvariant(), '--parallel')
    if ($Target -ne 'All') {
        $buildArguments += @('--target', $Target)
        if ($Test -and $Target -eq 'MovingTriangle') { $buildArguments += 'MovingTriangleTests' }
        if ($Test -and $Target -eq 'TransformTriangle') { $buildArguments += 'TransformTriangleTests' }
        if ($Test -and $Target -eq 'CubeCamera') { $buildArguments += 'CubeCameraTests' }
        if ($Test -and $Target -eq 'TexturedCube') { $buildArguments += 'TextureTests' }
    }
    & $renderLabCmake @buildArguments
    if ($LASTEXITCODE -ne 0) { throw "Build failed ($LASTEXITCODE)." }
    if ($Test) {
        $renderLabCtest = Join-Path (Split-Path -Parent $renderLabCmake) 'ctest.exe'
        $testArguments = @('--test-dir', 'build', '-C', $Configuration, '--output-on-failure')
        if ($Target -eq 'HelloTriangle') { $testArguments += @('-R', '^hello_triangle_') }
        if ($Target -eq 'MovingTriangle') { $testArguments += @('-R', '^moving_triangle_') }
        if ($Target -eq 'TransformTriangle') { $testArguments += @('-R', '^transform_triangle_') }
        if ($Target -eq 'CubeCamera') { $testArguments += @('-R', '^cube_camera_') }
        if ($Target -eq 'TexturedCube') { $testArguments += @('-R', '^textured_cube_') }
        & $renderLabCtest @testArguments
        if ($LASTEXITCODE -ne 0) { throw "Validation failed ($LASTEXITCODE)." }
    }
    $executableName = if ($Target -eq 'All') { 'RenderLab' } else { $Target }
    $renderLabExe = Join-Path $PSScriptRoot "build\$Configuration\$executableName.exe"
    Write-Host "Built: $renderLabExe"
    if ($Run) { & $renderLabExe }
} finally {
    Pop-Location
}
