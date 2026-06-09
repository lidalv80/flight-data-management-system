import { applyHydRules } from '../rules/hydRules.js'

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
 * @param {Parameters<typeof applyHydRules>[0]} input
 */
export function buildHydViewModel(input) {
  const rules = applyHydRules(input)
  return {
    ...rules,
    footer: mergeFooter(rules.footer),
  }
}

export function createDemoHydInput() {
  return {
    params: {
      A01658: { value: 3000, valid: true },
      A00429: { value: 3000, valid: true },
      A02808: { value: 3000, valid: true },
      A01656: { value: 1, valid: true },
      A02806: { value: 1, valid: true },
      A02802: { value: 0, valid: true },
      XH_BLUE_ELEC_ON: { value: 1, valid: true },
      A01659: { value: 48, valid: true },
      A00430: { value: 48, valid: true },
      A02809: { value: 48, valid: true },
      A02256: { value: 0, valid: true },
      A02258: { value: 1, valid: true },
      A02287: { value: 0, valid: true },
    },
    footer: {
      tatText: '7',
      satText: '7',
      utcText: '02 H 03',
      gw: { mode: 'invalid' },
    },
  }
}

export function createDemoHydViewModel() {
  return buildHydViewModel(createDemoHydInput())
}
