/**
 * WHEEL 页：Excel EFIS = SD-轮页面
 * npm run build:wheel-registry
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import XLSX from 'xlsx'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')

export const WHEEL_BUSINESS_IDS = [
  'A00162',
  'A00164',
  'A00376',
  'A00377',
  'A00378',
  'A00379',
  'A00440',
  'A00441',
  'A00442',
  'A00443',
  'A00455',
  'A00457',
  'A01581',
  'A01583',
  'A01853',
  'A01855',
  'A01857',
  'A01865',
  'A01879',
  'A02052',
  'A02058',
  'A02060',
  'A02064',
  'A02068',
  'A02079',
  'A02333',
  'A02335',
  'A02337',
  'A02341',
  'A02345',
  'A02359',
]

const XLSX_PATH = path.join(
  root,
  'doc',
  '贾鹏---0324---A320 各系统计算机ARINC 429 (SD 仪表还原-验证参数） 2026-03-24 (附件1).xlsx',
)
const OUT = path.join(root, 'src', 'sd', 'wheel', 'data', 'wheelRegistry.json')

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
  if (efis === 'SD-轮页面' || efis.includes('SD-轮')) s += 15
  if (efis.includes('轮')) s += 2
  return s
}

function main() {
  const wb = XLSX.readFile(XLSX_PATH)
  const ws = wb.Sheets['参数汇总']
  if (!ws) throw new Error('缺少工作表 参数汇总')
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' })
  const idSet = new Set(WHEEL_BUSINESS_IDS)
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

  for (const id of WHEEL_BUSINESS_IDS) {
    if (!byId.has(id)) console.warn('[buildWheelRegistry] 缺失业务 ID:', id)
  }

  const entries = WHEEL_BUSINESS_IDS.filter((id) => byId.has(id)).map((id) => {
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
      '起落架放下锁定：A02060/A01857/A02337 为 state0=Not locked down, state1=Locked down → 工程值 1 表示已锁定放下。',
      'Gear locked up OR selected down 类 NOT：多为 state0=No state1=Yes → 工程值 1 表示异常工况（琥珀）。',
      'BSCU/Antiskid/NWS/刹车故障类：state1=Fault 的参数，工程值 1 多为故障。',
      'AUTOBRAKE NOT FAULT（A00376/A00377）：state0=Yes 为正常 → 工程值 0 正常；AUTOBRAKE OFF（A00378/A00379）：state1=Yes 为关断 → 工程值 1 表示关断。',
      '舱门全开：state1=Yes → 工程值 1 表示全开。',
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
