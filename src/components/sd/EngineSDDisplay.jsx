import './EngineSDDisplay.css'
import { createDemoEngineViewModel } from '../../sd/engine/presenter/enginePresenter.js'
import SdReferenceBar from './SdReferenceBar.jsx'
import { ENGINE_VIEWBOX, ENGINE_LAYOUT, ENGINE_ROWS, ENGINE_GAUGE_DIGITAL } from '../../sd/engine/engineLayout.js'

/** 下半圆（∩），弦在 y=cyC，枢轴在 cyC+r */
function oilGaugeArc(cx, cyC, r) {
  const xl = cx - r
  const xr = cx + r
  return `M ${xl} ${cyC} A ${r} ${r} 0 0 1 ${xr} ${cyC}`
}

/** 弧两端竖向端帽 + 右侧正常区高限短绿刻度（示意 ECAM） */
function ArcEndcaps({ cx, cyC, r, tickLen = 6 }) {
  const xl = cx - r
  const xr = cx + r
  return (
    <g aria-hidden>
      <line className="sd-arc-endcap" x1={xl} y1={cyC - tickLen} x2={xl} y2={cyC} strokeWidth={1.2} strokeLinecap="square" />
      <line className="sd-arc-endcap" x1={xr} y1={cyC - tickLen} x2={xr} y2={cyC} strokeWidth={1.2} strokeLinecap="square" />
      <line className="sd-arc-zone-hi" x1={xr} y1={cyC - tickLen - 2} x2={xr} y2={cyC} strokeWidth={1.35} strokeLinecap="square" />
    </g>
  )
}

function cx(inline, blink) {
  return [inline, blink ? 'sd-blink' : ''].filter(Boolean).join(' ')
}

/**
 * ECAM ENGINE：由 `buildEngineViewModel` 产出 viewModel 驱动（可验证追溯）。
 * @param {object} props
 * @param {string} [props.className]
 * @param {object} [props.viewModel] 缺省为演示数据
 */
export default function EngineSDDisplay({ className = '', viewModel: viewModelProp }) {
  const vm = viewModelProp ?? createDemoEngineViewModel()

  const { fuelUsedLeft, fuelUsedRight, oilQt, oilPsi, oilTemp, vibN1, vibN2, footer } = vm
  const { w, h } = ENGINE_VIEWBOX
  const L = ENGINE_LAYOUT
  const R = ENGINE_ROWS
  const G = ENGINE_GAUGE_DIGITAL

  const rQt = L.rQt
  const rPsi = L.rPsi
  const cyQt = L.cyQt
  const cyPsi = L.cyPsi
  const yPivotQt = L.yPivotQt
  const yPivotPsi = L.yPivotPsi
  const xL = L.xL
  const xR = L.xR

  const yDigQt = cyQt + G.qtDyFromChord
  const yDigPsi = cyPsi + G.psiDyFromChord

  return (
    <div
      className={[
        'engine-sd',
        'w-full max-w-xl overflow-hidden rounded-sm border border-neutral-900',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <SdReferenceBar pageId="ENGINE" />
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="block h-auto w-full"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="ENGINE SD 发动机页"
      >
        <rect width={w} height={h} fill="#000000" />

        <line
          className="sd-arc-endcap"
          x1={L.colLineX.left}
          y1={L.colLineY1}
          x2={L.colLineX.left}
          y2={L.colLineY2}
          strokeWidth={1}
          strokeLinecap="square"
        />
        <line
          className="sd-arc-endcap"
          x1={L.colLineX.right}
          y1={L.colLineY1}
          x2={L.colLineX.right}
          y2={L.colLineY2}
          strokeWidth={1}
          strokeLinecap="square"
        />

        <text className="sd-label-w" x="18" y="28" fontSize="15" fontWeight="700">
          ENGINE
        </text>
        <line x1="12" y1="34" x2="120" y2="34" stroke="#FFFFFF" strokeWidth="1.2" />

        {/* F. USED */}
        {fuelUsedLeft.mode === 'number' ? (
          <text className={cx(fuelUsedLeft.className)} x="78" y={R.fUsedNumY} textAnchor="end" fontSize="16" fontWeight="700">
            {fuelUsedLeft.text}
          </text>
        ) : (
          <text className={cx(fuelUsedLeft.className)} x="78" y={R.fUsedNumY} textAnchor="end" fontSize="16" fontWeight="700">
            --
          </text>
        )}
        <line x1="86" y1={R.fUsedTickY} x2="102" y2={R.fUsedTickY} stroke="#FFFFFF" strokeWidth="1" />
        <text className="sd-label-w" x="240" y={R.fUsedCenterY} textAnchor="middle" fontSize="11" fontWeight="700">
          F. USED
        </text>
        <text className="sd-unit-cyan" x="240" y={R.fUsedKgY} textAnchor="middle" fontSize="10">
          KG
        </text>
        <line x1="378" y1={R.fUsedTickY} x2="394" y2={R.fUsedTickY} stroke="#FFFFFF" strokeWidth="1" />
        {fuelUsedRight.mode === 'number' ? (
          <text className={cx(fuelUsedRight.className)} x="402" y={R.fUsedNumY} textAnchor="start" fontSize="16" fontWeight="700">
            {fuelUsedRight.text}
          </text>
        ) : (
          <text className={cx(fuelUsedRight.className)} x="402" y={R.fUsedNumY} textAnchor="start" fontSize="16" fontWeight="700">
            --
          </text>
        )}

        <text className="sd-label-w" x="240" y={R.oilTitleY} textAnchor="middle" fontSize="11" fontWeight="700">
          OIL
        </text>
        <text className="sd-unit-cyan" x="240" y={R.qtUnitY} textAnchor="middle" fontSize="10">
          QT
        </text>
        <text className="sd-unit-cyan" x="240" y={R.psiUnitY} textAnchor="middle" fontSize="10">
          PSI
        </text>

        <path className="sd-arc" d={oilGaugeArc(xL, cyQt, rQt)} strokeWidth="1.35" strokeLinecap="round" />
        <ArcEndcaps cx={xL} cyC={cyQt} r={rQt} />
        <text
          className={cx(oilQt.left.textClass, oilQt.left.blink)}
          x={xL}
          y={yDigQt}
          textAnchor="middle"
          fontSize={G.qtFontSize}
          fontWeight="700"
        >
          {oilQt.left.text}
        </text>
        <line
          className="sd-mark-amber"
          x1={xL - rQt + 3}
          y1={cyQt - 1}
          x2={xL - rQt + 14}
          y2={cyQt - 9}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <line
          className={cx(oilQt.left.needleClass, oilQt.left.blink)}
          x1={xL}
          y1={yPivotQt}
          x2={oilQt.left.needle.x2}
          y2={oilQt.left.needle.y2}
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        <path className="sd-arc" d={oilGaugeArc(xR, cyQt, rQt)} strokeWidth="1.35" strokeLinecap="round" />
        <ArcEndcaps cx={xR} cyC={cyQt} r={rQt} />
        <text
          className={cx(oilQt.right.textClass, oilQt.right.blink)}
          x={xR}
          y={yDigQt}
          textAnchor="middle"
          fontSize={G.qtFontSize}
          fontWeight="700"
        >
          {oilQt.right.text}
        </text>
        <line
          className="sd-mark-amber"
          x1={xR - rQt + 3}
          y1={cyQt - 1}
          x2={xR - rQt + 14}
          y2={cyQt - 9}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <line
          className={cx(oilQt.right.needleClass, oilQt.right.blink)}
          x1={xR}
          y1={yPivotQt}
          x2={oilQt.right.needle.x2}
          y2={oilQt.right.needle.y2}
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        <path className="sd-arc" d={oilGaugeArc(xL, cyPsi, rPsi)} strokeWidth="1.35" strokeLinecap="round" />
        <ArcEndcaps cx={xL} cyC={cyPsi} r={rPsi} />
        <text
          className={cx(oilPsi.left.textClass, oilPsi.left.blink)}
          x={xL}
          y={yDigPsi}
          textAnchor="middle"
          fontSize={G.psiFontSize}
          fontWeight="700"
        >
          {oilPsi.left.text}
        </text>
        <line
          className="sd-mark-amber"
          x1={xL - rPsi}
          y1={cyPsi}
          x2={xL - rPsi}
          y2={cyPsi - 12}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <line
          className={cx(oilPsi.left.needleClass, oilPsi.left.blink)}
          x1={xL}
          y1={yPivotPsi}
          x2={oilPsi.left.needle.x2}
          y2={oilPsi.left.needle.y2}
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        <path className="sd-arc" d={oilGaugeArc(xR, cyPsi, rPsi)} strokeWidth="1.35" strokeLinecap="round" />
        <ArcEndcaps cx={xR} cyC={cyPsi} r={rPsi} />
        <text
          className={cx(oilPsi.right.textClass, oilPsi.right.blink)}
          x={xR}
          y={yDigPsi}
          textAnchor="middle"
          fontSize={G.psiFontSize}
          fontWeight="700"
        >
          {oilPsi.right.text}
        </text>
        <line
          className="sd-mark-amber"
          x1={xR - rPsi}
          y1={cyPsi}
          x2={xR - rPsi}
          y2={cyPsi - 12}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <line
          className={cx(oilPsi.right.needleClass, oilPsi.right.blink)}
          x1={xR}
          y1={yPivotPsi}
          x2={oilPsi.right.needle.x2}
          y2={oilPsi.right.needle.y2}
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        <text
          className={cx(oilTemp.left.className, oilTemp.left.blink)}
          x="92"
          y={R.oilTempNumY}
          textAnchor="end"
          fontSize="16"
          fontWeight="700"
        >
          {oilTemp.left.text}
        </text>
        <line x1="98" y1={R.oilTempTickY} x2="112" y2={R.oilTempTickY} stroke="#FFFFFF" strokeWidth="1" />
        <text className="sd-unit-cyan" x="240" y={R.oilTempUnitY} textAnchor="middle" fontSize="11">
          °C
        </text>
        <line x1="368" y1={R.oilTempTickY} x2="382" y2={R.oilTempTickY} stroke="#FFFFFF" strokeWidth="1" />
        <text
          className={cx(oilTemp.right.className, oilTemp.right.blink)}
          x="388"
          y={R.oilTempNumY}
          textAnchor="start"
          fontSize="16"
          fontWeight="700"
        >
          {oilTemp.right.text}
        </text>

        <text
          className={cx(vibN1.left.className, vibN1.left.blink)}
          x="92"
          y={R.vib1NumY}
          textAnchor="end"
          fontSize="15"
          fontWeight="700"
        >
          {vibN1.left.text}
        </text>
        <line x1="98" y1={R.vib1TickY} x2="112" y2={R.vib1TickY} stroke="#FFFFFF" strokeWidth="1" />
        <text className="sd-label-w" x="240" y={R.vib1LabY} textAnchor="middle" fontSize="10" fontWeight="700">
          VIB N1
        </text>
        <line x1="368" y1={R.vib1TickY} x2="382" y2={R.vib1TickY} stroke="#FFFFFF" strokeWidth="1" />
        <text
          className={cx(vibN1.right.className, vibN1.right.blink)}
          x="388"
          y={R.vib1NumY}
          textAnchor="start"
          fontSize="15"
          fontWeight="700"
        >
          {vibN1.right.text}
        </text>

        <text
          className={cx(vibN2.left.className, vibN2.left.blink)}
          x="92"
          y={R.vib2NumY}
          textAnchor="end"
          fontSize="15"
          fontWeight="700"
        >
          {vibN2.left.text}
        </text>
        <line x1="98" y1={R.vib2TickY} x2="112" y2={R.vib2TickY} stroke="#FFFFFF" strokeWidth="1" />
        <text className="sd-label-w" x="240" y={R.vib2LabY} textAnchor="middle" fontSize="10" fontWeight="700">
          VIB N2
        </text>
        <line x1="368" y1={R.vib2TickY} x2="382" y2={R.vib2TickY} stroke="#FFFFFF" strokeWidth="1" />
        <text
          className={cx(vibN2.right.className, vibN2.right.blink)}
          x="388"
          y={R.vib2NumY}
          textAnchor="start"
          fontSize="15"
          fontWeight="700"
        >
          {vibN2.right.text}
        </text>

        <rect
          x="8"
          y={L.footerRectY}
          width="464"
          height={L.footerRectH}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.1"
        />
        <line
          x1={L.footerDividerX[0]}
          y1={L.footerRectY}
          x2={L.footerDividerX[0]}
          y2={L.footerRectY + L.footerRectH}
          stroke="#FFFFFF"
          strokeWidth="1"
        />
        <line
          x1={L.footerDividerX[1]}
          y1={L.footerRectY}
          x2={L.footerDividerX[1]}
          y2={L.footerRectY + L.footerRectH}
          stroke="#FFFFFF"
          strokeWidth="1"
        />

        <text className="sd-label-w" x="18" y={R.tatY} fontSize="10">
          TAT
        </text>
        <text className="sd-val-green" x="52" y={R.tatY} fontSize="12" fontWeight="700">
          {footer.tatText}
        </text>
        <text className="sd-unit-cyan" x="66" y={R.tatY} fontSize="9">
          °C
        </text>
        <text className="sd-label-w" x="18" y={R.satY} fontSize="10">
          SAT
        </text>
        <text className="sd-val-green" x="52" y={R.satY} fontSize="12" fontWeight="700">
          {footer.satText}
        </text>
        <text className="sd-unit-cyan" x="66" y={R.satY} fontSize="9">
          °C
        </text>

        <text
          className="sd-val-green"
          x="240"
          y={R.utcY}
          textAnchor="middle"
          fontSize="15"
          fontWeight="700"
          letterSpacing="0.06em"
        >
          {footer.utcText}
        </text>

        <text className="sd-label-w" x="332" y={R.gwY} fontSize="10">
          GW
        </text>
        {footer.gw.mode === 'invalid' ? (
          <text className="sd-invalid" x="364" y={R.gwY} fontSize="14" fontWeight="700" letterSpacing="0.08em">
            --
          </text>
        ) : (
          <text className="sd-val-green" x="364" y={R.gwY} fontSize="14" fontWeight="700">
            {footer.gw.text}
          </text>
        )}
        <text className="sd-unit-cyan" x="398" y={R.gwY} fontSize="9">
          KG
        </text>
      </svg>
    </div>
  )
}
