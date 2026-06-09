/**
 * ENGINE SD 版面（与 enginePresenter 指针几何共用，避免漂移）
 * 较旧版纵向收紧，贴近 engine.png / ECAM。
 */
export const ENGINE_VIEWBOX = { w: 480, h: 490 }

const _r = 42
const _cyQt = 138
const _cyPsi = 222

export const ENGINE_LAYOUT = {
  xL: 108,
  xR: 372,
  rQt: _r,
  rPsi: _r,
  cyQt: _cyQt,
  cyPsi: _cyPsi,
  yPivotQt: _cyQt + _r,
  yPivotPsi: _cyPsi + _r,
  lenNeedle: _r - 6,
  /** 分列竖线 x（左/右边界） */
  colLineX: { left: 132, right: 348 },
  colLineY1: 38,
  /** 延伸至振动行上方，不含页脚 */
  colLineY2: 372,
  footerRectY: 378,
  footerRectH: 92,
  footerDividerX: [162, 318],
}

/** 表盘内数字：靠近弧底（枢轴侧），已水平居中于 cx */
export const ENGINE_GAUGE_DIGITAL = {
  qtFontSize: 17,
  /** 相对弦 cyC 向下的偏移（越大越靠近枢轴） */
  qtDyFromChord: 30,
  psiFontSize: 17,
  psiDyFromChord: 30,
}

/** 中间区标签与下方读数行 y（与压缩后的表盘匹配） */
export const ENGINE_ROWS = {
  fUsedNumY: 56,
  fUsedTickY: 52,
  fUsedCenterY: 52,
  fUsedKgY: 64,
  oilTitleY: 90,
  qtUnitY: 102,
  psiUnitY: 194,
  oilTempNumY: 298,
  oilTempTickY: 290,
  oilTempUnitY: 298,
  vib1NumY: 332,
  vib1TickY: 324,
  vib1LabY: 328,
  vib2NumY: 362,
  vib2TickY: 354,
  vib2LabY: 358,
  tatY: 400,
  satY: 420,
  utcY: 426,
  gwY: 422,
}
