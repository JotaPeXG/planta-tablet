# Gera os ícones do app a partir de icones\logo-original.png (logo do usuário, 2026-12-23).
# Uso: powershell -ExecutionPolicy Bypass -File icones\gerar-icones.ps1   (grava logo-*.png na pasta do app)
Add-Type -AssemblyName System.Drawing
$pasta = Split-Path -Parent $PSScriptRoot
$src = [System.Drawing.Bitmap]::FromFile((Join-Path $PSScriptRoot 'logo-original.png'))
# desenho da casa (azul + cinza escuro) com 12 px de folga: o fundo desse recorte é a cor do cartão
$rc = New-Object System.Drawing.Rectangle 171, 61, 480, 483
$casa = $src.Clone($rc, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$cartao = [System.Drawing.Color]::FromArgb(255, 239, 239, 240); $sombra = [System.Drawing.Color]::FromArgb(255, 207, 207, 207)
function Novo-Grafico($n) { $b = New-Object System.Drawing.Bitmap $n, $n, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb); $g = [System.Drawing.Graphics]::FromImage($b); $g.SmoothingMode = 'AntiAlias'; $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'; $g.CompositingQuality = 'HighQuality'; return @($b, $g) }
function Retangulo-Redondo($x, $y, $w, $h, $r) { $p = New-Object System.Drawing.Drawing2D.GraphicsPath; $d = 2 * $r; $p.AddArc($x, $y, $d, $d, 180, 90); $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90); $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90); $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90); $p.CloseFigure(); return $p }
function Por-Casa($g, $cx, $cy, $lado) {   # bordas espelhadas (TileFlipXY): sem isso o redimensionamento deixa um contorno claro em volta do recorte
  $k = $lado / [Math]::Max($casa.Width, $casa.Height); $w = $casa.Width * $k; $h = $casa.Height * $k; $ia = New-Object System.Drawing.Imaging.ImageAttributes; $ia.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)
  $dst = New-Object System.Drawing.Rectangle ([int][Math]::Round($cx - $w / 2)), ([int][Math]::Round($cy - $h / 2)), ([int][Math]::Round($w)), ([int][Math]::Round($h)); $g.DrawImage($casa, $dst, 0, 0, $casa.Width, $casa.Height, [System.Drawing.GraphicsUnit]::Pixel, $ia) }
foreach ($n in 192, 512) {
  # normal ("any"): cartão cinza claro arredondado com a sombra embaixo à direita, como na logo; fundo transparente
  $bg = Novo-Grafico $n; $b = $bg[0]; $g = $bg[1]; $g.Clear([System.Drawing.Color]::Transparent)
  $m = $n * 0.04; $s = $n * 0.035; $L = $n - 2 * $m - $s; $r = $n * 0.085
  $g.FillPath((New-Object System.Drawing.SolidBrush $sombra), (Retangulo-Redondo ($m + $s) ($m + $s) $L $L $r))
  $g.FillPath((New-Object System.Drawing.SolidBrush $cartao), (Retangulo-Redondo $m $m $L $L $r))
  Por-Casa $g ($m + $L / 2) ($m + $L / 2) ($L * 0.72)
  $b.Save((Join-Path $pasta "logo-$n.png"), [System.Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $b.Dispose()
  # Android ("maskable"): fundo cheio na cor do cartão, casa dentro da área segura (círculo de 80%)
  $bg = Novo-Grafico $n; $b = $bg[0]; $g = $bg[1]; $g.Clear($cartao)
  Por-Casa $g ($n / 2) ($n / 2) ($n * 0.54)
  $b.Save((Join-Path $pasta "logo-maskable-$n.png"), [System.Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $b.Dispose()
}
$casa.Dispose(); $src.Dispose(); 'ícones gravados em ' + $pasta
