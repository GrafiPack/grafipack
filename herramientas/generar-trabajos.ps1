# Genera data/trabajos.json y optimiza las fotos a imagenes/trabajos/
# a partir de _material/fotos/<categoria>/<trabajo>/ (con info.txt y fotos).
# Solo se incluyen los trabajos con "publicar: si".

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$raiz     = Split-Path -Parent $PSScriptRoot
$origen   = Join-Path $raiz '_material\fotos'
$destino  = Join-Path $raiz 'imagenes\trabajos'
$jsonOut  = Join-Path $raiz 'data\trabajos.json'
$maxKB    = 300
$anchoGrande = 1600
$anchoMini   = 600
$extensiones = '.jpg', '.jpeg', '.png'

function Sin-Acentos([string]$t) {
    $n = $t.Normalize([Text.NormalizationForm]::FormD)
    $sb = New-Object Text.StringBuilder
    foreach ($c in $n.ToCharArray()) {
        if ([Globalization.CharUnicodeInfo]::GetUnicodeCategory($c) -ne 'NonSpacingMark') { [void]$sb.Append($c) }
    }
    $sb.ToString()
}

function Hacer-Slug([string]$t) {
    $s = (Sin-Acentos $t).ToLower() -replace '[^a-z0-9]+', '-'
    $s.Trim('-')
}

function Leer-Info([string]$ruta) {
    $datos = @{}
    foreach ($linea in (Get-Content -LiteralPath $ruta -Encoding UTF8)) {
        $i = $linea.IndexOf(':')
        if ($i -lt 1) { continue }
        $clave = (Sin-Acentos $linea.Substring(0, $i)).ToLower() -replace '[^a-z]+', ''
        $datos[$clave] = $linea.Substring($i + 1).Trim()
    }
    $datos
}

function Guardar-Jpg([string]$rutaOrigen, [string]$rutaDestino, [int]$ancho, [int]$limiteKB) {
    $img = [Drawing.Image]::FromFile($rutaOrigen)
    try {
        # Respetar la orientación de la cámara (EXIF)
        if ($img.PropertyIdList -contains 0x0112) {
            $o = $img.GetPropertyItem(0x0112).Value[0]
            switch ($o) {
                3 { $img.RotateFlip('Rotate180FlipNone') }
                6 { $img.RotateFlip('Rotate90FlipNone') }
                8 { $img.RotateFlip('Rotate270FlipNone') }
            }
        }
        $w = [Math]::Min($ancho, $img.Width)
        $h = [int][Math]::Round($img.Height * $w / $img.Width)
        $bmp = New-Object Drawing.Bitmap $w, $h
        $g = [Drawing.Graphics]::FromImage($bmp)
        $g.Clear([Drawing.Color]::White)
        $g.InterpolationMode = 'HighQualityBicubic'
        $g.DrawImage($img, 0, 0, $w, $h)
        $g.Dispose()
        $codec = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
        foreach ($q in 85, 78, 70, 62, 55) {
            $ep = New-Object Drawing.Imaging.EncoderParameters 1
            $ep.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), ([long]$q)
            $bmp.Save($rutaDestino, $codec, $ep)
            if ((Get-Item -LiteralPath $rutaDestino).Length / 1KB -le $limiteKB) { break }
        }
        $bmp.Dispose()
        $kb = [int]((Get-Item -LiteralPath $rutaDestino).Length / 1KB)
        if ($kb -gt $limiteKB) { Write-Host "  Aviso: $rutaDestino pesa $kb KB (mas de $limiteKB KB)" -ForegroundColor Yellow }
    } finally { $img.Dispose() }
}

# Empezar de cero: las imágenes de trabajos se regeneran siempre completas
if (Test-Path -LiteralPath $destino) { Remove-Item -LiteralPath $destino -Recurse -Force }
New-Item -ItemType Directory -Force -Path $destino | Out-Null

$trabajos = @()
$omitidos = 0

foreach ($cat in Get-ChildItem -LiteralPath $origen -Directory) {
    foreach ($dir in Get-ChildItem -LiteralPath $cat.FullName -Directory) {
        $nombre = "$($cat.Name)/$($dir.Name)"
        $infoRuta = Join-Path $dir.FullName 'info.txt'
        if (-not (Test-Path -LiteralPath $infoRuta)) { Write-Host "Sin info.txt, se omite: $nombre"; $omitidos++; continue }

        $info = Leer-Info $infoRuta
        $publicar = (Sin-Acentos ([string]$info['publicar'])).ToLower()
        if ($publicar -ne 'si') { Write-Host "No publicar, se omite: $nombre"; $omitidos++; continue }

        $sector = (Sin-Acentos ([string]$info['sector'])).ToLower()
        if ($sector -notin 'industria', 'particulares') {
            Write-Host "Sector invalido ('$($info['sector'])') en $nombre. Debe ser industria o particulares. Se omite." -ForegroundColor Red
            $omitidos++; continue
        }
        if (-not $info['titulo']) { Write-Host "Falta el titulo en $nombre. Se omite." -ForegroundColor Red; $omitidos++; continue }

        $fotos = @(Get-ChildItem -LiteralPath $dir.FullName -File | Where-Object { $extensiones -contains $_.Extension.ToLower() })
        if ($fotos.Count -eq 0) { Write-Host "Sin fotos (jpg/png) en $nombre. Se omite." -ForegroundColor Red; $omitidos++; continue }

        # La portada va primero; después el resto por orden de nombre
        $portada = $fotos | Where-Object { $_.BaseName.ToLower() -eq 'portada' } | Select-Object -First 1
        if (-not $portada) {
            $portada = $fotos | Sort-Object Name | Select-Object -First 1
            Write-Host "Sin portada.jpg en $nombre; uso $($portada.Name) como portada." -ForegroundColor Yellow
        }
        $resto = $fotos | Where-Object { $_.FullName -ne $portada.FullName } | Sort-Object Name
        $ordenadas = @($portada) + @($resto)

        $slug = Hacer-Slug $dir.Name
        $catSlug = Hacer-Slug $cat.Name
        $carpetaDest = Join-Path $destino "$catSlug\$slug"
        New-Item -ItemType Directory -Force -Path $carpetaDest | Out-Null

        Write-Host "Procesando: $nombre ($($ordenadas.Count) fotos)"
        $lista = @()
        $n = 0
        foreach ($f in $ordenadas) {
            $n++
            $base = if ($n -eq 1) { 'portada' } else { 'foto-{0:00}' -f $n }
            Guardar-Jpg $f.FullName (Join-Path $carpetaDest "$base.jpg") $anchoGrande $maxKB
            Guardar-Jpg $f.FullName (Join-Path $carpetaDest "$base-600.jpg") $anchoMini $maxKB
            $lista += [ordered]@{
                grande    = "imagenes/trabajos/$catSlug/$slug/$base.jpg"
                miniatura = "imagenes/trabajos/$catSlug/$slug/$base-600.jpg"
            }
        }

        $trabajos += [ordered]@{
            id          = "$catSlug-$slug"
            titulo      = $info['titulo']
            sector      = $sector
            categoria   = $cat.Name
            queEs       = $info['quees']
            comoSeHizo  = $info['comosehizo']
            portada     = $lista[0]
            fotos       = $lista
        }
    }
}

$json = ConvertTo-Json -InputObject @($trabajos) -Depth 6
if ($trabajos.Count -eq 0) { $json = '[]' }
[IO.File]::WriteAllText($jsonOut, $json + "`n", (New-Object Text.UTF8Encoding $false))

Write-Host ""
Write-Host "Listo: $($trabajos.Count) trabajos publicados, $omitidos omitidos." -ForegroundColor Green
Write-Host "Archivo generado: data\trabajos.json"
