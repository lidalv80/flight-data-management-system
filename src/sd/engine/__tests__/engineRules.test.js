import { describe, it, expect } from 'vitest'
import {
  applyEngineRules,
  ruleFuelUsedSide,
  ruleOilQt,
  ruleVibN1,
  ruleVibN2,
} from '../rules/engineRules.js'

describe('engineRules', () => {
  it('fuel: 琥珀短划线 when timer', () => {
    const r = ruleFuelUsedSide(
      { value: 110, valid: true },
      { value: 1, valid: true },
      true,
    )
    expect(r.mode).toBe('dash')
    expect(r.color).toBe('amber')
  })

  it('fuel: green number 10kg step from lbs', () => {
    const r = ruleFuelUsedSide(
      { value: 110, valid: true },
      { value: 1, valid: true },
      false,
    )
    expect(r.mode).toBe('number')
    expect(r.text).toBe('50')
  })

  it('oil QT blinks in (0, 1.35)', () => {
    const a = ruleOilQt({ value: 1.0, valid: true })
    expect(a.blink).toBe(true)
    const b = ruleOilQt({ value: 2.0, valid: true })
    expect(b.blink).toBe(false)
  })

  it('VIB N1 blinks when > 6', () => {
    expect(ruleVibN1({ value: 6, valid: true }).blink).toBe(false)
    expect(ruleVibN1({ value: 6.1, valid: true }).blink).toBe(true)
  })

  it('VIB N2 blinks when > 4.3', () => {
    expect(ruleVibN2({ value: 4.3, valid: true }).blink).toBe(false)
    expect(ruleVibN2({ value: 4.4, valid: true }).blink).toBe(true)
  })

  it('applyEngineRules integrates params', () => {
    const out = applyEngineRules({
      params: {
        A01557: { value: 110, valid: true },
        A01558: { value: 110, valid: true },
        S00004: { value: 0, valid: true },
        S00005: { value: 0, valid: true },
        A02108: { value: 13.5, valid: true },
        A02110: { value: 12.5, valid: true },
        A02104: { value: 23, valid: true },
        A02106: { value: 23, valid: true },
        A02112: { value: 56, valid: true },
        A02114: { value: 56, valid: true },
        A02006: { value: 0.5, valid: true },
        A02007: { value: 0.6, valid: true },
        A02016: { value: 0.9, valid: true },
        A02017: { value: 1.0, valid: true },
      },
      timers: {},
    })
    expect(out.fuelUsed.left.mode).toBe('number')
    expect(out.oilQt.left.text).toBe('13.5')
  })
})
