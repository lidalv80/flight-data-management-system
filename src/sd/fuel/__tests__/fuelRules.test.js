import { describe, it, expect } from 'vitest'
import { applyFuelRules, ruleFuelFlowKkgMin, ruleFobKg } from '../rules/fuelRules.js'
import { createDemoFuelInput } from '../presenter/fuelPresenter.js'

describe('fuelRules', () => {
  it('演示输入下油箱与 F.USED 总为有数', () => {
    const r = applyFuelRules(createDemoFuelInput())
    expect(r.fUsed.left.mode).toBe('number')
    expect(r.fUsed.right.mode).toBe('number')
    expect(r.fUsed.total.mode).toBe('number')
    expect(r.tanks.wingL.mode).toBe('number')
    expect(r.fob.mode).toBe('number')
  })

  it('FQI 故障时令油箱与 FOB 为短划线', () => {
    const base = createDemoFuelInput()
    const r = applyFuelRules({
      ...base,
      params: {
        ...base.params,
        A01532: { value: 1, valid: true },
      },
    })
    expect(r.tanks.wingL.mode).toBe('dash')
    expect(r.fob.mode).toBe('dash')
  })

  it('F.FLOW kg/min 由 PPH 换算', () => {
    const p1 = { value: 600, valid: true }
    const p2 = { value: 600, valid: true }
    const r = ruleFuelFlowKkgMin(p1, p2)
    expect(r.mode).toBe('number')
    expect(Number(r.text)).toBeGreaterThan(8)
    expect(Number(r.text)).toBeLessThan(11)
  })

  it('FOB 由 LBS 换算 kg', () => {
    const r = ruleFobKg({ value: 22046, valid: true }, false)
    expect(r.mode).toBe('number')
    expect(Number(r.text)).toBeGreaterThan(9990)
    expect(Number(r.text)).toBeLessThan(10010)
  })
})
