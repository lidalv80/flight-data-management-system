/**
 * ELEC SD：汇流条接通类 DIS 见附件 state0/state1；示例 A00027 state0=Off state1=On → value===1 为接通。
 * 电瓶按钮关断 A00414：state0=Yes state1=No → value===0 为关断（显示 OFF）。
 * 发电机按钮关断 A01592：同上 → value===1 为运行/非关断。
 * XE_BUS_TIE_INVALID：扩展键，1 或 valid 时表示汇流条连接显示 XX（示意）。
 */

/** @typedef {import('../../engine/types.js').ParamSample} ParamSample */

function pget(params, id) {
  const s = params[id]
  if (!s) return { value: null, valid: false }
  return { value: s.value ?? null, valid: s.valid !== false }
}

export function ruleBnrText(param, format) {
  if (!param.valid || param.value == null) {
    return { text: 'XX', className: 'sd-val-amber' }
  }
  return { text: format(param.value), className: 'sd-val-green' }
}

/** Off=0 On=1 */
export function ruleBusAcOn(param) {
  return param.valid && param.value === 1
}

export function ruleBusDcOn(param) {
  return param.valid && param.value === 1
}

/** 电瓶关断：Yes=0 */
export function ruleBatPbOff(param) {
  return param.valid && param.value === 0
}

/** 发电机非关断：与 BAT 相反语义 → 运行取 value===1 */
export function ruleGenNotOff(param) {
  return param.valid && param.value === 1
}

/**
 * @param {object} input
 * @param {Record<string, ParamSample>} [input.params]
 */
export function applyElecRules(input) {
  const p = input.params || {}
  const tie = pget(p, 'XE_BUS_TIE_INVALID')
  const busTieXX = tie.valid && Number(tie.value) === 1

  const bat1Off = ruleBatPbOff(pget(p, 'A00414'))
  const bat2Off = ruleBatPbOff(pget(p, 'A00419'))

  const gen1On = ruleGenNotOff(pget(p, 'A01592'))
  const gen2On = ruleGenNotOff(pget(p, 'A01599'))

  const ac1 = ruleBusAcOn(pget(p, 'A00027'))
  const ac2 = ruleBusAcOn(pget(p, 'A00028'))
  const dc1 = ruleBusDcOn(pget(p, 'A00616'))
  const dc2 = ruleBusDcOn(pget(p, 'A00618'))
  const acEss = ruleBusAcOn(pget(p, 'A00030'))
  const dcEss = ruleBusDcOn(pget(p, 'A00621'))

  return {
    busTieXX,
    bat1: bat1Off
      ? { mode: 'off', sub: 'OFF', subClass: 'sd-label-w' }
      : { mode: 'volt', ...ruleBnrText(pget(p, 'A00415'), (v) => `${Math.round(Number(v))} V`) },
    bat2: bat2Off
      ? { mode: 'off', sub: 'OFF', subClass: 'sd-label-w' }
      : { mode: 'volt', ...ruleBnrText(pget(p, 'A00420'), (v) => `${Math.round(Number(v))} V`) },
    tr1: {
      v: ruleBnrText(pget(p, 'A02690'), (v) => String(Math.round(Number(v)))),
      a: ruleBnrText(pget(p, 'A02689'), (v) => String(Math.round(Number(v)))),
    },
    tr2: {
      v: ruleBnrText(pget(p, 'A02692'), (v) => String(Math.round(Number(v)))),
      a: ruleBnrText(pget(p, 'A02691'), (v) => String(Math.round(Number(v)))),
    },
    gen1: {
      load: ruleBnrText(pget(p, 'A01590'), (v) => String(Math.round(Number(v)))),
      v: ruleBnrText(pget(p, 'A01593'), (v) => String(Math.round(Number(v)))),
      hz: ruleBnrText(pget(p, 'A01587'), (v) => String(Math.round(Number(v)))),
    },
    gen2: {
      load: ruleBnrText(pget(p, 'A01597'), (v) => String(Math.round(Number(v)))),
      v: ruleBnrText(pget(p, 'A01600'), (v) => String(Math.round(Number(v)))),
      hz: ruleBnrText(pget(p, 'A01595'), (v) => String(Math.round(Number(v)))),
    },
    idg1Temp: ruleBnrText(pget(p, 'A01726'), (v) => String(Math.round(Number(v)))),
    idg2Temp: ruleBnrText(pget(p, 'A01727'), (v) => String(Math.round(Number(v)))),
    flow: {
      gen1ToAc1: gen1On && ac1,
      gen2ToAc2: gen2On && ac2,
      dc1ToTr1: dc1,
      dc2ToTr2: dc2,
      dc1ToDcEss: dc1 && dcEss,
      ac1toAcEss: ac1 && acEss,
    },
    buses: { ac1, ac2, acEss, dc1, dc2, dcEss },
    footer: input.footer,
  }
}
