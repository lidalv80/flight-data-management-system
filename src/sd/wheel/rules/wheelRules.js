/**
 * WHEEL SD：附件 SD-轮页面 DIS/BNR 约定见 wheelRegistry.json notes。
 */

function pget(params, id) {
  const s = params[id]
  if (!s) return { value: null, valid: false }
  return { value: s.value ?? null, valid: s.valid !== false }
}

/** state1 文本为真（如 Locked down、Down、Yes、Fault）→ 工程值 1 */
export function ruleDiscState1(p) {
  if (!p.valid || p.value == null) return false
  return Number(p.value) === 1
}

/** state0=Yes 正常、state1=No 异常（如 AUTOBRAKE NOT FAULT）→ 工程值 0 为正常 */
export function ruleDiscYesMeansZeroOk(p) {
  if (!p.valid || p.value == null) return false
  return Number(p.value) === 0
}

export function ruleAutobrakeChannelFault(p) {
  if (!p.valid) return true
  return Number(p.value) === 1
}

export function ruleAutobrakeOffChannel(p) {
  return ruleDiscState1(p)
}

/** Antiskid selector：state1=On → 1=接通 */
export function ruleAntiskidSelectorOn(p) {
  return ruleDiscState1(p)
}

/** 附件未给 state 的 1bit DIS：约定 1=故障/真 */
export function ruleDiscOneBitTrue(p) {
  if (!p.valid || p.value == null) return false
  return Number(p.value) === 1
}

export function ruleBrakeTemp(p, hotFrom = 300) {
  if (!p.valid || p.value == null) return { text: 'XX', className: 'sd-val-amber' }
  const n = Math.round(Number(p.value))
  const hot = n >= hotFrom
  return { text: String(n), className: hot ? 'sd-val-amber' : 'sd-val-green' }
}

/**
 * @param {object} input
 * @param {Record<string, { value?: number | null; valid?: boolean }>} [input.params]
 */
export function applyWheelRules(input) {
  const par = input.params || {}
  const noseLocked = ruleDiscState1(pget(par, 'A02060'))
  const lhLocked = ruleDiscState1(pget(par, 'A01857'))
  const rhLocked = ruleDiscState1(pget(par, 'A02337'))

  const noseWarn =
    ruleDiscState1(pget(par, 'A02068')) ||
    ruleDiscState1(pget(par, 'A02064')) ||
    ruleDiscState1(pget(par, 'A02058'))
  const lhWarn =
    ruleDiscState1(pget(par, 'A01865')) ||
    ruleDiscState1(pget(par, 'A01855'))
  const rhWarn =
    ruleDiscState1(pget(par, 'A02345')) ||
    ruleDiscState1(pget(par, 'A02341')) ||
    ruleDiscState1(pget(par, 'A02335'))

  const bscuMonFault =
    ruleDiscState1(pget(par, 'A00455')) || ruleDiscState1(pget(par, 'A00457'))
  const autobrakeFault =
    ruleAutobrakeChannelFault(pget(par, 'A00376')) ||
    ruleAutobrakeChannelFault(pget(par, 'A00377'))
  const autobrakeOff =
    ruleAutobrakeOffChannel(pget(par, 'A00378')) || ruleAutobrakeOffChannel(pget(par, 'A00379'))

  return {
    gear: {
      nose: { lockedDown: noseLocked, amber: !noseLocked || noseWarn },
      lh: { lockedDown: lhLocked, amber: !lhLocked || lhWarn },
      rh: { lockedDown: rhLocked, amber: !rhLocked || rhWarn },
    },
    doors: {
      lhMainFullOpen: ruleDiscState1(pget(par, 'A01853')),
      rhMainFullOpen: ruleDiscState1(pget(par, 'A02333')),
      noseLhFullOpen: ruleDiscState1(pget(par, 'A01879')),
      noseRhFullOpen: ruleDiscState1(pget(par, 'A02359')),
    },
    brakes: {
      t1: ruleBrakeTemp(pget(par, 'A00440')),
      t2: ruleBrakeTemp(pget(par, 'A00441')),
      t3: ruleBrakeTemp(pget(par, 'A00442')),
      t4: ruleBrakeTemp(pget(par, 'A00443')),
    },
    autobrake: {
      off: autobrakeOff,
      fault: autobrakeFault,
    },
    antiskid: {
      on: ruleAntiskidSelectorOn(pget(par, 'A00164')),
      fault: ruleDiscOneBitTrue(pget(par, 'A00162')),
    },
    bscuMonFault,
    nwsFault: ruleDiscState1(pget(par, 'A02079')),
    normalBrakeFault: ruleDiscOneBitTrue(pget(par, 'A02052')),
    gearSelector: {
      down: ruleDiscState1(pget(par, 'A01581')),
      up: ruleDiscState1(pget(par, 'A01583')),
    },
    footer: input.footer,
  }
}
