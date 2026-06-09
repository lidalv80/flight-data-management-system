import {
  SIDE1_CX,
  SIDE2_CX,
  CENTER_X,
  PRECOOL_UPPER,
  PRECOOL_LOWER,
  DUCT,
  getIphDuctGeometry,
  RAM,
  GND,
  getPrecoolTempLines,
  getMidReadoutTextY,
} from './bleedLayout.js'

function needleEnd(cx, cy, len, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180
  return { x2: cx + len * Math.cos(rad), y2: cy - len * Math.sin(rad) }
}

/** @param {{ along?: 'vertical' | 'horizontal' }} props 管段走向：开时线段与管路平行 */
function Valve({ cx, cy, open, along = 'vertical' }) {
  const horizontal = along === 'horizontal'
  return (
    <g>
      <circle cx={cx} cy={cy} r={9} className="sd-arc" strokeWidth={1} fill="none" />
      {horizontal ? (
        open ? (
          <line className="sd-line-green" x1={cx - 6} y1={cy} x2={cx + 6} y2={cy} strokeWidth={1.15} strokeLinecap="round" />
        ) : (
          <line className="sd-line-green" x1={cx} y1={cy - 6} x2={cx} y2={cy + 6} strokeWidth={1.15} strokeLinecap="round" />
        )
      ) : open ? (
        <line className="sd-line-green" x1={cx} y1={cy - 6} x2={cx} y2={cy + 6} strokeWidth={1.15} strokeLinecap="round" />
      ) : (
        <line className="sd-line-green" x1={cx - 6} y1={cy} x2={cx + 6} y2={cy} strokeWidth={1.15} strokeLinecap="round" />
      )}
    </g>
  )
}

function PrecoolDynamic({ cx, side }) {
  const u = PRECOOL_UPPER
  const l = PRECOOL_LOWER
  const yPivotU = u.cyC + u.r
  const yPivotL = l.cyC + l.r
  const lenU = u.r - 3
  const lenL = l.r - 3
  const needU = needleEnd(cx, yPivotU, lenU, side.needleAngleCold)
  const needL = needleEnd(cx, yPivotL, lenL, side.needleAngleHot)
  const { coldY, hotY } = getPrecoolTempLines(cx)

  return (
    <g>
      <line className="sd-needle" x1={cx} y1={yPivotU} x2={needU.x2} y2={needU.y2} strokeWidth={1.15} strokeLinecap="round" />
      <line className="sd-needle" x1={cx} y1={yPivotL} x2={needL.x2} y2={needL.y2} strokeWidth={1.15} strokeLinecap="round" />
      <text x={cx} y={coldY} textAnchor="middle" fontSize={10} className="bleed-precool-line">
        <tspan className="sd-val-green">{side.heatex.coldText}</tspan>
        <tspan className="sd-unit-cyan" fontSize="8">
          {' '}
          °C
        </tspan>
      </text>
      <text x={cx} y={hotY} textAnchor="middle" fontSize={10} className="bleed-precool-line">
        <tspan className="sd-val-green">{side.heatex.hotText}</tspan>
        <tspan className="sd-unit-cyan" fontSize="8">
          {' '}
          °C
        </tspan>
      </text>
    </g>
  )
}

function MidReadouts({ cx, side }) {
  const midC = side.midPsi.color === 'amber' ? 'sd-val-amber' : 'sd-val-green'
  const tmpC = side.midTemp.color === 'amber' ? 'sd-val-amber' : 'sd-val-green'
  const { psi, temp } = getMidReadoutTextY()
  return (
    <g>
      <text x={cx} y={psi} textAnchor="middle" fontSize={11} className="bleed-mid-readout-text">
        <tspan className={midC} fontWeight="600">
          {side.midPsi.text}
        </tspan>
        <tspan className="sd-unit-cyan" fontSize="9">
          {' '}
          PSI
        </tspan>
      </text>
      <text x={cx} y={temp} textAnchor="middle" fontSize={11} className="bleed-mid-readout-text">
        <tspan className={tmpC} fontWeight="600">
          {side.midTemp.text}
        </tspan>
        <tspan className="sd-unit-cyan" fontSize="9">
          {' '}
          °C
        </tspan>
      </text>
    </g>
  )
}

function SideDynamic({ cx, side, mirror }) {
  const yPRV = DUCT.prvY
  const { valveIpLeg, valveHorz } = getIphDuctGeometry(cx, mirror)
  return (
    <g>
      <PrecoolDynamic cx={cx} side={side} />
      <Valve cx={cx} cy={yPRV} open={side.prvOpen} />
      <MidReadouts cx={cx} side={side} />
      <Valve cx={valveIpLeg.cx} cy={valveIpLeg.cy} open={side.prvOpen} along="vertical" />
      <Valve cx={valveHorz.cx} cy={valveHorz.cy} open={side.hpvOpen} along="horizontal" />
    </g>
  )
}

export default function BleedSchematicDynamic({ side1, side2, center }) {
  const xC = CENTER_X
  const gt = GND.triTip

  return (
    <g className="bleed-schematic--dynamic">
      <SideDynamic cx={SIDE1_CX} side={side1} mirror={false} />
      <SideDynamic cx={SIDE2_CX} side={side2} mirror={true} />

      {center.crossbleedOpen ? (
        <text className="sd-val-green" x={xC} y={DUCT.crossY - 8} textAnchor="middle" fontSize={8} fontWeight="700">
          XBLEED
        </text>
      ) : null}

      <Valve cx={RAM.valveCx} cy={RAM.valveCy} open={center.ramAirOn} />

      <Valve cx={GND.valveCx} cy={GND.valveCy} open={center.onGround} along="horizontal" />

      {center.onGround ? (
        <polygon
          className="sd-label-w"
          fill="#ffffff"
          stroke="#ffffff"
          strokeWidth={0.7}
          points={`${gt.x},${gt.y} ${gt.x - 7},${GND.triBaseY} ${gt.x + 7},${GND.triBaseY}`}
        />
      ) : null}
    </g>
  )
}
