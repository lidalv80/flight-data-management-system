/**
 * COND 页：Excel EFIS = SD-空调
 * npm run build:cond-registry
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import XLSX from 'xlsx'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')

export const COND_BUSINESS_IDS = [
  'A00149',
  'A00150',
  'A00151',
  'A00484',
  'A00486',
  'A00691',
  'A00692',
  'A00693',
  'A02165',
  'A02182',
  'A02194',
  'A02195',
  'A02629',
  'A02630',
  'A02631',
  'A10004',
  'A10006',
  'A10063',
  'A10071',
]

const XLSX_PATH = path.join(
  root,
  'doc',
  '贾鹏---0324---A320 各系统计算机ARINC 429 (SD 仪表还原-验证参数） 2026-03-24 (附件1).xlsx',
)
const OUT = path.join(root, 'src', 'sd', 'cond', 'data', 'condRegistry.json')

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

function scoreRowForDedup(row) {
  const efis = str(row[COL.efis])
  let s = 0
  if (efis === 'SD-空调' || efis.includes('SD-空调')) s += 15
  if (efis.includes('空调')) s += 3
  return s
}

function main() {
  const wb = XLSX.readFile(XLSX_PATH)
  const ws = wb.Sheets['参数汇总']
  if (!ws) throw new Error('缺少工作表 参数汇总')
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' })
  const idSet = new Set(COND_BUSINESS_IDS)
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
      _score: scoreRowForDedup(rows[r]),
    })
  }

  const byId = new Map()
  for (const c of candidates) {
    const prev = byId.get(c.businessId)
    if (!prev || c._score > prev._score) byId.set(c.businessId, c)
  }

  for (const id of COND_BUSINESS_IDS) {
    if (!byId.has(id)) console.warn('[buildCondRegistry] 缺失业务 ID:', id)
  }

  const entries = COND_BUSINESS_IDS.filter((id) => byId.has(id)).map((id) => {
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
      'A02195 在附件中按 SDI 对应多套热空气活门；去重后仅保留一行。译码/Mock 用 XCOND_TRIM_CKPT_PCT、XCOND_TRIM_FWD_PCT、XCOND_TRIM_AFT_PCT（0–100）。',
      '货舱区温度在附件「SD-空调」无独立 S 列项，用 XC_CARGO_FWD_TEMP、XC_CARGO_AFT_TEMP、XC_CARGO_FWD_TGT、XC_CARGO_AFT_TGT（°C）及 XC_CARGO_*_VALVE_OPEN。',
      '区域目标温度用 XC_TARGET_CKPT/FWD/AFT（°C）。',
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
