param([switch]$Stop)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$local = Join-Path $root '.local'
$runtime = Join-Path $local 'postgres-runtime'
$data = Join-Path $local 'postgres-data'
$configPath = Join-Path $local 'admin-dev.json'
$pidPath = Join-Path $local 'api-dev.pid'
$apiExe = Join-Path $root 'apps/api/target/debug/portfolio-api.exe'
New-Item -ItemType Directory -Force $local, $runtime | Out-Null

if (!(Test-Path (Join-Path $runtime 'node_modules/@embedded-postgres/windows-x64/native/bin/pg_ctl.exe'))) {
  [IO.File]::WriteAllText((Join-Path $runtime 'package.json'), '{"name":"portfolio-local-postgres","private":true,"dependencies":{"@embedded-postgres/windows-x64":"17.12.0-beta.19"},"trustedDependencies":["@embedded-postgres/windows-x64"]}')
  Push-Location $runtime
  try { bun install; if ($LASTEXITCODE) { throw 'Falha ao instalar PostgreSQL local.' } } finally { Pop-Location }
}
$bin = Join-Path $runtime 'node_modules/@embedded-postgres/windows-x64/native/bin'
$pgCtl = Join-Path $bin 'pg_ctl.exe'
if ($Stop) {
  if (Test-Path $pidPath) {
    $process = Get-Process -Id ([int](Get-Content $pidPath -Raw)) -ErrorAction SilentlyContinue
    if ($process -and $process.Path -eq $apiExe) { Stop-Process -Id $process.Id }
    Remove-Item $pidPath
  }
  if (Test-Path (Join-Path $data 'PG_VERSION')) { & $pgCtl -D $data -m fast stop }
  exit
}
if (!(Test-Path $configPath)) {
  $config = @{
    databasePassword = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(24)).ToLowerInvariant()
    username = 'dev-editor'
    password = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(16)).ToLowerInvariant()
    encryptionKey = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32)).ToLowerInvariant()
  }
  [IO.File]::WriteAllText($configPath, ($config | ConvertTo-Json))
}
$config = Get-Content $configPath -Raw | ConvertFrom-Json
if (!(Test-Path (Join-Path $data 'PG_VERSION'))) {
  $pwFile = Join-Path $local 'postgres-password.tmp'
  [IO.File]::WriteAllText($pwFile, $config.databasePassword)
  try {
    & (Join-Path $bin 'initdb.exe') -D $data -U portfolio_dev -E UTF8 --auth=scram-sha-256 "--pwfile=$pwFile"
    if ($LASTEXITCODE) { throw 'Falha ao inicializar PostgreSQL.' }
  } finally { Remove-Item $pwFile -ErrorAction SilentlyContinue }
}
& $pgCtl -D $data status *> $null
if ($LASTEXITCODE) {
  & $pgCtl -D $data -l (Join-Path $local 'postgres-dev.log') -o '-h 127.0.0.1 -p 55438' -w start
  if ($LASTEXITCODE) { throw 'Falha ao iniciar PostgreSQL local.' }
}
if (Test-Path $pidPath) {
  $process = Get-Process -Id ([int](Get-Content $pidPath -Raw)) -ErrorAction SilentlyContinue
  if ($process -and $process.Path -eq $apiExe) { Write-Output 'API local já está em execução em http://127.0.0.1:8088'; exit }
}
Push-Location (Join-Path $root 'apps/api')
try { cargo build --locked; if ($LASTEXITCODE) { throw 'Falha ao compilar API.' } } finally { Pop-Location }
$env:APP_ENV = 'development'
$env:PORT = '8088'
$env:DATABASE_URL = "postgres://portfolio_dev:$($config.databasePassword)@127.0.0.1:55438/postgres"
$env:ADMIN_USERNAME = $config.username
$env:ADMIN_PASSWORD = $config.password
$env:ADMIN_ENCRYPTION_KEY = $config.encryptionKey
$env:TURNSTILE_SECRET_KEY = '1x0000000000000000000000000000000AA'
$env:TURNSTILE_HOSTNAME = 'localhost'
$env:MEDIA_PUBLIC_BASE_URL = 'http://127.0.0.1:8088'
$env:MEDIA_LOCAL_DIR = Join-Path $local 'editorial-media'
$api = Start-Process -FilePath $apiExe -WorkingDirectory (Join-Path $root 'apps/api') -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $local 'api-dev.log') -RedirectStandardError (Join-Path $local 'api-dev-error.log')
[IO.File]::WriteAllText($pidPath, [string]$api.Id)
Write-Output 'API local em http://127.0.0.1:8088. Credenciais em .local/admin-dev.json'
Write-Output 'Inicie a web com bun run dev --port 3050 em apps/web.'
