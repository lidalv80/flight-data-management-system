/**
 * F/CTL（飞控）页：Excel EFIS = SD-飞控
 * npm run build:fctl-registry
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import XLSX from 'xlsx'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')

export const FCTL_BUSINESS_IDS = [
  'A00756',
  'A00760',
  'A01828',
  'A01829',
  'A01830',
  'A01831',
  'A01832',
  'A01844',
  'A01888',
  'A01889',
  'A01890',
  'A01891',
  'A01892',
  'A01893',
  'A02308',
  'A02309',
  'A02310',
  'A02311',
  'A02312',
  'A02322',
  'A02368',
  'A02369',
  'A02370',
  'A02371',
  'A02372',
  'A02373',
  'A02417',
  'A02420',
  'A02436',
  'A02440',
  'A02444',
  'A02563',
  'A02564',
  'A02566',
  'A02567',
  'A02569',
  'A02570',
  'A02572',
  'A02573',
  'A02575',
  'A02576',
]

const XLSX_PATH = path.join(
  root,
  'doc',
  '贾鹏---0324---A320 各系统计算机ARINC 429 (SD 仪表还原-验证参数） 2026-03-24 (附件1).xlsx',
)
const OUT = path.join(root, 'src', 'sd', 'fctl', 'data', 'fctlRegistry.json')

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
  if (efis === 'SD-飞控' || efis.includes('SD-飞控')) s += 15
  if (efis.includes('飞控')) s += 4
  return s
}

function main() {
  const wb = XLSX.readFile(XLSX_PATH)
  const ws = wb.Sheets['参数汇总']
  if (!ws) throw new Error('缺少工作表 参数汇总')
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' })
  const idSet = new Set(FCTL_BUSINESS_IDS)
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

  for (const id of FCTL_BUSINESS_IDS) {
    if (!byId.has(id)) console.warn('[buildFctlRegistry] 缺失业务 ID:', id)
  }

  const entries = FCTL_BUSINESS_IDS.filter((id) => byId.has(id)).map((id) => {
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
      '页面在附件中标注为 SD-飞控，对应 UI 仪表 F/CTL。',
      'ELAC/SEC（Not fault/Fault）：工程值 1 为 Fault。',
      'DIS No/Yes 类故障（舵面、扰流板故障等）：工程值 1 为 Yes，按故障着色。',
      '扰流板位置有效 SPOILERn POS VALID：state1=Yes → 工程值 1 表示有效。',
      '舵面可用 AVAIL 类（仅 state0=Yes）：与其它页一致，工程值 0 表示 Yes/可用。',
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
