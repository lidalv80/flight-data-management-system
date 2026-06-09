/**
 * 从附件 xlsx「参数汇总」生成 ENGINE 页业务 ID 注册表（可审计、可构建）。
 * npm run build:engine-registry
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import XLSX from 'xlsx'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')

/** 研究报告 ENGINE 节选去重编号（与 extractReport12Engine.mjs 一致） */
export const ENGINE_BUSINESS_IDS = [
  'A00789',
  'A00800',
  'A00813',
  'A00814',
  'A00872',
  'A00945',
  'A01066',
  'A01077',
  'A01090',
  'A01091',
  'A01095',
  'A01149',
  'A01221',
  'A01557',
  'A01558',
  'A02006',
  'A02007',
  'A02016',
  'A02017',
  'A02026',
  'A02027',
  'A02104',
  'A02106',
  'A02108',
  'A02110',
  'A02112',
  'A02114',
  'A02479',
  'A02591',
  'A02592',
  'S00004',
  'S00005',
]

const XLSX_PATH = path.join(
  root,
  'doc',
  '贾鹏---0324---A320 各系统计算机ARINC 429 (SD 仪表还原-验证参数） 2026-03-24 (附件1).xlsx',
)
const OUT = path.join(root, 'src', 'sd', 'engine', 'data', 'engineRegistry.json')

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
  if (efis.includes('SD-发动机')) s += 10
  if (efis.includes('发动机') && !efis.includes('引气')) s += 3
  return s
}

function main() {
  const wb = XLSX.readFile(XLSX_PATH)
  const ws = wb.Sheets['参数汇总']
  if (!ws) throw new Error('缺少工作表 参数汇总')
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' })

  const idSet = new Set(ENGINE_BUSINESS_IDS)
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

  for (const id of ENGINE_BUSINESS_IDS) {
    if (!byId.has(id)) console.warn('[buildEngineRegistry] 缺失业务 ID:', id)
  }

  const entries = ENGINE_BUSINESS_IDS.filter((id) => byId.has(id)).map((id) => {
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
