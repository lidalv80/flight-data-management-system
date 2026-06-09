import { applyCabPressRules } from '../rules/cabPressRules.js'

function mergeFooter(footer) {
  return (
    footer || {
      tatText: '7',
      satText: '7',
      utcText: '02 H 02',
      gw: { mode: 'invalid' },
    }
  )
}

/**
 * @param {Parameters<typeof applyCabPressRules>[0]} input
 */
export function buildCabPressViewModel(input) {
  const rules = applyCabPressRules(input)
  return {
    ...rules,
    footer: mergeFooter(rules.footer),
  }
}

export function createDemoCabPressInput() {
  return {
    params: {
      XCAB_ALT_FT: { value: 6200, valid: true },
      XCAB_DP_PSI: { value: 7.8, valid: true },
      XCAB_VS_FPM: { value: -80, valid: true },
      XCAB_LDG_AUTO: { value: 1, valid: true },
      XCAB_LDG_FT: { value: 72, valid: true },
      XCAB_OFV_PCT: { value: 46, valid: true },
    },
    footer: {
      tatText: '7',
      satText: '7',
      utcText: '02 H 04',
      gw: { mode: 'invalid' },
    },
  }
}

export function createDemoCabPressViewModel() {
  return buildCabPressViewModel(createDemoCabPressInput())
}
