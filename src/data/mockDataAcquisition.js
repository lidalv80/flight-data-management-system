// 数据获取 mock 数据

import { decodingLibraryData } from './mockDataParsing'

const aircraftModels = ['A319', 'A320', 'A321']
const flightNos = ['3U8718', 'CA1234', 'MU5678', 'CZ9012', 'HU3456', '9C7890']
const routes = ['ZGDW-ZUUU', 'ZBAA-ZSPD', 'ZGGG-ZBAA', 'ZUUU-ZBAA', 'ZSPD-ZGGG', 'ZBAA-ZUUU']
const flightTypes = ['正班', '调机', '训练', '正班', '正班', '正班']
const uploaders = ['online', 'admin', 'operator', 'liuchun', 'tianshan']

function randomDate2026() {
  const start = new Date('2026-01-01').getTime()
  const end = new Date('2026-12-31').getTime()
  const t = start + Math.random() * (end - start)
  return new Date(t).toISOString().slice(0, 19).replace('T', ' ')
}

function randomDate2026Short() {
  const start = new Date('2026-01-01').getTime()
  const end = new Date('2026-12-31').getTime()
  const t = start + Math.random() * (end - start)
  return new Date(t).toISOString().slice(0, 10)
}

// 生成不重复的注册号（飞机号）
const regNos = ['B-8685', 'B-8686', 'B-8948']

// 主列表数据
export function getInitialAcquisitionData() {
  return Array.from({ length: 12 }, (_, i) => {
    const modelIdx = i % aircraftModels.length
    const uploadTime = randomDate2026()
    const flightDate = randomDate2026Short()
    const regNo = regNos[i % regNos.length]
    const fileName = `QAR~${regNo}_${flightDate.replace(/-/g, '')}113334.zip`
    return {
      id: i + 1,
      model: aircraftModels[modelIdx],
      regNo,
      airline: 'CSC',
      uploadTimePek: uploadTime,
      fileName,
      size: `${(0.5 + Math.random() * 2).toFixed(2)}M`,
      type: 'DMC',
      segments: Math.floor(Math.random() * 3) + 1,
      uploader: uploaders[i % uploaders.length],
      progressSteps: 4,
      status: '正常',
      flightNo: flightNos[modelIdx],
      flightDate,
      route: routes[modelIdx],
      flightType: flightTypes[modelIdx],
    }
  })
}

// 详情弹窗内的译码航班数据
export function getDecodedFlightsForRecord(record) {
  const regNo = record?.regNo || regNos[0]
  const segs = record?.segments || 1
  const libN = decodingLibraryData.length || 1
  return Array.from({ length: segs }, (_, i) => {
    const lib = decodingLibraryData[((Number(record?.id) || 1) + i - 1 + libN) % libN]
    const decodeLibraryName = lib?.decodeVersion || '—'
    const decodeVersion =
      (lib?.refVersion && String(lib.refVersion).trim()) || lib?.decodeVersion || '—'
    const engineType = lib?.engineType || '—'
    return {
      id: `${record?.id || 1}-${i + 1}`,
      processTimePek: randomDate2026(),
      flightDateUtc: `${record?.flightDate || randomDate2026Short()} 00:00:00`,
      regNo,
      duration: '00:00:03',
      route: 'ZGOW - ZUUU',
      fileName: record?.fileName || `QAR~${regNo}_20251226113334.zip`,
      matchedFlight: String(104924947 + i * 1000),
      flightType: '正常航班',
      decodeLibraryName,
      decodeVersion,
      engineType,
    }
  })
}

// 处理日志 mock
export function getProcessLogForRecord() {
  return [
    { time: '2026-01-30 14:03:12', level: 'INFO', msg: '开始解析文件' },
    { time: '2026-01-30 14:03:13', level: 'INFO', msg: '匹配译码规则成功' },
    { time: '2026-01-30 14:03:14', level: 'INFO', msg: '译码完成，共 1 个航段' },
    { time: '2026-01-30 14:03:15', level: 'INFO', msg: '处理完成' },
  ]
}
