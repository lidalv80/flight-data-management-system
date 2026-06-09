// 译码库 10 条
const decodeVersions = ['A320CSC31', 'X-plane', 'ceshi', '1.0.1', 'A320CSC27', 'A321CSC28', 'A319CSC51', '737-800-V1', 'A330CSC22', 'B787-V2']
const refVersions = ['A320CSC27', '1.0.0', '', 'A320CSC27', '', 'A320CSC25', '', '737-800', '', '']
const eventVersions = ['事件库-标准版', '', '', '事件库-标准版', '', '', '事件库-标准版', '', '', '']
const words = [1024, 256, 512, 1824, 768, 2048, 512, 1024, 1536, 896]
const modifiers = ['liuchun', 'tianshan', 'syy_admin', 'admin', 'operator', 'liuchun', 'tianshan', 'syy_admin', 'admin', 'operator']

// 统一尾号池：仅展示这三个（用于译码库与匹配规则 mock）
const aircraftPool = ['B-8685', 'B-8686', 'B-8948', 'B-8685', 'B-8686', 'B-8948', 'B-8685', 'B-8686', 'B-8948', 'B-8685']
const matchAircraftPool = ['B-8686', 'B-8948', 'B-8685', 'B-8686', 'B-8948', 'B-8685', 'B-8686', 'B-8948', 'B-8685', 'B-8686', 'B-8948', 'B-8685', 'B-8686']

function randomDate2026() {
  const start = new Date('2026-01-01').getTime()
  const end = new Date('2026-12-31').getTime()
  const t = start + Math.random() * (end - start)
  return new Date(t).toISOString().slice(0, 19).replace('T', ' ')
}

export const decodingLibraryData = Array.from({ length: 10 }, (_, i) => {
  const is717 = i % 2 === 0
  const av = String(decodeVersions[i] || '')
  const aircraftType =
    av.includes('A319') ? 'A319' : av.includes('A321') ? 'A321' : av.includes('A320') ? 'A320' : ['A319', 'A320', 'A321'][i % 3]
  return {
    id: i + 1,
    engineType: is717 ? 'DMC译码引擎(717)' : 'DMC译码引擎(429)',
    decodeVersion: decodeVersions[i],
    refVersion: refVersions[i],
    eventVersion: eventVersions[i],
    ...(is717 && { word: words[i] }), // 仅 717 有 word，429 无
    aircraftType,
    aircraftNo: aircraftPool[i],
    lastModifier: modifiers[i],
    createTime: randomDate2026(),
  }
})

// 匹配规则 13 条
const matchDecodeVersions = ['A320CSC27', '1.0.0', 'A328CSC31', 'X-plane', 'A321', 'XH-TEST-SIMULATE', 'A319CSC51', '737-800-V1', 'A330CSC22', 'B787-V2', 'A320CSC31', 'ceshi', '1.0.1']
const dataFiles = ['raw.dat', '.*.dat', 'raw.dat', '.*.dat', 'raw.dat', '.*.dat', 'raw.dat', '.*.dat', 'raw.dat', '.*.dat', 'raw.dat', '.*.dat', 'raw.dat']
const packageRules = [
  '([A-Z]{1}-[0-9a-zA-Z]{4})_([0-9]{14})',
  '([A-Z]{1}-[0-9a-zA-Z]{4})_([0-9]{8})',
  '.*\\.zip',
  '([A-Z]{2}\\d{4})_.*',
  '([A-Z]{1}-[0-9a-zA-Z]{4})_.*\\.dat',
  '.*\\.tar\\.gz',
  '([A-Z]{1}-[0-9a-zA-Z]{4})_([0-9]{12})',
  '.*\\.rar',
  '([A-Z]{2}\\d{4})_([0-9]{8})',
  '.*\\.7z',
  '([A-Z]{1}-[0-9a-zA-Z]{4})_([0-9]{10})',
  '.*\\.dat\\.zip',
  '([A-Z]{2}\\d{4})_.*\\.dat',
]

export const matchingRulesData = Array.from({ length: 13 }, (_, i) => ({
  id: i + 1,
  engineType: i % 3 === 0 ? 'DMC译码引擎(429)' : 'DMC译码引擎(717)',
  decodeVersion: matchDecodeVersions[i],
  dataFile: dataFiles[i],
  aircraftType: ['A319', 'A320', 'A321'][i % 3],
  aircraftNo: matchAircraftPool[i],
  packageRule: packageRules[i],
  createTime: randomDate2026(),
}))

// DMC 参数库初始数据（按引擎 ID 区分，译码库用 id 1-10，匹配规则用 101-113）
const dmcParamTemplates = [
  { paramEn: 'Throttle lever angle Eng 1', paramCn: '发动机1 油门杆角度', dataType: 'FLOAT', unit: 'deg' },
  { paramEn: 'Fuel flow Eng 1', paramCn: '发动机1 燃油流量', dataType: 'FLOAT', unit: 'kg/h' },
  { paramEn: 'N1 actual Eng 1', paramCn: '发动机1 低压转子转速实际值', dataType: 'FLOAT', unit: '%' },
  { paramEn: 'EGT Eng 1', paramCn: '发动机1 排气温度', dataType: 'FLOAT', unit: '°C' },
  { paramEn: 'Fuel quantity center tank', paramCn: '中央油箱燃油量', dataType: 'FLOAT', unit: 'kg' },
  { paramEn: 'APU bleed valve open', paramCn: 'APU引气活门打开', dataType: 'DISCRETE', unit: '-' },
  { paramEn: 'Altitude', paramCn: '高度', dataType: 'FLOAT', unit: 'ft' },
  { paramEn: 'Ground speed', paramCn: '地速', dataType: 'FLOAT', unit: 'kt' },
]

export function getInitialDmcParams(engineKey) {
  const base = dmcParamTemplates.map((p, i) => ({
    id: `${engineKey}-${i + 1}`,
    paramEn: p.paramEn,
    paramCn: p.paramCn,
    dataType: p.dataType,
    unit: p.unit || '-',
  }))
  return base.slice(0, 4 + (engineKey % 4))
}
