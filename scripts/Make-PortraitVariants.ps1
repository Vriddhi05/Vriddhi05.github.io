$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$sourcePath = Join-Path $PSScriptRoot '..\public\images\portrait-original.png'
$sourcePath = (Resolve-Path -LiteralPath $sourcePath).Path
$sourceImage = [System.Drawing.Image]::FromFile($sourcePath)
$jpegEncoder = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
    Where-Object { $_.MimeType -eq 'image/jpeg' } |
    Select-Object -First 1

try {
    foreach ($width in @(480, 960)) {
        $height = [int][Math]::Round($sourceImage.Height * ($width / $sourceImage.Width))
        $bitmap = [System.Drawing.Bitmap]::new($width, $height)
        $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
        $parameters = [System.Drawing.Imaging.EncoderParameters]::new(1)
        $quality = [System.Drawing.Imaging.EncoderParameter]::new(
            [System.Drawing.Imaging.Encoder]::Quality,
            [long]92
        )

        try {
            $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
            $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
            $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
            $graphics.DrawImage($sourceImage, 0, 0, $width, $height)
            $parameters.Param[0] = $quality
            $outputPath = Join-Path (Split-Path $sourcePath) "portrait-$width.jpg"
            $bitmap.Save($outputPath, $jpegEncoder, $parameters)
        }
        finally {
            $quality.Dispose()
            $parameters.Dispose()
            $graphics.Dispose()
            $bitmap.Dispose()
        }
    }
}
finally {
    $sourceImage.Dispose()
}
