param(
  [string]$OutputDirectory = ".\backups",
  [int]$KeepDays = 14
)

$ErrorActionPreference = "Stop"

foreach ($name in @("DB_HOST", "DB_PORT", "DB_NAME", "DB_USER", "DB_PASSWORD")) {
  if (-not (Get-Item "Env:$name" -ErrorAction SilentlyContinue)) {
    throw "Missing environment variable: $name"
  }
}

$mysqldump = Get-Command mysqldump -ErrorAction SilentlyContinue
if (-not $mysqldump) {
  throw "mysqldump is required. Install MySQL client tools or run this from a backup host."
}

New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$file = Join-Path $OutputDirectory "cakeroven-$stamp.sql"

$env:MYSQL_PWD = $env:DB_PASSWORD
try {
  & $mysqldump.Source --single-transaction --quick --routines --events --triggers `
    --host=$env:DB_HOST --port=$env:DB_PORT --user=$env:DB_USER $env:DB_NAME `
    | Out-File -FilePath $file -Encoding utf8
} finally {
  Remove-Item Env:MYSQL_PWD -ErrorAction SilentlyContinue
}

if ($LASTEXITCODE -ne 0) { throw "mysqldump failed with exit code $LASTEXITCODE" }

Get-ChildItem -Path $OutputDirectory -Filter "cakeroven-*.sql" |
  Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-$KeepDays) } |
  Remove-Item -Force

Write-Host "Backup created: $file"
