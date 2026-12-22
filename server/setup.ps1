# Interactive single-college enrollment. Run from the project directory in PowerShell.
$ErrorActionPreference = 'Stop'
$privateDir = Join-Path $HOME '.busbuddy'
[void][System.IO.Directory]::CreateDirectory($privateDir)
$target = Join-Path $privateDir ('roster-' + [guid]::NewGuid().ToString('N') + '.json')
function Read-BusBuddyPoint([string]$prompt) {
    $parts = (Read-Host "$prompt (latitude,longitude)").Split(',')
    if ($parts.Count -ne 2) {throw 'Enter two decimal numbers separated by a comma.'}
    return @{lat=[double]::Parse($parts[0],[cultureinfo]::InvariantCulture);lng=[double]::Parse($parts[1],[cultureinfo]::InvariantCulture)}
}
$college = Read-Host 'College ID (letters, numbers or hyphens)'
$school = Read-Host 'College display name'
$buses = @()
do {
    $bus = Read-Host 'Unique bus ID'
    $number = Read-Host 'Displayed bus number'
    $route = Read-Host 'Assigned route name'
    $points = @(Read-BusBuddyPoint 'Route origin')
    while ((Read-Host 'Add a via point before the gate? (y/N)') -eq 'y') {
        $points += Read-BusBuddyPoint 'Via point'
    }
    $points += Read-BusBuddyPoint 'College gate'
    $buses += @{id=$bus;number=$number;school=$school;college=$college;route=$route;points=$points}
} while ((Read-Host 'Add another bus? (y/N)') -eq 'y')
$users = @()
do {
    $id = Read-Host 'Account ID'
    $role = Read-Host 'Role (driver, student or admin)'
    $name = Read-Host 'Display name'
    $assigned = @((Read-Host 'Authorized bus IDs separated by commas').Split(',') | ForEach-Object {$_.Trim()})
    $user = @{id=$id;name=$name;college=$college;role=$role;buses=$assigned}
    if ($role -eq 'student' -and (Read-Host 'Use an assigned pickup point for Radar? (y/N)') -eq 'y') {
        $user.reference = Read-BusBuddyPoint 'Pickup point'
    }
    $secret = Read-Host 'Unique password (15 to 128 characters)' -AsSecureString
    $user.password = [System.Net.NetworkCredential]::new('', $secret).Password
    $users += $user
} while ((Read-Host 'Add another account? (y/N)') -eq 'y')
$priorEncoding = $OutputEncoding
try {
    $OutputEncoding = [System.Text.UTF8Encoding]::new($false)
    @{users=$users;buses=$buses} | ConvertTo-Json -Depth 10 -Compress | node server/accounts.mjs $target
    if ($LASTEXITCODE -ne 0) {throw 'Roster validation failed. Existing rosters were not changed.'}
    $env:BB_ROSTER = $target
    Write-Output "New roster stored at $target. In this terminal, run npm.cmd start after building."
} finally {
    $OutputEncoding = $priorEncoding
    foreach ($entry in $users) {$entry.Remove('password')}
    $secret.Dispose()
}
