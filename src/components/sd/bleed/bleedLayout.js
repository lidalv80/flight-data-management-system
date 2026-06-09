/**
 * BLEED 原理图 — 相对比例布局（viewBox 520×373，随页脚位置联动）
 *
 * 基准：
 * - CONTENT_H = 页脚上沿 − 标题区下沿（主示意图可用高度）
 * - 各模块占用 CONTENT_H 的比例近似典型 ECAM BLEED 版式（无 PNG 时每像素仍可整体缩放）
 *
 * 比例约定（约）：
 * - 预冷双表外框高度 ≈ 0.16 × CONTENT_H
 * - 框内：上/下半径相等 r；两弦之间净距 ≈ 0.55r；顶/底内边距 ≈ 0.4r
 * - 预冷框底 → PRV 中心 ≈ 0.035 × CONTENT_H
 * - PRV → 交输横梁 ≈ 0.038 × CONTENT_H
 * - 交输 → 垂下至主干底 ≈ 0.28 × CONTENT_H
 * - 中部 PSI/°C 框高 ≈ 0.10 × CONTENT_H，宽度 ≈ 0.51 × 单侧预冷框宽
 * - IP/HP 框顶距主干底 ≈ 0.026 × CONTENT_H
 * - RAM AIR 在顶部两预冷柱之间；GND 在中左交输附近（矩形+水平支管）
 */

// 缩短 viewBox 高度：去掉示意图与页脚之间的大段留白，并裁掉 viewBox 底部多余黑边
export const BLEED_VIEWBOX = { w: 520, h: 373 }

/** 标题线、BLEED 字占用下沿约在此 y 以下开始示意图 */
export const BLEED_CONTENT_TOP = 44

/** 与 BleedSDDisplay 页脚 rect 上沿一致（示意图区下沿） */
export const BLEED_FOOTER_TOP = 273

/** 页脚网格高度 */
export const BLEED_FOOTER_H = 92

const CONTENT_H = BLEED_FOOTER_TOP - BLEED_CONTENT_TOP

/** 水平：左右预冷柱中心距对称 */
export const SIDE1_CX = 130
export const SIDE2_CX = 390
export const CENTER_X = 260

// ---------- 预冷双表（由比例推出） ----------
const P_FRAME_H = 0.158
const P_TOP_INSET = 0.011
const P_PAD_FR = 0.38
const P_GAP_CHORD = 0.55
const P_PRV_AFTER_FRAME = 0.034
const P_CROSS_AFTER_PRV = 0.038
const P_TRUNK_AFTER_CROSS = 0.275
const P_MID_H = 0.096
const P_IPH_AFTER_TRUNK = 0.026
const P_IPH_H = 0.07

const _frameH = Math.max(64, Math.round(CONTENT_H * P_FRAME_H))
const _frameY = BLEED_CONTENT_TOP + Math.round(CONTENT_H * P_TOP_INSET)
const _padY = Math.round(_frameH * P_PAD_FR * 0.35)
const _r = Math.round((_frameH - 2 * _padY) / (2 + P_GAP_CHORD))
const _gap = Math.round(P_GAP_CHORD * _r)

const _cyU = _frameY + _padY + _r
const _cyL = _cyU + _gap + _r

export const PRECOOL_UPPER = { cyC: _cyU, r: _r }
export const PRECOOL_LOWER = { cyC: _cyL, r: _r }

const _frameBottom = _frameY + _frameH
const _frameW = Math.max(80, Math.round(_r * 2.25))
const _offsetX = _frameW / 2

export const PRECOOL_FRAME = {
  y: _frameY,
  h: _frameH,
  w: _frameW,
  offsetX: _offsetX,
}

const _prvY = Math.round(_frameBottom + CONTENT_H * P_PRV_AFTER_FRAME)
const _crossY = Math.round(_prvY + CONTENT_H * P_CROSS_AFTER_PRV)
const _trunkEndY = Math.round(_crossY + CONTENT_H * P_TRUNK_AFTER_CROSS)

const _midH = Math.max(40, Math.round(CONTENT_H * P_MID_H))
const _midY = Math.round((_frameBottom + _trunkEndY) / 2 - _midH / 2)

const _iphTop = Math.round(_trunkEndY + CONTENT_H * P_IPH_AFTER_TRUNK)
const _iphH = Math.max(30, Math.round(CONTENT_H * P_IPH_H))

/** IP/HP 区：±x 偏移（参考 ECAM：外侧 IP 与内侧 HP 两竖管拉开间距，避免像框内并排活门） */
const _iphIpLeg = Math.round(_r * 1.4)
const _iphHpLeg = Math.round(_r * 1.28)

const _iphPipeBottom = _iphTop + _iphH - 4
/** 三通高度：竖直活门画在主竖管（至三通前）的中段；水平活门在 yJunc 横管上 */
const _iphJuncY = _iphTop + Math.round((_iphPipeBottom - _iphTop) * 0.42)

/** RAM AIR：顶部中央、两预冷框之间（非底部） */
const _ramBoxW = Math.round(_frameW * 0.58)
const _ramBoxH = Math.max(24, Math.round(_frameH * 0.22))
const _ramBoxY = _frameY + Math.round(_frameH * 0.12)

/** GND：中左、交输横梁附近，带水平活门与指向中线的支管 */
const _gndBoxW = Math.round(_frameW * 0.75)
const _gndBoxH = Math.max(30, Math.round(CONTENT_H * 0.052))
const _gndBoxX = Math.round(SIDE1_CX + _r * 0.35)
const _gndBoxY = Math.round(_crossY - _gndBoxH * 0.52)
const _gndPipeY = Math.round(_gndBoxY + _gndBoxH * 0.48)
const _gndValveCx = Math.round(_gndBoxX + _gndBoxW * 0.68)
const _gndBranchEndX = Math.round(CENTER_X - 32)

export function getPrecoolDialLabels(cx) {
  const u = PRECOOL_UPPER
  const l = PRECOOL_LOWER
  const mk = 1.12
  return {
    c: { x: cx - u.r * mk - 4, y: u.cyC - 0.5 },
    h: { x: cx + u.r * mk - 10, y: u.cyC - 0.5 },
    lo: { x: cx - l.r * mk - 2, y: l.cyC - 0.5 },
    hi: { x: cx + l.r * mk - 14, y: l.cyC - 0.5 },
  }
}

export function getPrecoolTempLines(cx) {
  const u = PRECOOL_UPPER
  const l = PRECOOL_LOWER
  const o = Math.round(u.r * 0.42)
  return {
    coldY: u.cyC - o,
    hotY: l.cyC - o,
  }
}

export function precoolPipeAnchors(cx) {
  const u = PRECOOL_UPPER
  const l = PRECOOL_LOWER
  return {
    topArcApexY: u.cyC - u.r,
    upperFlatY: u.cyC,
    lowerApexY: l.cyC - l.r,
    lowerFlatY: l.cyC,
  }
}

export const MID_READOUT = {
  y: _midY,
  h: _midH,
  lineTopExt: Math.max(4, Math.round(_midH * 0.1)),
  halfW: Math.min(24, Math.round(_frameW * 0.26)),
}

export function getMidReadoutTextY() {
  return {
    psi: MID_READOUT.y + Math.round(MID_READOUT.h * 0.38),
    temp: MID_READOUT.y + Math.round(MID_READOUT.h * 0.72),
  }
}

export const IPH = {
  boxHalfW: Math.round(_frameW * 0.47),
  boxH: _iphH,
  boxTopY: _iphTop,
}

/**
 * BLEED 底部 IP/HP 示意：每侧为 L 形（ECAM）——外口 IP 竖管、朝中线水平支管、再下至 HP。
 * @param {number} cx 该侧预冷柱中心 x（SIDE1_CX / SIDE2_CX）
 * @param {boolean} mirror 右发为 true：IP 在外侧（+x），HP 朝中线（−x）
 */
export function getIphDuctGeometry(cx, mirror) {
  const xIp = mirror ? cx + _iphIpLeg : cx - _iphIpLeg
  const xHp = mirror ? cx - _iphHpLeg : cx + _iphHpLeg
  const yPipeTop = _iphTop
  const yJunc = _iphJuncY
  const yBottom = _iphPipeBottom
  /** 竖直活门在主竖管中段（PSI/°C 区下沿至 IP/HP 三通之间），非三通以下短竖段 */
  const cyVertTrunk = Math.round((yPipeTop + yJunc) / 2)
  const cxHorz = Math.round((xIp + xHp) / 2)
  return {
    xIp,
    xHp,
    yPipeTop,
    yJunc,
    yBottom,
    valveIpLeg: { cx: xIp, cy: cyVertTrunk },
    valveHorz: { cx: cxHorz, cy: yJunc },
  }
}

export const RAM = {
  box: {
    x: CENTER_X - Math.round(_ramBoxW / 2),
    y: _ramBoxY,
    w: _ramBoxW,
    h: _ramBoxH,
  },
  valveCx: CENTER_X,
  valveCy: Math.round(_ramBoxY + _ramBoxH * 0.52),
  labelY: _ramBoxY + _ramBoxH + Math.round(CONTENT_H * 0.022),
}

export const GND = {
  box: { x: _gndBoxX, y: _gndBoxY, w: _gndBoxW, h: _gndBoxH },
  pipeY: _gndPipeY,
  valveCx: _gndValveCx,
  valveCy: _gndPipeY,
  branchEndX: _gndBranchEndX,
  inletX: Math.round(_gndBoxX + 6),
  triTip: { x: Math.round(_gndBoxX + _gndBoxW * 0.2), y: Math.round(_gndBoxY + 10) },
  triBaseY: Math.round(_gndBoxY + 22),
  labelX: Math.round(_gndBoxX + _gndBoxW * 0.42),
  labelY: Math.round(_gndBoxY + _gndBoxH - 6),
}

// 发动机号位置：减小与页脚之间的留白（避免 BLEED 页出现大块纯黑区域）
const _engY = _iphTop + _iphH + Math.round(CONTENT_H * 0.012)
export const ENGINE_NUM = {
  side1: { x: SIDE1_CX - Math.round(_frameW * 0.72), y: _engY },
  side2: { x: SIDE2_CX + Math.round(_frameW * 0.72), y: _engY },
}

export const ANTI_ICE = {
  left: { x: 8, yy: _midY - Math.round(CONTENT_H * 0.02) },
  right: { x: 512, yy: _midY - Math.round(CONTENT_H * 0.02) },
}

export const DUCT = {
  topY: 42,
  triangleRise: Math.max(6, Math.round(CONTENT_H * 0.014)),
  prvY: _prvY,
  crossY: _crossY,
  trunkEndY: _trunkEndY,
  get iphBoxTopY() {
    return IPH.boxTopY
  },
}

export const TOP_TRIANGLE_X = [SIDE1_CX, CENTER_X, SIDE2_CX]

export const BLEED_PIPE_SW = 0.88
export const BLEED_FRAME_SW = 1.02
