import {
  SIDE1_CX,
  SIDE2_CX,
  CENTER_X,
  PRECOOL_UPPER,
  PRECOOL_LOWER,
  PRECOOL_FRAME,
  IPH,
  getIphDuctGeometry,
  RAM,
  GND,
  ENGINE_NUM,
  ANTI_ICE,
  DUCT,
  MID_READOUT,
  TOP_TRIANGLE_X,
  getPrecoolDialLabels,
  precoolPipeAnchors,
  BLEED_PIPE_SW,
  BLEED_FRAME_SW,
} from './bleedLayout.js'

function hemiArcPath(cx, cyC, r) {
  const xl = cx - r
  const xr = cx + r
  return `M ${xl} ${cyC} A ${r} ${r} 0 0 1 ${xr} ${cyC}`
}

function precoolFrameRect(cx) {
  const f = PRECOOL_FRAME
  return { x: cx - f.offsetX, y: f.y, w: f.w, h: f.h }
}

function iphDuctPath(cx, mirror, yIphTop) {
  const { xIp, xHp, yJunc, yBottom } = getIphDuctGeometry(cx, mirror)
  return [
    `M ${cx} ${yIphTop} L ${xIp} ${yIphTop} L ${xIp} ${yJunc} L ${xIp} ${yBottom}`,
    `M ${xIp} ${yJunc} L ${xHp} ${yJunc} L ${xHp} ${yBottom}`,
  ].join(' ')
}

function DialStaticLabels({ cx }) {
  const p = getPrecoolDialLabels(cx)
  return (
    <g>
      <text className="sd-label-w bleed-dial-label" x={p.c.x} y={p.c.y} fontSize={9}>
        C
      </text>
      <text className="sd-label-w bleed-dial-label" x={p.h.x} y={p.h.y} fontSize={9}>
        H
      </text>
      <text className="sd-label-w bleed-dial-label" x={p.lo.x} y={p.lo.y} fontSize={8}>
        LO
      </text>
      <text className="sd-label-w bleed-dial-label" x={p.hi.x} y={p.hi.y} fontSize={8}>
        HI
      </text>
    </g>
  )
}

/**
 * 静态原理图：细绿线、竖长预冷框、顶部 RAM、中左 GND、中单色读数箍、底部 IP/HP L 形管。
 */
export default function BleedSchematicStatic() {
  const yT = DUCT.topY
  const triR = DUCT.triangleRise
  const yCross = DUCT.crossY
  const yTrunk = DUCT.trunkEndY
  const yIphTop = DUCT.iphBoxTopY
  const xL = SIDE1_CX
  const xR = SIDE2_CX
  const xC = CENTER_X
  const sw = BLEED_PIPE_SW
  const fSw = BLEED_FRAME_SW

  const prvHalf = 9
  const yPRV = DUCT.prvY
  const yBelowPRV = yPRV + prvHalf

  const aL = precoolPipeAnchors(xL)
  const aR = precoolPipeAnchors(xR)

  const fL = precoolFrameRect(xL)
  const fR = precoolFrameRect(xR)

  const midBoxY = MID_READOUT.y
  const midBoxH = MID_READOUT.h
  const midHalfW = MID_READOUT.halfW
  const midLineExt = MID_READOUT.lineTopExt

  const u = PRECOOL_UPPER
  const lo = PRECOOL_LOWER

  const gIphL = getIphDuctGeometry(xL, false)
  const gIphR = getIphDuctGeometry(xR, true)
  const iphLabelY = IPH.boxTopY + IPH.boxH + Math.round(midBoxH * 0.32)

  const columnD = (cx, a) =>
    [
      `M ${cx} ${yT} L ${cx} ${a.topArcApexY}`,
      `M ${cx} ${a.upperFlatY} L ${cx} ${a.lowerApexY}`,
      `M ${cx} ${a.lowerFlatY} L ${cx} ${yPRV - prvHalf}`,
      `M ${cx} ${yBelowPRV} L ${cx} ${yCross}`,
      `M ${cx} ${yCross} L ${cx} ${yTrunk}`,
      `M ${cx} ${yTrunk} L ${cx} ${yIphTop}`,
    ].join(' ')

  return (
    <g className="bleed-schematic--static" aria-hidden>
      <path className="sd-line-green" strokeWidth={sw} fill="none" d={`M 32 ${yT} L 488 ${yT}`} />

      {TOP_TRIANGLE_X.map((x) => (
        <polygon key={x} className="sd-line-green" fill="#00ff00" points={`${x},${yT - triR} ${x - 6},${yT} ${x + 6},${yT}`} />
      ))}

      <rect x={fL.x} y={fL.y} width={fL.w} height={fL.h} className="bleed-gauge-frame" strokeWidth={fSw} fill="#000000" rx={1} />
      <rect x={fR.x} y={fR.y} width={fR.w} height={fR.h} className="bleed-gauge-frame" strokeWidth={fSw} fill="#000000" rx={1} />

      <path className="sd-line-green" strokeWidth={sw} fill="none" d={`M ${xL} ${yCross} L ${xR} ${yCross}`} />

      <rect
        x={GND.box.x}
        y={GND.box.y}
        width={GND.box.w}
        height={GND.box.h}
        className="bleed-gnd-frame"
        strokeWidth={fSw}
        fill="#000000"
        rx={1}
      />
      <path
        className="sd-line-green"
        strokeWidth={sw}
        fill="none"
        d={`M ${GND.inletX} ${GND.pipeY} L ${GND.valveCx - 9} ${GND.pipeY} M ${GND.valveCx + 9} ${GND.pipeY} L ${GND.branchEndX} ${GND.pipeY}`}
      />

      <path className="sd-line-green" strokeWidth={sw} fill="none" d={columnD(xL, aL)} />
      <path className="sd-line-green" strokeWidth={sw} fill="none" d={columnD(xR, aR)} />

      <path className="sd-arc" d={hemiArcPath(xL, u.cyC, u.r)} strokeWidth={0.95} fill="none" />
      <path className="sd-arc" d={hemiArcPath(xL, lo.cyC, lo.r)} strokeWidth={0.95} fill="none" />
      <path className="sd-arc" d={hemiArcPath(xR, u.cyC, u.r)} strokeWidth={0.95} fill="none" />
      <path className="sd-arc" d={hemiArcPath(xR, lo.cyC, lo.r)} strokeWidth={0.95} fill="none" />

      <rect x={RAM.box.x} y={RAM.box.y} width={RAM.box.w} height={RAM.box.h} className="bleed-ram-frame" strokeWidth={fSw} fill="#000000" rx={1} />
      <text className="sd-label-w bleed-ram-air-label" x={xC} y={RAM.labelY} textAnchor="middle" fontSize={9}>
        RAM AIR
      </text>
      <path className="sd-line-green" strokeWidth={sw} fill="none" d={`M ${xC} ${yT} L ${xC} ${RAM.valveCy}`} />

      <DialStaticLabels cx={xL} />
      <DialStaticLabels cx={xR} />

      <path className="sd-line-green" strokeWidth={sw} fill="none" d={iphDuctPath(xL, false, yIphTop)} />
      <path className="sd-line-green" strokeWidth={sw} fill="none" d={iphDuctPath(xR, true, yIphTop)} />

      <line className="sd-line-green" strokeWidth={sw} x1={xL} y1={midBoxY - midLineExt} x2={xL} y2={midBoxY + midBoxH} />
      <line className="sd-line-green" strokeWidth={sw} x1={xR} y1={midBoxY - midLineExt} x2={xR} y2={midBoxY + midBoxH} />
      <rect
        x={xL - midHalfW}
        y={midBoxY}
        width={midHalfW * 2}
        height={midBoxH}
        className="bleed-mid-readout-box"
        fill="none"
        strokeWidth={0.9}
        rx={1}
      />
      <rect
        x={xR - midHalfW}
        y={midBoxY}
        width={midHalfW * 2}
        height={midBoxH}
        className="bleed-mid-readout-box"
        fill="none"
        strokeWidth={0.9}
        rx={1}
      />

      <text className="sd-label-w" x={ANTI_ICE.left.x} y={ANTI_ICE.left.yy} fontSize={9} fontWeight="600">
        ANTI ICE
      </text>
      <text className="sd-label-w" x={ANTI_ICE.right.x} y={ANTI_ICE.right.yy} textAnchor="end" fontSize={9} fontWeight="600">
        ANTI ICE
      </text>

      <text className="sd-label-w" x={ENGINE_NUM.side1.x} y={ENGINE_NUM.side1.y} textAnchor="middle" fontSize={21} fontWeight="700">
        1
      </text>
      <text className="sd-label-w" x={ENGINE_NUM.side2.x} y={ENGINE_NUM.side2.y} textAnchor="middle" fontSize={21} fontWeight="700">
        2
      </text>

      <text className="sd-label-w" x={gIphL.xIp} y={iphLabelY} textAnchor="middle" fontSize={9}>
        IP
      </text>
      <text className="sd-label-w" x={gIphL.xHp} y={iphLabelY} textAnchor="middle" fontSize={9}>
        HP
      </text>
      <text className="sd-label-w" x={gIphR.xHp} y={iphLabelY} textAnchor="middle" fontSize={9}>
        HP
      </text>
      <text className="sd-label-w" x={gIphR.xIp} y={iphLabelY} textAnchor="middle" fontSize={9}>
        IP
      </text>

      <text className="sd-label-w" x={GND.labelX} y={GND.labelY} textAnchor="middle" fontSize={9}>
        GND
      </text>
    </g>
  )
}
