Param(
    [string]$DownloadUrl = "",
    [string]$ZipPath = "",
    [string]$InstallDir = "C:\Program Files\Apache\maven"
)

function Ensure-RunningAsAdmin {
    $current = [Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()
    if (-not $current.IsInRole([Security.Principal.WindowsBuiltinRole]::Administrator)) {
        Write-Error "This script must be run as Administrator. Right-click PowerShell -> Run as Administrator."
        exit 1
    }
}

Ensure-RunningAsAdmin

if ([string]::IsNullOrWhiteSpace($ZipPath) -and [string]::IsNullOrWhiteSpace($DownloadUrl)) {
    Write-Error "Provide -ZipPath (local path to apache-maven-*-bin.zip) or -DownloadUrl (direct download URL)."
    exit 1
}

if (-not [string]::IsNullOrWhiteSpace($DownloadUrl) -and [string]::IsNullOrWhiteSpace($ZipPath)) {
    try {
        Write-Output "Downloading Maven from $DownloadUrl ..."
        $tmp = Join-Path $env:TEMP ([System.IO.Path]::GetRandomFileName() + ".zip")
        Invoke-WebRequest -Uri $DownloadUrl -OutFile $tmp -UseBasicParsing
        $ZipPath = $tmp
        Write-Output "Downloaded to $ZipPath"
    } catch {
        Write-Error "Download failed: $_"
        exit 1
    }
}

if (-not (Test-Path $ZipPath)) {
    Write-Error "Zip file not found at $ZipPath"
    exit 1
}

# Prepare temp extraction folder
$extractDir = Join-Path $env:TEMP "maven_extract_" + ([System.IO.Path]::GetRandomFileName())
New-Item -Path $extractDir -ItemType Directory -Force | Out-Null

try {
    Expand-Archive -LiteralPath $ZipPath -DestinationPath $extractDir -Force
} catch {
    Write-Error "Failed to extract ZIP: $_"
    Remove-Item -Path $extractDir -Recurse -Force -ErrorAction SilentlyContinue
    exit 1
}

# The archive typically contains a single folder like apache-maven-3.9.x
$rootFolder = Get-ChildItem -Path $extractDir | Where-Object { $_.PSIsContainer } | Select-Object -First 1
if ($null -eq $rootFolder) {
    Write-Error "Could not find extracted Maven folder."
    Remove-Item -Path $extractDir -Recurse -Force -ErrorAction SilentlyContinue
    exit 1
}

# Ensure install dir exists (remove if present to replace)
if (Test-Path $InstallDir) {
    Write-Output "Removing existing $InstallDir ..."
    Remove-Item -Path $InstallDir -Recurse -Force
}
New-Item -Path $InstallDir -ItemType Directory -Force | Out-Null

try {
    Move-Item -Path (Join-Path $rootFolder.FullName '*') -Destination $InstallDir
} catch {
    Write-Error "Failed to move Maven files to $InstallDir: $_"
    Remove-Item -Path $extractDir -Recurse -Force -ErrorAction SilentlyContinue
    exit 1
}

# Cleanup extraction
Remove-Item -Path $extractDir -Recurse -Force -ErrorAction SilentlyContinue

# Set system environment variables (Machine scope)
[System.Environment]::SetEnvironmentVariable("MAVEN_HOME", $InstallDir, "Machine")
$machinePath = [System.Environment]::GetEnvironmentVariable("Path", "Machine")
$binPath = Join-Path $InstallDir 'bin'
if ($machinePath -notlike "*$binPath*") {
    $newPath = $machinePath + ";" + $binPath
    [System.Environment]::SetEnvironmentVariable("Path", $newPath, "Machine")
    Write-Output "Added $binPath to Machine PATH."
} else {
    Write-Output "$binPath already in Machine PATH."
}

# Also update current session so the user can run mvn without restarting PowerShell (best-effort)
$env:MAVEN_HOME = $InstallDir
if ($env:Path -notlike "*$binPath*") { $env:Path = $env:Path + ";" + $binPath }

Write-Output "Maven installed to $InstallDir"

# Show verification tips
Write-Output "Run the following commands after this script finishes (you may need to start a new PowerShell session):"
Write-Output "    mvn -version"
Write-Output "    java -version"

# Try to run mvn -version now (may still require a new shell)
try {
    mvn -version
} catch {
    Write-Warning "mvn not found in the current session. Open a new PowerShell window and run 'mvn -version' to verify."
}
