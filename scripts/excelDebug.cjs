const XLSX = require('xlsx')
const path = require('path')

const excelPath = path.join(__dirname, '../A320 各系统计算机ARINC 429 (SD仪表还原） 2026-03-16 (统计).xlsx')
const workbook = XLSX.readFile(excelPath)

console.log('All sheets:', workbook.SheetNames)
console.log('')

workbook.SheetNames.forEach((name, idx) => {
  const sheet = workbook.Sheets[name]
  const range = XLSX.utils.decode_range(sheet['!ref'] || 'A1')
  console.log(`Sheet ${idx}: ${name}`)
  console.log('  Range:', sheet['!ref'], 'Rows:', range.e.r + 1, 'Cols:', range.e.c + 1)
  const data = XLSX.utils.sheet_to_json(sheet, { header: 1 })
  console.log('  First row:', data[0]?.slice(0, 25))
  if (data[1]) console.log('  Second row:', data[1]?.slice(0, 25))
  console.log('')
})
