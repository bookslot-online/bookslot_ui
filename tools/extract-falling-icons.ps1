param(
    [string]$InputImage = "..\assets\c__Users_Denys_AppData_Roaming_Cursor_User_workspaceStorage_034e1fbafeee41058ce61e8bca796a3a_images_image-e153b8b6-dc8b-4493-acdc-39a2cf13e14c.png",
    [string]$OutputDir = "..\public\images\falling-icons"
)

$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Split-Path -Parent $scriptDir
$inputPath = [System.IO.Path]::GetFullPath((Join-Path $scriptDir $InputImage))
$outputPath = [System.IO.Path]::GetFullPath((Join-Path $scriptDir $OutputDir))

if (!(Test-Path $inputPath)) {
    throw "Input image not found: $inputPath"
}

if (!(Test-Path $outputPath)) {
    New-Item -ItemType Directory -Path $outputPath | Out-Null
}

Add-Type -AssemblyName System.Drawing

$bitmap = New-Object System.Drawing.Bitmap($inputPath)
$w = $bitmap.Width
$h = $bitmap.Height

$visited = New-Object "bool[,]" $w, $h
$threshold = 90
$minPixels = 220
$pad = 10
$components = New-Object System.Collections.Generic.List[object]

function IsDarkPixel([System.Drawing.Color]$c, [int]$t) {
    return (($c.R -lt $t) -and ($c.G -lt $t) -and ($c.B -lt $t))
}

for ($y = 0; $y -lt $h; $y++) {
    for ($x = 0; $x -lt $w; $x++) {
        if ($visited[$x, $y]) { continue }
        $visited[$x, $y] = $true

        $px = $bitmap.GetPixel($x, $y)
        if (-not (IsDarkPixel $px $threshold)) { continue }

        $queue = New-Object System.Collections.Generic.Queue[System.Drawing.Point]
        $queue.Enqueue((New-Object System.Drawing.Point($x, $y)))
        $count = 0
        $minX = $x; $maxX = $x; $minY = $y; $maxY = $y

        while ($queue.Count -gt 0) {
            $p = $queue.Dequeue()
            $cx = $p.X; $cy = $p.Y
            $count++
            if ($cx -lt $minX) { $minX = $cx }
            if ($cx -gt $maxX) { $maxX = $cx }
            if ($cy -lt $minY) { $minY = $cy }
            if ($cy -gt $maxY) { $maxY = $cy }

            for ($dy = -1; $dy -le 1; $dy++) {
                for ($dx = -1; $dx -le 1; $dx++) {
                    if ($dx -eq 0 -and $dy -eq 0) { continue }
                    $nx = $cx + $dx
                    $ny = $cy + $dy
                    if ($nx -lt 0 -or $ny -lt 0 -or $nx -ge $w -or $ny -ge $h) { continue }
                    if ($visited[$nx, $ny]) { continue }

                    $visited[$nx, $ny] = $true
                    $np = $bitmap.GetPixel($nx, $ny)
                    if (IsDarkPixel $np $threshold) {
                        $queue.Enqueue((New-Object System.Drawing.Point($nx, $ny)))
                    }
                }
            }
        }

        if ($count -lt $minPixels) { continue }

        $rect = [PSCustomObject]@{
            MinX = [Math]::Max(0, $minX - $pad)
            MinY = [Math]::Max(0, $minY - $pad)
            MaxX = [Math]::Min($w - 1, $maxX + $pad)
            MaxY = [Math]::Min($h - 1, $maxY + $pad)
            Pixels = $count
        }
        $components.Add($rect) | Out-Null
    }
}

# Filter very wide text fragments, keep icon-ish components
$usable = $components | Where-Object {
    $cw = $_.MaxX - $_.MinX + 1
    $ch = $_.MaxY - $_.MinY + 1
    $ratio = if ($ch -eq 0) { 999 } else { $cw / $ch }
    $ratio -lt 3.2 -and $ratio -gt 0.2 -and $cw -gt 24 -and $ch -gt 24
} | Sort-Object MinY, MinX

# Clean old generated icons
Get-ChildItem -Path $outputPath -Filter "icon-*.png" -ErrorAction SilentlyContinue | Remove-Item -Force

$index = 1
foreach ($item in $usable) {
    $cw = $item.MaxX - $item.MinX + 1
    $ch = $item.MaxY - $item.MinY + 1
    $crop = New-Object System.Drawing.Bitmap($cw, $ch)
    $g = [System.Drawing.Graphics]::FromImage($crop)
    $g.Clear([System.Drawing.Color]::Transparent)
    $g.DrawImage($bitmap, (New-Object System.Drawing.Rectangle(0, 0, $cw, $ch)), (New-Object System.Drawing.Rectangle($item.MinX, $item.MinY, $cw, $ch)), [System.Drawing.GraphicsUnit]::Pixel)
    $g.Dispose()

    $name = ("icon-{0:d2}.png" -f $index)
    $target = Join-Path $outputPath $name
    $crop.Save($target, [System.Drawing.Imaging.ImageFormat]::Png)
    $crop.Dispose()
    $index++
}

$bitmap.Dispose()

Write-Output ("Generated {0} icons into {1}" -f ($index - 1), $outputPath)
