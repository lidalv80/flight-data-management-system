const XLSX = require('xlsx')
const path = require('path')
const fs = require('fs')

const excelPath = path.join(__dirname, '../A320 各系统计算机ARINC 429 (SD仪表还原） 2026-03-16 (统计).xlsx')
const outputPath = path.join(__dirname, '../src/data/arinc429Params.json')

const workbook = XLSX.readFile(excelPath)
const sheetName = workbook.SheetNames.find((s) => s === '参数汇总') || workbook.SheetNames[0]
const sheet = workbook.Sheets[sheetName]
const data = XLSX.utils.sheet_to_json(sheet, { header: 1 })

// Excel 列索引: A=0, B=1, ... N=13, Q=16, R=17
const COL_Q = 16  // 仪表名称
const COL_N = 13  // 参数英文名称
const COL_R = 17  // 中文名称

const result = {}

for (let i = 1; i < data.length; i++) {
  const row = data[i]
  const instrument = row[COL_Q] ? String(row[COL_Q]).trim() : ''
  const paramEn = row[COL_N] ? String(row[COL_N]).trim() : ''
  const paramCn = row[COL_R] ? String(row[COL_R]).trim() : ''

  if (!instrument || !paramEn) continue

  if (!result[instrument]) {
    result[instrument] = []
  }

  const exists = result[instrument].some(
    (p) => p.paramEn === paramEn && p.paramCn === paramCn
  )
  if (!exists) {
    result[instrument].push({ paramEn, paramCn })
  }
}

const instruments = Object.keys(result).filter(Boolean).sort()
const output = {
  instruments: instruments.map((name) => ({
    name,
    params: result[name],
  })),
}

fs.writeFileSync(outputPath, JSON.stringify(output, null, 2), 'utf8')
console.log(`已转换 ${output.instruments.length} 个仪表，共 ${output.instruments.reduce((s, i) => s + i.params.length, 0)} 个参数`)
console.log(`输出: ${outputPath}`)
