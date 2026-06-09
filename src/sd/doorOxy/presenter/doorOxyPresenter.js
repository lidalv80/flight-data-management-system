import { applyDoorOxyRules } from '../rules/doorOxyRules.js'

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
 * @param {Parameters<typeof applyDoorOxyRules>[0]} input
 */
export function buildDoorOxyViewModel(input) {
  const rules = applyDoorOxyRules(input)
  return {
    ckptOxy: rules.ckptOxy,
    doors: rules.doors,
    footer: mergeFooter(rules.footer),
  }
}

export function createDemoDoorOxyInput() {
  return {
    params: {
      A00591: { value: 1320, valid: true },
      A00590: { value: 1, valid: true },
      A02133: { value: 1, valid: true },
      XDOOR_CKPT_HATCH_CLOSED: { value: 0, valid: true },
      A01849: { value: 0, valid: true },
      A01850: { value: 1, valid: true },
      A01852: { value: 1, valid: true },
      A02329: { value: 0, valid: true },
      A02330: { value: 1, valid: true },
      A02332: { value: 1, valid: true },
      A01824: { value: 0, valid: true },
      A01825: { value: 1, valid: true },
      A01827: { value: 1, valid: true },
      A02304: { value: 0, valid: true },
      A02305: { value: 0, valid: true },
      A02307: { value: 1, valid: true },
      A01521: { value: 1, valid: true },
      A00093: { value: 1, valid: true },
      A00460: { value: 0, valid: true },
      A01572: { value: 0, valid: true },
      A01833: { value: 0, valid: true },
      A02313: { value: 0, valid: true },
      A00092: { value: 0, valid: true },
      A02331: { value: 0, valid: true },
      A02306: { value: 0, valid: true },
    },
    footer: {
      tatText: '7',
      satText: '7',
      utcText: '02 H 02',
      gw: { mode: 'value', text: '61200' },
    },
  }
}

export function createDemoDoorOxyViewModel() {
  return buildDoorOxyViewModel(createDemoDoorOxyInput())
}
