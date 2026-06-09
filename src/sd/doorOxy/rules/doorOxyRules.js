/**
 * DOOR/OXY SD：氧气 A00591（PSI）、A00590 低压力、A02133 氧气按钮关断；
 * 舱门类 DIS 约定见 doorOxyRegistry.json notes（Yes/CLOSED@0 或货舱锁定@1）。
 */

/** @typedef {import('../../engine/types.js').ParamSample} ParamSample */

function pget(params, id) {
  const s = params[id]
  if (!s) return { value: null, valid: false }
  return { value: s.value ?? null, valid: s.valid !== false }
}

/** state0=Yes 类：工程值 0 为真（关闭/预位等） */
export function ruleDisYesAt0(param) {
  if (!param.valid || param.value == null) return false
  return Number(param.value) === 0
}

/** 货舱锁定轴 state0=No state1=Yes：1=锁定（门系好） */
export function ruleCargoLocked(param) {
  if (!param.valid || param.value == null) return false
  return Number(param.value) === 1
}

/** 应急门 state0=CLOSED：0=关闭 */
export function ruleEmergDoorClosed(param) {
  if (!param.valid || param.value == null) return false
  return Number(param.value) === 0
}

export function ruleOxygenPbOff(param) {
  return ruleDisYesAt0(param)
}

export function ruleOxygenLowPressure(param) {
  return ruleDisYesAt0(param)
}

export function ruleCkptOxyPsi(psiParam, oxyPbOff, lowPress) {
  if (oxyPbOff) return { text: '--', className: 'sd-val-amber' }
  if (!psiParam.valid || psiParam.value == null) return { text: 'XX', className: 'sd-val-amber' }
  const n = Math.round(Number(psiParam.value))
  if (lowPress) return { text: String(n), className: 'sd-val-amber' }
  return { text: String(n), className: 'sd-val-green' }
}

/**
 * @param {object} input
 * @param {Record<string, ParamSample>} [input.params]
 */
export function applyDoorOxyRules(input) {
  const p = input.params || {}
  const oxyOff = ruleOxygenPbOff(pget(p, 'A02133'))
  const low = ruleOxygenLowPressure(pget(p, 'A00590'))

  const ckptH = pget(p, 'XDOOR_CKPT_HATCH_CLOSED')
  const ckptHatchClosed = ckptH.valid ? ruleDisYesAt0(ckptH) : true

  return {
    ckptOxy: ruleCkptOxyPsi(pget(p, 'A00591'), oxyOff, low),
    doors: {
      ckptHatch: { closed: ckptHatchClosed, showSlide: false },
      lhFwdCabin: {
        closed: ruleDisYesAt0(pget(p, 'A01849')),
        showSlide:
          ruleDisYesAt0(pget(p, 'A01850')) || ruleDisYesAt0(pget(p, 'A01852')),
      },
      rhFwdCabin: {
        closed: ruleDisYesAt0(pget(p, 'A02329')),
        showSlide:
          ruleDisYesAt0(pget(p, 'A02330')) || ruleDisYesAt0(pget(p, 'A02332')),
      },
      lhAftCabin: {
        closed: ruleDisYesAt0(pget(p, 'A01824')),
        showSlide:
          ruleDisYesAt0(pget(p, 'A01825')) || ruleDisYesAt0(pget(p, 'A01827')),
      },
      rhAftCabin: {
        closed: ruleDisYesAt0(pget(p, 'A02304')),
        showSlide:
          ruleDisYesAt0(pget(p, 'A02305')) || ruleDisYesAt0(pget(p, 'A02307')),
      },
      fwdCargo: { closed: ruleCargoLocked(pget(p, 'A01521')), showSlide: false },
      aftCargo: { closed: ruleCargoLocked(pget(p, 'A00093')), showSlide: false },
      bulkCargo: { closed: ruleDisYesAt0(pget(p, 'A00460')), showSlide: false },
      fwdAvionics: { closed: ruleDisYesAt0(pget(p, 'A01572')), showSlide: false },
      lhAvionics: { closed: ruleDisYesAt0(pget(p, 'A01833')), showSlide: false },
      rhAvionics: { closed: ruleDisYesAt0(pget(p, 'A02313')), showSlide: false },
      aftAvionics: { closed: ruleDisYesAt0(pget(p, 'A00092')), showSlide: false },
      rhFwdEmerg: { closed: ruleEmergDoorClosed(pget(p, 'A02331')), showSlide: false },
      rhAftEmerg: { closed: ruleEmergDoorClosed(pget(p, 'A02306')), showSlide: false },
    },
    footer: input.footer,
  }
}
