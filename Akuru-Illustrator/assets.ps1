$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
Add-Type -AssemblyName System.Drawing
$src=[Drawing.Image]::FromFile("$pwd\icon.png")
function Export-IconSize([int]$size) {
    $bitmap=[Drawing.Bitmap]::new($size,$size)
    $g=[Drawing.Graphics]::FromImage($bitmap)
    $g.InterpolationMode='HighQualityBicubic'
    $g.PixelOffsetMode='HighQuality'
    $g.DrawImage($src,0,0,$size,$size)
    $stream=[IO.MemoryStream]::new()
    $bitmap.Save($stream,[Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose()
    $bitmap.Dispose()
    return ,$stream.ToArray()
}
$icons=@{'brand'=144;'panel'=23;'panel@2x'=46;'panel_x2'=46}
foreach($key in $icons.Keys){[IO.File]::WriteAllBytes("$pwd\panel\assets\$key.png",(Export-IconSize $icons[$key]))}
$sizes=16,24,32,48,64,128,256
$offset=6+16*$sizes.Count
$writer=[IO.BinaryWriter]::new([IO.File]::Create("$pwd\installer\akuru.ico"))
try {
    $writer.Write([int]65536)
    $writer.Write([uint16]$sizes.Count)
    foreach($size in $sizes){
        $data=Export-IconSize $size
        $writer.Write([int](257*($size%256)))
        $writer.Write([uint16]1)
        $writer.Write([uint16]32)
        $writer.Write($data.Length)
        $writer.Write($offset)
        $pos=$writer.BaseStream.Position
        $writer.BaseStream.Position=$offset
        $writer.Write($data)
        $offset+=$data.Length
        $writer.BaseStream.Position=$pos
    }
} finally {$writer.Dispose();$src.Dispose()}
