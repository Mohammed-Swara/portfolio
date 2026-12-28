param(
  [int]$Port = 8080,
  [switch]$NoBrowser
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".gltf" = "model/gltf+json"
  ".glb"  = "model/gltf-binary"
  ".hdr"  = "application/octet-stream"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".webp" = "image/webp"
  ".ico"  = "image/x-icon"
}

$Listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $Port)
$Listener.Start()
$Url = "http://localhost:$Port/"

Write-Host ""
Write-Host "  MOHAMMED SWARA // PORTFOLIO LOCAL STUDIO SERVER" -ForegroundColor White
Write-Host "  -----------------------------------------------" -ForegroundColor DarkGray
Write-Host "  Live URL : $Url" -ForegroundColor Green
Write-Host "  Root Dir : $Root" -ForegroundColor Gray
Write-Host "  Press Ctrl+C to stop server." -ForegroundColor DarkGray
Write-Host ""

if (-not $NoBrowser) {
  Start-Process $Url | Out-Null
}

try {
  while ($true) {
    $Client = $Listener.AcceptTcpClient()
    try {
      $Stream = $Client.GetStream()
      $Reader = New-Object System.IO.StreamReader($Stream, [System.Text.Encoding]::ASCII, $false, 4096, $true)
      $RequestLine = $Reader.ReadLine()

      while ($true) {
        $HeaderLine = $Reader.ReadLine()
        if ([string]::IsNullOrEmpty($HeaderLine)) { break }
      }

      if (-not [string]::IsNullOrEmpty($RequestLine)) {
        $Parts = $RequestLine.Split(' ')
        $RawPath = if ($Parts.Length -ge 2) { $Parts[1].Split('?')[0] } else { "/" }
        $RelPath = [Uri]::UnescapeDataString($RawPath.TrimStart('/'))
        if ([string]::IsNullOrWhiteSpace($RelPath)) { $RelPath = "index.html" }

        $FullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $RelPath))

        if (-not $FullPath.StartsWith($Root, [System.StringComparison]::OrdinalIgnoreCase)) {
          $Header = [System.Text.Encoding]::ASCII.GetBytes("HTTP/1.1 403 Forbidden`r`nContent-Length: 0`r`nConnection: close`r`n`r`n")
          $Stream.Write($Header, 0, $Header.Length)
        } elseif (Test-Path $FullPath -PathType Leaf) {
          $Ext = [System.IO.Path]::GetExtension($FullPath).ToLowerInvariant()
          $Mime = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
          $Body = [System.IO.File]::ReadAllBytes($FullPath)
          $HeaderStr = "HTTP/1.1 200 OK`r`nContent-Type: $Mime`r`nContent-Length: $($Body.Length)`r`nAccess-Control-Allow-Origin: *`r`nCache-Control: no-cache`r`nConnection: close`r`n`r`n"
          $Header = [System.Text.Encoding]::ASCII.GetBytes($HeaderStr)
          $Stream.Write($Header, 0, $Header.Length)
          $Stream.Write($Body, 0, $Body.Length)
        } else {
          $Msg = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
          $HeaderStr = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain`r`nContent-Length: $($Msg.Length)`r`nConnection: close`r`n`r`n"
          $Header = [System.Text.Encoding]::ASCII.GetBytes($HeaderStr)
          $Stream.Write($Header, 0, $Header.Length)
          $Stream.Write($Msg, 0, $Msg.Length)
        }
        $Stream.Flush()
      }
    } finally {
      $Client.Close()
    }
  }
} finally {
  $Listener.Stop()
}
