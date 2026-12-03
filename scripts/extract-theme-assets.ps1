Add-Type -AssemblyName System.IO.Compression.FileSystem
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$themeTarget = [IO.Path]::GetFullPath((Join-Path $projectRoot 'output/theme-source'))
[IO.Directory]::CreateDirectory($themeTarget) | Out-Null
Get-ChildItem -LiteralPath (Join-Path $projectRoot 'themes') -Filter *.zip | ForEach-Object {
  $archive = [IO.Compression.ZipFile]::OpenRead($_.FullName)
  try {
    foreach ($entry in $archive.Entries) {
      $destination = [IO.Path]::GetFullPath((Join-Path $themeTarget $entry.FullName))
      if (-not $destination.StartsWith($themeTarget + [IO.Path]::DirectorySeparatorChar)) { throw 'Unsafe archive entry path' }
      if ($entry.Name) {
        [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($destination)) | Out-Null
        [IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $destination, $true)
      }
    }
  } finally { $archive.Dispose() }
}
Write-Output 'Source archives extracted to output/theme-source. Originals unchanged.'
