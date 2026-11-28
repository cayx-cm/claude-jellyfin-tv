# Four tile-style icon options (512x512, rounded square like the other Samsung TV app tiles) + a preview sheet.
# Run with Windows PowerShell (System.Drawing).
param([string]$Dir)
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System; using System.Drawing; using System.Drawing.Imaging; using System.Runtime.InteropServices;
public static class Px {
    // Same picture with every pixel's colour set to one colour, keeping transparency (a one-colour logo).
    public static Bitmap Tint(Bitmap src, Color c) {
        var b = new Bitmap(src.Width, src.Height, PixelFormat.Format32bppArgb);
        using (var g = Graphics.FromImage(b)) g.DrawImage(src, 0, 0, src.Width, src.Height);
        var d = b.LockBits(new Rectangle(0,0,b.Width,b.Height), ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
        int n = d.Stride*d.Height; var p = new byte[n]; Marshal.Copy(d.Scan0, p, 0, n);
        for (int i=0;i<n;i+=4){ p[i]=c.B; p[i+1]=c.G; p[i+2]=c.R; }
        Marshal.Copy(p, 0, d.Scan0, n); b.UnlockBits(d); return b;
    }
}
'@
$S = 512; $R = 64   # tile size, corner radius
$logo = [System.Drawing.Bitmap]::FromFile("$Dir\red.png")
function New-Tile { $b = New-Object System.Drawing.Bitmap $S, $S; $g = [System.Drawing.Graphics]::FromImage($b)
    $g.SmoothingMode = 'AntiAlias'; $g.InterpolationMode = 'HighQualityBicubic'; $g.TextRenderingHint = 'AntiAliasGridFit'; $g.PixelOffsetMode = 'HighQuality'; return @($b, $g) }
function Get-Round([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) { $p = New-Object System.Drawing.Drawing2D.GraphicsPath
    $p.AddArc($x, $y, 2*$r, 2*$r, 180, 90); $p.AddArc($x+$w-2*$r, $y, 2*$r, 2*$r, 270, 90)
    $p.AddArc($x+$w-2*$r, $y+$h-2*$r, 2*$r, 2*$r, 0, 90); $p.AddArc($x, $y+$h-2*$r, 2*$r, 2*$r, 90, 90); $p.CloseFigure(); return $p }
function Draw-Logo($g, $img, [float]$cx, [float]$cy, [float]$size) { $g.DrawImage($img, [float]($cx-$size/2), [float]($cy-$size/2), $size, $size) }
$white = [Px]::Tint($logo, [System.Drawing.Color]::White)
$tile = Get-Round 0 0 $S $S $R
$font = New-Object System.Drawing.Font('Segoe UI Semibold', 64, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$fmt = New-Object System.Drawing.StringFormat; $fmt.Alignment = 'Center'; $fmt.LineAlignment = 'Center'

# 1. Dark tile (the theme's near-black), purple-red logo.
$t = New-Tile; $t[1].FillPath((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255,20,20,20))), $tile)
Draw-Logo $t[1] $logo 256 262 280; $t[0].Save("$Dir\opt1.png"); $t[1].Dispose()
# 2. Purple-to-red tile, white logo.
$t = New-Tile; $gb = New-Object System.Drawing.Drawing2D.LinearGradientBrush((New-Object System.Drawing.Point 0,0), (New-Object System.Drawing.Point 512,512), [System.Drawing.Color]::FromArgb(255,0xAA,0x5C,0xC3), [System.Drawing.Color]::FromArgb(255,0xC8,0x20,0x2F))
$t[1].FillPath($gb, $tile); Draw-Logo $t[1] $white 256 262 270; $t[0].Save("$Dir\opt2.png"); $t[1].Dispose()
# 3. Dark tile, smaller logo with "Home" under it.
$t = New-Tile; $t[1].FillPath((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255,20,20,20))), $tile)
Draw-Logo $t[1] $logo 256 214 220; $t[1].DrawString('Home', $font, [System.Drawing.Brushes]::White, (New-Object System.Drawing.RectangleF 0, 350, 512, 90), $fmt); $t[0].Save("$Dir\opt3.png"); $t[1].Dispose()
# 4. Deep wine tile (the theme's dark red), logo and "Home" side by side, like the official Jellyfin tile.
$t = New-Tile; $t[1].FillPath((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255,0x3D,0x1A,0x1E))), $tile)
Draw-Logo $t[1] $logo 150 256 150; $f2 = New-Object System.Drawing.Font('Segoe UI Semibold', 72, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$fl = New-Object System.Drawing.StringFormat; $fl.LineAlignment = 'Center'
$t[1].DrawString('Home', $f2, [System.Drawing.Brushes]::White, (New-Object System.Drawing.RectangleF 232, 206, 280, 100), $fl); $t[0].Save("$Dir\opt4.png"); $t[1].Dispose()

# Preview: the 4 options in a row on the TV's dark background, each with its number, plus the current one.
$W = 4*300 + 5*40; $H = 420
$pv = New-Object System.Drawing.Bitmap $W, $H; $g = [System.Drawing.Graphics]::FromImage($pv)
$g.SmoothingMode = 'AntiAlias'; $g.InterpolationMode = 'HighQualityBicubic'; $g.TextRenderingHint = 'AntiAliasGridFit'
$g.Clear([System.Drawing.Color]::FromArgb(255,8,8,12))
$lab = New-Object System.Drawing.Font('Segoe UI', 30, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
for ($i = 1; $i -le 4; $i++) { $img = [System.Drawing.Bitmap]::FromFile("$Dir\opt$i.png"); $x = 40 + ($i-1)*340
    $g.DrawImage($img, $x, 40, 300, 300); $g.DrawString("$i", $lab, [System.Drawing.Brushes]::White, (New-Object System.Drawing.RectangleF $x, 350, 300, 50), $fmt); $img.Dispose() }
$pv.Save("$Dir\options-preview.png"); $g.Dispose(); $pv.Dispose()
"done"
