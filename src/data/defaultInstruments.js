import arinc429Params from './arinc429Params.json'

// 默认 3 个主要仪表（发动机、燃油、引气）及 4 个默认参数
export function getDefaultInstruments() {
  const instMap = {}
  arinc429Params.instruments.forEach((i) => {
    instMap[i.name] = i.params
  })

  const engineParams = instMap['SD-发动机'] || []
  const fuelParams = instMap['SD-燃油'] || []
  const bleedParams = instMap['SD-引气'] || []

  return [
    {
      instrumentName: 'SD-发动机',
      params: [
        engineParams.find((p) => p.paramEn === 'Throttle lever angle Eng 1') || engineParams[0],
        engineParams.find((p) => p.paramEn === 'Fuel flow Eng 1') || engineParams[1],
      ].filter(Boolean),
    },
    {
      instrumentName: 'SD-燃油',
      params: [
        fuelParams.find((p) => p.paramEn === 'Fuel quantity center tank') || fuelParams[0],
      ].filter(Boolean),
    },
    {
      instrumentName: 'SD-引气',
      params: [
        bleedParams.find((p) => p.paramEn === 'APU bleed valve open') || bleedParams[0],
      ].filter(Boolean),
    },
  ].filter((i) => i.params.length > 0)
}
