import { describe, it, expect } from 'vitest'
import { applyHydRules, rulePtuActive } from '../rules/hydRules.js'
import { createDemoHydInput } from '../presenter/hydPresenter.js'

describe('hydRules', () => {
  it('演示输入三本压力为绿字', () => {
    const r = applyHydRules(createDemoHydInput())
    expect(r.psi.green.className).toMatch(/green/)
    expect(r.psi.blue.text).toBeTruthy()
  })

  it('PTU：活门接通且按钮未关断', () => {
    expect(rulePtuActive({ valid: true, value: 0 }, { valid: true, value: 1 })).toBe(true)
    expect(rulePtuActive({ valid: true, value: 0 }, { valid: true, value: 0 })).toBe(false)
  })
})
