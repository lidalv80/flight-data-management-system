param(
  [string]$InputPath = "doc/需求文档/01-需求文档.md",
  [string]$OutputPath = "doc/需求文档/01-需求文档.docx",
  [string]$ReferenceDoc = "doc/需求文档/reference.custom.docx",
  [switch]$Toc,
  [string]$Title = "飞行数据运行管理系统 需求文档"
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path $InputPath)) { throw "Input not found: $InputPath" }
if (-not (Test-Path $ReferenceDoc)) { throw "Reference docx not found: $ReferenceDoc" }

$filter = "scripts/pandoc/figure-caption.lua"
if (-not (Test-Path $filter)) { throw "Lua filter not found: $filter" }

$args = @(
  "--metadata", "title=$Title",
  "--from", "gfm+pipe_tables",
  "--to", "docx",
  "--reference-doc=$ReferenceDoc",
  "--lua-filter=$filter",
  "--output=$OutputPath",
  $InputPath
)

if ($Toc) {
  # 如需目录，打开该开关即可
  $args = @("--toc") + $args
}

Write-Host "Exporting Word..."
Write-Host "  Input : $InputPath"
Write-Host "  Output: $OutputPath"
pandoc @args
if ($LASTEXITCODE -ne 0) {
  # 常见原因：Word 正在打开输出文件导致被锁
  $ts = (Get-Date).ToString("yyyyMMdd-HHmmss")
  $alt = [System.IO.Path]::ChangeExtension($OutputPath, $null) + "_$ts.docx"
  Write-Host "Primary output failed (exit $LASTEXITCODE). Trying alternate output: $alt"

  $args2 = @(
    "--metadata", "title=$Title",
    "--from", "gfm+pipe_tables",
    "--to", "docx",
    "--reference-doc=$ReferenceDoc",
    "--lua-filter=$filter",
    "--output=$alt",
    $InputPath
  )
  if ($Toc) { $args2 = @("--toc") + $args2 }

  pandoc @args2
  if ($LASTEXITCODE -ne 0) { throw "pandoc failed with exit code $LASTEXITCODE" }
  Write-Host "Done. (alternate)"
  exit 0
}

Write-Host "Done."

