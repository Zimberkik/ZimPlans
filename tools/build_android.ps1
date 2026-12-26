$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$zimRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$buildRoot = 'C:\ZimBuild'
$dst = Join-Path $buildRoot 'android'
$log = Join-Path $buildRoot 'build.log'

# 0. Kill lingering java/gradle processes
Get-Process java -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

# 0b. Refresh www/ from the project root so the latest web files are packaged
Write-Output '=== refresh www/ from root ==='
$www = Join-Path $zimRoot 'www'
New-Item -ItemType Directory -Force -Path $www | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $www 'icons') | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $www 'vendor') | Out-Null
Copy-Item (Join-Path $zimRoot 'vendor\capacitor.js') (Join-Path $www 'vendor\capacitor.js') -Force
Copy-Item (Join-Path $zimRoot 'index.html') (Join-Path $www 'index.html') -Force
Copy-Item (Join-Path $zimRoot 'styles.css') (Join-Path $www 'styles.css') -Force
Copy-Item (Join-Path $zimRoot 'app.js') (Join-Path $www 'app.js') -Force
Copy-Item (Join-Path $zimRoot 'manifest.webmanifest') (Join-Path $www 'manifest.webmanifest') -Force
Copy-Item (Join-Path $zimRoot 'sw.js') (Join-Path $www 'sw.js') -Force
Copy-Item (Join-Path $zimRoot 'icons\*.png') (Join-Path $www 'icons') -Force

# 1. Copy web assets into the android scaffold (no node/npx needed)
Write-Output '=== copy www -> android assets ==='
$assets = Join-Path $zimRoot 'android\app\src\main\assets\public'
New-Item -ItemType Directory -Force -Path $assets | Out-Null
Copy-Item (Join-Path $zimRoot 'www\*') $assets -Recurse -Force
Write-Output ('Assets updated: ' + $assets)

# 2. Copy android project + node_modules to clean ASCII build location
Write-Output '=== copy android project + node_modules ==='
New-Item -ItemType Directory -Force -Path $buildRoot | Out-Null
if (Test-Path $dst) { Remove-Item $dst -Recurse -Force }
Copy-Item (Join-Path $zimRoot 'android') $dst -Recurse -Force
$nmDst = Join-Path $buildRoot 'node_modules'
robocopy (Join-Path $zimRoot 'node_modules') $nmDst /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) { throw "robocopy node_modules failed with code $LASTEXITCODE" }
Write-Output ('Copied android -> ' + $dst)
Write-Output ('Copied node_modules -> ' + $nmDst)

# 3. Environment
$jdk21 = Get-ChildItem 'C:\Program Files\Eclipse Adoptium' -Directory | Where-Object { $_.Name -like 'jdk-21*' } | Select-Object -First 1
$env:JAVA_HOME = $jdk21.FullName
$env:Path = $jdk21.FullName + '\bin;' + $env:Path
$env:ANDROID_HOME = 'C:\Users\NAVI\AppData\Local\Android\Sdk'
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
$env:GRADLE_USER_HOME = 'C:\PolkaBuild\gradle-home'
New-Item -ItemType Directory -Force -Path $env:GRADLE_USER_HOME | Out-Null
Write-Output ('JAVA_HOME=' + $env:JAVA_HOME)
Write-Output ('GRADLE_USER_HOME=' + $env:GRADLE_USER_HOME)

# 4. Build via cmd /c (cmd handles redirection; avoids PowerShell stderr-as-error)
Set-Location $dst
Write-Output ('=== gradlew assembleDebug (in ' + (Get-Location) + ') ===')
if (Test-Path $log) { Remove-Item $log -Force }
$gradleArgs = "gradlew.bat assembleDebug --no-daemon --console=plain > $log 2>&1"
cmd /c $gradleArgs
$exit = $LASTEXITCODE
Write-Output ('Gradle exit code: ' + $exit)
Write-Output '--- last 60 lines of build.log ---'
if (Test-Path $log) { Get-Content $log | Select-Object -Last 60 }

# 5. Locate APK and copy back
$apk = Get-ChildItem -Path (Join-Path $dst 'app\build\outputs\apk') -Recurse -Filter '*.apk' -ErrorAction SilentlyContinue | Select-Object -First 1
if ($apk) {
    $outApk = Join-Path $zimRoot 'ZimPlans-debug.apk'
    Copy-Item $apk.FullName $outApk -Force
    Write-Output ('APK FOUND: ' + $apk.FullName)
    Write-Output ('APK size: ' + $apk.Length + ' bytes')
    Write-Output ('Copied to: ' + $outApk)
} else {
    Write-Output 'APK NOT FOUND - see build.log'
}

# 6. Install to the connected phone (wireless adb preferred)
if ($apk) {
    $adbExe = 'C:\Users\NAVI\AppData\Local\Android\Sdk\platform-tools\adb.exe'
    if (Test-Path $adbExe) {
        $target = $null
        # телефон для установки: сначала USB-серийник, потом любой другой (можно переопределить -Device)
        $preferred = if ($Device) { $Device } else { '192.168.0.193:5555' }
        $devLines = @(& $adbExe devices)
        if ($preferred -and ($devLines | Where-Object { $_ -match ('^' + [regex]::Escape($preferred) + '\s+device') })) { $target = $preferred }
        if (-not $target) { foreach ($l in $devLines) { if ($l -match '^(\d+\.\d+\.\d+\.\d+:\d+)\s+device') { $target = $Matches[1]; break } } }
        if (-not $target) { foreach ($l in $devLines) { if ($l -match '^(\S+)\s+device') { $target = $Matches[1]; break } } }
        if ($target) {
            Write-Output ('=== adb install -> ' + $target + ' ===')
            & $adbExe -s $target install -r $outApk 2>&1 | Select-Object -Last 3
            Write-Output '=== relaunch app ==='
            & $adbExe -s $target shell am force-stop ru.zimplans.mobile 2>&1 | Out-Null
            Start-Sleep -Milliseconds 500
            & $adbExe -s $target shell am start -n ru.zimplans.mobile/.MainActivity 2>&1 | Select-Object -Last 2
        } else { Write-Output 'No adb device connected - install skipped' }
    }
}

