$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$outRoot = Join-Path $root "assets"
$androidRes = Join-Path $root "android\app\src\main\res"

function New-AppIcon {
  param([int]$Size, [string]$Target)

  $bmp = New-Object System.Drawing.Bitmap $Size, $Size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.Clear([System.Drawing.Color]::Transparent)

  $pad = [int]($Size * 0.04)
  $rect = New-Object System.Drawing.Rectangle $pad, $pad, ($Size - 2 * $pad), ($Size - 2 * $pad)
  $radius = [int]($Size * 0.235)
  $shape = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $radius * 2
  $shape.AddArc($rect.X, $rect.Y, $d, $d, 180, 90)
  $shape.AddArc($rect.Right - $d, $rect.Y, $d, $d, 270, 90)
  $shape.AddArc($rect.Right - $d, $rect.Bottom - $d, $d, $d, 0, 90)
  $shape.AddArc($rect.X, $rect.Bottom - $d, $d, $d, 90, 90)
  $shape.CloseFigure()

  $bg = New-Object System.Drawing.Drawing2D.LinearGradientBrush $rect,
    ([System.Drawing.Color]::FromArgb(255, 30, 41, 56)),
    ([System.Drawing.Color]::FromArgb(255, 11, 15, 23)), 55.0
  $g.FillPath($bg, $shape)

  $edge = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(46, 210, 236, 255)), ([Math]::Max(1, $Size / 220))
  $g.DrawPath($edge, $shape)

  $glow = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(26, 130, 210, 255))
  $glowRect = New-Object System.Drawing.Rectangle ([int]($Size * 0.18)), ([int]($Size * 0.16)), ([int]($Size * 0.64)), ([int]($Size * 0.42))
  $g.FillEllipse($glow, $glowRect)

  $v = New-Object System.Drawing.Drawing2D.GraphicsPath
  $v.AddLine([single]($Size * 0.285), [single]($Size * 0.328), [single]($Size * 0.5), [single]($Size * 0.688))
  $v.AddLine([single]($Size * 0.5), [single]($Size * 0.688), [single]($Size * 0.715), [single]($Size * 0.328))

  $ice = New-Object System.Drawing.Drawing2D.LinearGradientBrush (New-Object System.Drawing.Rectangle 0, 0, $Size, $Size),
    ([System.Drawing.Color]::FromArgb(255, 202, 240, 255)),
    ([System.Drawing.Color]::FromArgb(255, 96, 183, 232)), 90.0
  $penWidth = [single]($Size * 0.105)
  $pen = New-Object System.Drawing.Pen $ice, $penWidth
  $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $pen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
  $g.DrawPath($pen, $v)

  $hi = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(120, 255, 255, 255)), ([Math]::Max(1.5, $Size * 0.014))
  $hi.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $hi.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $hi.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
  $v2 = New-Object System.Drawing.Drawing2D.GraphicsPath
  $v2.AddLine([single]($Size * 0.285), [single]($Size * 0.328), [single]($Size * 0.5), [single]($Size * 0.688))
  $v2.AddLine([single]($Size * 0.5), [single]($Size * 0.688), [single]($Size * 0.715), [single]($Size * 0.328))
  $g.DrawPath($hi, $v2)

  $dir = Split-Path -Parent $Target
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
  $bmp.Save($Target, [System.Drawing.Imaging.ImageFormat]::Png)

  $g.Dispose(); $bmp.Dispose(); $shape.Dispose(); $v.Dispose(); $v2.Dispose()
  $bg.Dispose(); $edge.Dispose(); $glow.Dispose(); $ice.Dispose(); $pen.Dispose(); $hi.Dispose()
}

New-AppIcon -Size 512 -Target (Join-Path $outRoot "icon-512.png")
New-AppIcon -Size 192 -Target (Join-Path $outRoot "icon-192.png")
New-AppIcon -Size 180 -Target (Join-Path $outRoot "icon-180.png")
New-AppIcon -Size 32  -Target (Join-Path $outRoot "favicon-32.png")

$densities = @{ "mdpi" = 48; "hdpi" = 72; "xhdpi" = 96; "xxhdpi" = 144; "xxxhdpi" = 192 }
foreach ($key in $densities.Keys) {
  $dir = Join-Path $androidRes ("mipmap-" + $key)
  New-AppIcon -Size $densities[$key] -Target (Join-Path $dir "ic_launcher.png")
  New-AppIcon -Size $densities[$key] -Target (Join-Path $dir "ic_launcher_round.png")
}

Write-Output "icons written"

