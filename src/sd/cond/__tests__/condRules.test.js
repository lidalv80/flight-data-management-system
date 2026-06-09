import { describe, it, expect } from 'vitest'
import { applyCondRules, ruleHotAirAvailable, ruleTavBias } from '../rules/condRules.js'
import { createDemoCondInput } from '../presenter/condPresenter.js'

describe('condRules', () => {
  it('演示输入三区有温', () => {
    const r = applyCondRules(createDemoCondInput())
    expect(r.zones.ckpt.actual.text).toMatch(/\d+/)
    expect(r.zones.fwd.actual.className).toMatch(/green/)
    expect(r.hotAir.available).toBe(true)
  })

  it('热空气：A02194 为 0 时不可用', () => {
    const base = createDemoCondInput()
    expect(ruleHotAirAvailable({ valid: true, value: 0 })).toBe(false)
    const r = applyCondRules({
      ...base,
      params: { ...base.params, A02194: { value: 0, valid: true } },
    })
    expect(r.hotAir.available).toBe(false)
  })

  it('TAV 偏低返回 C', () => {
    expect(ruleTavBias({ valid: true, value: 30 })).toBe('C')
    expect(ruleTavBias({ valid: true, value: 70 })).toBe('H')
  })
})
