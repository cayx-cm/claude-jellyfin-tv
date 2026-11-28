# Jellyfin Home tile icon (option 3 of the 2026-11-28 choice): dark rounded tile, purple-red logo, "Home" under it.
# Drawn directly at the final size, so the TV (which shrinks big icons roughly, leaving jagged edges) has little
# to shrink. Run with Windows PowerShell:  powershell.exe -File tools\icon-tile.ps1 -Logo <red logo png> -Out tizen-app\icon.png -Size 256
param([string]$Logo, [string]$Out, [int]$Size = 256)
Add-Type -AssemblyName System.Drawing
$k = $Size / 512.0   # the design is in 512-px units
$b = New-Object System.Drawing.Bitmap $Size, $Size
$g = [System.Drawing.Graphics]::FromImage($b)
$g.SmoothingMode = 'AntiAlias'; $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'; $g.TextRenderingHint = 'AntiAlias'; $g.CompositingQuality = 'HighQuality'
$g.ScaleTransform($k, $k)
$r = 64; $p = New-Object System.Drawing.Drawing2D.GraphicsPath
$p.AddArc(0, 0, 2*$r, 2*$r, 180, 90); $p.AddArc(512-2*$r, 0, 2*$r, 2*$r, 270, 90)
$p.AddArc(512-2*$r, 512-2*$r, 2*$r, 2*$r, 0, 90); $p.AddArc(0, 512-2*$r, 2*$r, 2*$r, 90, 90); $p.CloseFigure()
$g.FillPath((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 20, 20, 20))), $p)
$img = [System.Drawing.Bitmap]::FromFile($Logo)
$g.DrawImage($img, [float](256 - 110), [float](214 - 110), [float]220, [float]220)
$font = New-Object System.Drawing.Font('Segoe UI Semibold', 64, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$fmt = New-Object System.Drawing.StringFormat; $fmt.Alignment = 'Center'; $fmt.LineAlignment = 'Center'
$g.DrawString('Home', $font, [System.Drawing.Brushes]::White, (New-Object System.Drawing.RectangleF 0, 350, 512, 90), $fmt)
$g.Dispose(); $img.Dispose(); $b.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png); $b.Dispose()
"saved $Out ($Size x $Size)"
