/**
 * FUEL 页业务 ID：Excel「参数汇总」中 EFIS=SD-燃油 的 25 项 + 与燃油页共用的 F.USED/F.FLOW（SD-发动机）
 * npm run build:fuel-registry
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import XLSX from 'xlsx'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')

/** SD-燃油 25 项 + 发动机页燃油流量/已耗燃油（燃油 SD  schematic 共用） */
export const FUEL_BUSINESS_IDS = [
  'S00004',
  'S00005',
  'A01557',
  'A01558',
  'A00518',
  'A00519',
  'A00921',
  'A00943',
  'A01197',
  'A01219',
  'A01532',
  'A01533',
  'A01553',
  'A01554',
  'A01555',
  'A01556',
  'A01559',
  'A01560',
  'A01561',
  'A01907',
  'A01908',
  'A01909',
  'A01910',
  'A01935',
  'A02387',
  'A02388',
  'A02389',
  'A02390',
  'A02687',
]

const XLSX_PATH = path.join(
  root,
  'doc',
  '贾鹏---0324---A320 各系统计算机ARINC 429 (SD 仪表还原-验证参数） 2026-03-24 (附件1).xlsx',
)
const OUT = path.join(root, 'src', 'sd', 'fuel', 'data', 'fuelRegistry.json')

const COL = {
  busCode: 0,
  busName: 1,
  label: 2,
  sdi1: 3,
  sdi2: 4,
  lsb: 7,
  labelName: 8,
  txmt: 10,
  ssmType: 11,
  paramName: 13,
  ata: 15,
  efis: 16,
  nameZh: 17,
  businessId: 18,
  dmcVerify: 19,
  bits: 23,
  paraType: 24,
  opRange: 26,
  offset: 27,
  signBit: 28,
  resolution: 31,
  units: 32,
  tensExp: 33,
  state0: 37,
  state1: 38,
}

function num(v) {
  if (v === '' || v === null || v === undefined) return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

function str(v) {
  return v === null || v === undefined ? '' : String(v).trim()
}

function scoreRowForDedup(row, businessId) {
  const efis = str(row[COL.efis])
  let s = 0
  const engineShared = new Set(['A01557', 'A01558', 'S00004', 'S00005'])
  if (engineShared.has(businessId)) {
    if (efis.includes('SD-发动机')) s += 12
    if (efis.includes('发动机')) s += 4
  } else {
    if (efis === 'SD-燃油' || efis.includes('SD-燃油')) s += 12
    if (efis.includes('燃油') && !efis.includes('APU')) s += 2
  }
  return s
}

function main() {
  const wb = XLSX.readFile(XLSX_PATH)
  const ws = wb.Sheets['参数汇总']
  if (!ws) throw new Error('缺少工作表 参数汇总')
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' })

  const idSet = new Set(FUEL_BUSINESS_IDS)
  const candidates = []

  for (let r = 1; r < rows.length; r++) {
    const bid = str(rows[r][COL.businessId]).toUpperCase()
    if (!idSet.has(bid)) continue
    candidates.push({
      excelRow: r + 1,
      businessId: bid,
      busCode: str(rows[r][COL.busCode]),
      busName: str(rows[r][COL.busName]),
      label: num(rows[r][COL.label]),
      sdi1: str(rows[r][COL.sdi1]),
      sdi2: str(rows[r][COL.sdi2]),
      lsb: num(rows[r][COL.lsb]),
      parameterName: str(rows[r][COL.paramName]),
      ataChapter: str(rows[r][COL.ata]),
      efisSystem: str(rows[r][COL.efis]),
      nameZh: str(rows[r][COL.nameZh]),
      dmcVerify: str(rows[r][COL.dmcVerify]),
      bits: num(rows[r][COL.bits]),
      paraType: str(rows[r][COL.paraType]).toUpperCase() || 'UNKNOWN',
      operationalRange: str(rows[r][COL.opRange]),
      offset: str(rows[r][COL.offset]),
      signBit: str(rows[r][COL.signBit]).toLowerCase() === 'yes',
      resolution: num(rows[r][COL.resolution]) ?? 1,
      units: str(rows[r][COL.units]),
      tensExponent: num(rows[r][COL.tensExp]) ?? 0,
      state0: str(rows[r][COL.state0]),
      state1: str(rows[r][COL.state1]),
      labelName: str(rows[r][COL.labelName]),
      txmt: num(rows[r][COL.txmt]),
      ssmType: str(rows[r][COL.ssmType]),
      _score: scoreRowForDedup(rows[r], bid),
    })
  }

  const byId = new Map()
  for (const c of candidates) {
    const prev = byId.get(c.businessId)
    if (!prev || c._score > prev._score) byId.set(c.businessId, c)
  }

  for (const id of FUEL_BUSINESS_IDS) {
    if (!byId.has(id)) console.warn('[buildFuelRegistry] 缺失业务 ID:', id)
  }

  const entries = FUEL_BUSINESS_IDS.filter((id) => byId.has(id)).map((id) => {
    const e = byId.get(id)
    delete e._score
    return e
  })

  const dupNote = candidates.filter((c) => {
    const chosen = byId.get(c.businessId)
    return chosen && chosen.excelRow !== c.excelRow
  })

  const payload = {
    generatedAt: new Date().toISOString(),
    sourceFile: path.basename(XLSX_PATH),
    sheet: '参数汇总',
    columnBusinessId: 'S (业务ID)',
    notes: [
      '油箱分舱油量等 BNR 行在附件中无 S 列业务号，译码/Mock 可使用 params 扩展键 XFQ_*（见 fuelRules 注释）。',
    ],
    duplicateRowsOmitted: dupNote.map((d) => ({
      businessId: d.businessId,
      excelRow: d.excelRow,
      efisSystem: d.efisSystem,
    })),
    entries,
  }

  fs.mkdirSync(path.dirname(OUT), { recursive: true })
  fs.writeFileSync(OUT, JSON.stringify(payload, null, 2), 'utf8')
  console.log('Wrote', OUT, 'entries', entries.length)
}

main()
