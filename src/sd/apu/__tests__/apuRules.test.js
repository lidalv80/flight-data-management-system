import { describe, it, expect } from 'vitest'
import { applyApuRules, ruleApuBleedPsi } from '../rules/apuRules.js'

describe('apuRules', () => {
  it('EGT/N 有效时为绿字', () => {
    const r = applyApuRules({
      params: {
        A00307: { value: 100, valid: true },
        A00263: { value: 550, valid: true },
        A00243: { value: 2.5, valid: true },
        XAPU_BLEED_OPEN: { value: 1, valid: true },
        A00256: { value: 0, valid: true },
      },
    })
    expect(r.n.mode).toBe('ok')
    expect(r.egt.mode).toBe('ok')
  })

  it('引气(bar)换算 PSI', () => {
    const r = ruleApuBleedPsi({ value: 2, valid: true })
    expect(r.mode).toBe('ok')
    expect(Number(r.psiText)).toBeGreaterThan(27)
  })
})
