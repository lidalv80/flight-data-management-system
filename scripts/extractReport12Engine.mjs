/**
 * 从研究报告 .doc（UTF-16LE 粗提取）截取 ENGINE 页面章节，
 * 提取 A/S/T + 5 位数字类业务 ID，与 Excel「参数汇总」S 列匹配，生成 MD。
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import XLSX from 'xlsx'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')

const DOC = path.join(root, 'doc', 'A320 SD 仪表显示和驱动数据分析研究报告 2026-3-25.doc')
const XLSX_PATH = path.join(
  root,
  'doc',
  '贾鹏---0324---A320 各系统计算机ARINC 429 (SD 仪表还原-验证参数） 2026-03-24 (附件1).xlsx',
)
const OUT_SECTION = path.join(root, 'doc', '研究报告_1.2_ENGINE页面_原文摘录.md')
const OUT_MATCH = path.join(root, 'doc', '研究报告_1.2_ENGINE页面_参数Excel对照.md')

function extractUtf16ish(buf) {
  let s = ''
  for (let i = 0; i < buf.length - 1; i += 2) {
    const c = buf.readUInt16LE(i)
    if (c >= 0x20 && c !== 0xffff) s += String.fromCharCode(c)
    else s += '\n'
  }
  return s
}

/** 与 A01557 同类：[AST]＋5 位数字 */
const PARAM_RE = /(?<![A-Z0-9])[AST][0-9]{5}(?![0-9])/gi

function cleanSectionText(t) {
  return t
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^\s+|\s+$/gm, '')
    .trim()
}

function main() {
  const buf = fs.readFileSync(DOC)
  const full = extractUtf16ish(buf)

  const start = full.indexOf('ENGINE页面（70章）')
  const end = full.indexOf('BLEED页面')
  if (start === -1) throw new Error('未找到 ENGINE页面（70章）')
  if (end === -1 || end <= start) throw new Error('未找到 BLEED页面 或顺序异常')

  const section = full.slice(start, end)
  const codes = new Set()
  let m
  const re = new RegExp(PARAM_RE.source, PARAM_RE.flags)
  while ((m = re.exec(section)) !== null) codes.add(m[0].toUpperCase())

  const sortedCodes = [...codes].sort()

  const sectionMd = `# 研究报告 1.2 节 — ENGINE 页面（引擎仪表）原文摘录

> 来源：《A320 SD 仪表显示和驱动数据分析研究报告 2026-3-25.doc》  
> 说明：Word 正文中未出现显式标题「1.2」，按文档结构将 **「ENGINE页面（70章）」** 整节视为与 **§1.2 引擎/发动机 SD 页面** 对应的章节；截取至 **「BLEED页面」** 之前。

## 去重后参数编号统计

- **本节选现格式 \`A/S/T + 5 位数字\` 的编号共 ${sortedCodes.length} 个**（与文中示例 \`A01557\` 同类）。

## 摘录正文

\`\`\`text
${cleanSectionText(section)}
\`\`\`

## 附录：去重编号列表（${sortedCodes.length} 个）

\`${sortedCodes.join('`、`')}\`
`

  fs.writeFileSync(OUT_SECTION, sectionMd, 'utf8')

  const wb = XLSX.readFile(XLSX_PATH)
  const ws = wb.Sheets['参数汇总']
  if (!ws) throw new Error('未找到工作表「参数汇总」')
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' })
  const headers = rows[0].map((h) => String(h ?? '').trim())

  const colS = 18
  const byId = new Map()
  for (let r = 1; r < rows.length; r++) {
    const id = String(rows[r][colS] ?? '')
      .trim()
      .toUpperCase()
    if (!id) continue
    if (!byId.has(id)) byId.set(id, [])
    byId.get(id).push({ rowIndex: r + 1, data: rows[r] })
  }

  const notFound = []
  const found = []

  for (const id of sortedCodes) {
    const hits = byId.get(id)
    if (!hits || hits.length === 0) notFound.push(id)
    else found.push({ id, hits })
  }

  let matchMd = `# ENGINE 页面节选参数 ↔ Excel「参数汇总」S 列（业务 ID）对照

> Excel：\`贾鹏---0324---A320 各系统计算机ARINC 429 (SD 仪表还原-验证参数） 2026-03-24 (附件1).xlsx\`  
> 工作表：**参数汇总**  
> 匹配列：**S 列** — ${headers[colS] || '业务ID'}

## 汇总

| 项目 | 数量 |
|------|------|
| 节选中去重编号（A/S/T+5位） | ${sortedCodes.length} |
| 在 S 列精确命中 | ${found.reduce((a, f) => a + f.hits.length, 0)} 行（${found.length} 个编号有命中） |
| 未在 S 列找到 | ${notFound.length} |

## 未命中 S 列的编号

${notFound.length === 0 ? '（无）' : notFound.map((x) => `- \`${x}\``).join('\n')}

## 命中行明细（按编号）

`

  for (const { id, hits } of found) {
    matchMd += `### ${id}\n\n`
    for (const { rowIndex, data } of hits) {
      matchMd += `**Excel 数据行号：${rowIndex}**（表内第 ${rowIndex} 行）\n\n`
      matchMd += `| 列名 | 值 |\n|------|-----|\n`
      for (let c = 0; c < headers.length; c++) {
        const val = data[c]
        const str = val === '' || val === null || val === undefined ? '' : String(val)
        if (str === '') continue
        const hn = headers[c] || `列${c + 1}`
        const cell = str.replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>')
        matchMd += `| ${hn.replace(/\|/g, '\\|')} | ${cell} |\n`
      }
      matchMd += '\n'
    }
  }

  fs.writeFileSync(OUT_MATCH, matchMd, 'utf8')

  console.log('Wrote', OUT_SECTION)
  console.log('Wrote', OUT_MATCH)
  console.log('Unique codes', sortedCodes.length, sortedCodes.join(','))
  console.log('Not in Excel S:', notFound)
}

main()
