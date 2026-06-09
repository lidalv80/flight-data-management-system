import { applyCondRules } from '../rules/condRules.js'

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
 * @param {Parameters<typeof applyCondRules>[0]} input
 */
export function buildCondViewModel(input) {
  const rules = applyCondRules(input)
  return {
    ...rules,
    footer: mergeFooter(rules.footer),
  }
}

export function createDemoCondInput() {
  return {
    params: {
      A00150: { value: 22, valid: true },
      A00151: { value: 23, valid: true },
      A00149: { value: 23, valid: true },
      XC_TARGET_CKPT: { value: 20, valid: true },
      XC_TARGET_FWD: { value: 19, valid: true },
      XC_TARGET_AFT: { value: 19, valid: true },
      A02630: { value: 35, valid: true },
      A02631: { value: 40, valid: true },
      A02629: { value: 38, valid: true },
      XCOND_TRIM_CKPT_PCT: { value: 45, valid: true },
      XCOND_TRIM_FWD_PCT: { value: 50, valid: true },
      XCOND_TRIM_AFT_PCT: { value: 48, valid: true },
      A02194: { value: 1, valid: true },
      XC_CARGO_FWD_TEMP: { value: 18, valid: true },
      XC_CARGO_FWD_TGT: { value: 19, valid: true },
      XC_CARGO_AFT_TEMP: { value: 18, valid: true },
      XC_CARGO_AFT_TGT: { value: 19, valid: true },
      XC_CARGO_FWD_VALVE_OPEN: { value: 1, valid: true },
      XC_CARGO_FWD_LOWER_VALVE_OPEN: { value: 1, valid: true },
      XC_CARGO_AFT_VALVE_OPEN: { value: 1, valid: true },
      XC_CARGO_AFT_LOWER_VALVE_OPEN: { value: 1, valid: true },
    },
    footer: {
      tatText: '7',
      satText: '7',
      utcText: '02 H 04',
      gw: { mode: 'invalid' },
    },
  }
}

export function createDemoCondViewModel() {
  return buildCondViewModel(createDemoCondInput())
}
