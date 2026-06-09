import './FuelSDDisplay.css'
import { createDemoFuelViewModel } from '../../sd/fuel/presenter/fuelPresenter.js'
import SdReferenceBar from './SdReferenceBar.jsx'

/** 参考 ECAM：左翼柱、中央、右翼柱（仅示意三根供油管 + 三泵） */
const X_L = 110
const X_C = 260
const X_R = 410
const Y_PUMP = 126
const Y_DUCT_TOP = 138

function TankText({ x, y, vm, fontSize = 14 }) {
  if (vm.mode === 'number') {
    return (
      <text x={x} y={y} textAnchor="middle" fontSize={fontSize} fontWeight="700" className={vm.className}>
        {vm.text}
      </text>
    )
  }
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={fontSize} fontWeight="700" className="sd-val-amber">
      --
    </text>
  )
}

function Pump({ cx, cy, on }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={9} className="sd-arc" strokeWidth={1.1} fill="none" />
      {on ? (
        <line className="sd-line-green" x1={cx} y1={cy - 6} x2={cx} y2={cy + 6} strokeWidth={1.4} strokeLinecap="round" />
      ) : (
        <line className="sd-line-green" x1={cx - 6} y1={cy} x2={cx + 6} y2={cy} strokeWidth={1.4} strokeLinecap="round" />
      )}
    </g>
  )
}

function ValveSq({ cx, cy, closed }) {
  const s = 11
  return (
    <g>
      <rect x={cx - s} y={cy - s} width={s * 2} height={s * 2} className="sd-arc" strokeWidth={1.15} fill="none" rx={0.5} />
      {closed ? (
        <line className="sd-line-green" x1={cx - s + 3} y1={cy} x2={cx + s - 3} y2={cy} strokeWidth={1.35} strokeLinecap="round" />
      ) : (
        <line className="sd-line-green" x1={cx} y1={cy - s + 3} x2={cx} y2={cy + s - 3} strokeWidth={1.35} strokeLinecap="round" />
      )}
    </g>
  )
}

/**
 * ECAM FUEL：由 `buildFuelViewModel` 驱动。
 */
export default function FuelSDDisplay({ className = '', viewModel: vmProp }) {
  const vm = vmProp ?? createDemoFuelViewModel()
  const { fUsed, tanks, temps, pumps, crossfeed, ctrTransfer, fuelFlow, fob, footer } = vm
  const xfeedLine = crossfeed.open && !crossfeed.closed

  /** 底栏：上移以压缩主内容与页脚之间的黑底留白（约减到原留白的 1/3） */
  const FUEL_SVG_W = 520
  const FUEL_FOOTER_TOP = 462
  const FUEL_FOOTER_H = 92
  const FUEL_SVG_H = FUEL_FOOTER_TOP + FUEL_FOOTER_H + 16
  const tatY = FUEL_FOOTER_TOP + 34
  const satY = FUEL_FOOTER_TOP + 54
  const utcY = FUEL_FOOTER_TOP + 54
  const gwY = FUEL_FOOTER_TOP + 48
  const footerBottom = FUEL_FOOTER_TOP + FUEL_FOOTER_H

  /** 三泵示意：左翼取 l1|l2 任一开则开，右翼同理（与参考三圆一致） */
  const pumpL = pumps.l1 || pumps.l2
  const pumpR = pumps.r1 || pumps.r2

  /** 简化梯形主油箱白框（顶略收、底略宽，贴合 engine.png 类 ECAM） */
  const tankPath =
    'M 92 298 L 132 212 L 228 188 L 260 194 L 292 188 L 388 212 L 428 298 L 400 338 L 322 348 L 260 332 L 198 348 L 120 338 Z'

  const valveY = 186
  const valveLx = 218
  const valveRx = 302

  return (
    <div
      className={['fuel-sd w-full max-w-xl overflow-hidden rounded-sm border border-neutral-900', className]
        .filter(Boolean)
        .join(' ')}
    >
      <SdReferenceBar pageId="FUEL" />
      <svg
        viewBox={`0 0 ${FUEL_SVG_W} ${FUEL_SVG_H}`}
        className="block h-auto w-full"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="FUEL SD"
      >
        <rect width={FUEL_SVG_W} height={FUEL_SVG_H} fill="#000000" />

        <text className="sd-label-w" x="16" y="28" fontSize="15" fontWeight="700">
          FUEL
        </text>
        <line x1="12" y1="32" x2="88" y2="32" stroke="#ffffff" strokeWidth="1.2" />

        {/* F. USED：1 / 2 对齐翼柱上方 */}
        <text className="sd-label-w" x={X_L} y="58" textAnchor="middle" fontSize="13" fontWeight="700">
          1
        </text>
        {fUsed.eng1.mode === 'number' ? (
          <text className={fUsed.eng1.className} x={X_L} y="76" textAnchor="middle" fontSize="16" fontWeight="700">
            {fUsed.eng1.text}
          </text>
        ) : (
          <text className={fUsed.eng1.className} x={X_L} y="76" textAnchor="middle" fontSize="16" fontWeight="700">
            --
          </text>
        )}

        <text className="sd-label-w" x="260" y="56" textAnchor="middle" fontSize="11" fontWeight="700">
          F. USED
        </text>
        <text className="sd-label-w" x="260" y="70" textAnchor="middle" fontSize="10">
          1+2
        </text>
        {fUsed.total.mode === 'number' ? (
          <text className={fUsed.total.className} x="260" y="90" textAnchor="middle" fontSize="17" fontWeight="700">
            {fUsed.total.text}
          </text>
        ) : (
          <text className={fUsed.total.className} x="260" y="90" textAnchor="middle" fontSize="17" fontWeight="700">
            --
          </text>
        )}
        <text className="sd-unit-cyan" x="260" y="106" textAnchor="middle" fontSize="10">
          KG
        </text>

        <text className="sd-label-w" x={X_R} y="58" textAnchor="middle" fontSize="13" fontWeight="700">
          2
        </text>
        {fUsed.eng2.mode === 'number' ? (
          <text className={fUsed.eng2.className} x={X_R} y="76" textAnchor="middle" fontSize="16" fontWeight="700">
            {fUsed.eng2.text}
          </text>
        ) : (
          <text className={fUsed.eng2.className} x={X_R} y="76" textAnchor="middle" fontSize="16" fontWeight="700">
            --
          </text>
        )}

        <path className="sd-arc" strokeWidth={1.1} fill="none" d={tankPath} />

        <TankText x={170} y={248} vm={tanks.wingL} fontSize={17} />
        <TankText x={260} y={258} vm={tanks.center} fontSize={17} />
        <TankText x={350} y={248} vm={tanks.wingR} fontSize={17} />

        <text x={118} y="312" textAnchor="start" fontSize="13" fontWeight="700">
          <tspan className={temps.outerL.className}>{temps.outerL.text}</tspan>
          <tspan className="sd-unit-cyan" fontSize="9">
            {' '}
            °C
          </tspan>
        </text>
        <text x={402} y="312" textAnchor="end" fontSize="13" fontWeight="700">
          <tspan className={temps.outerR.className}>{temps.outerR.text}</tspan>
          <tspan className="sd-unit-cyan" fontSize="9">
            {' '}
            °C
          </tspan>
        </text>

        <rect x="148" y="322" width="88" height="34" className="sd-arc" strokeWidth={1.05} fill="none" />
        <rect x="284" y="322" width="88" height="34" className="sd-arc" strokeWidth={1.05} fill="none" />
        <TankText x={192} y={344} vm={tanks.innerL} fontSize={14} />
        <TankText x={328} y={344} vm={tanks.innerR} fontSize={14} />

        {/* APU：仅描边三角，禁止套用 sd-label-w（否则会实心填充） */}
        <text className="sd-label-w" x="36" y="218" fontSize="9" fontWeight="700">
          APU
        </text>
        <polygon fill="none" stroke="#ffffff" strokeWidth={1} points="84,210 70,218 84,226" />

        {/* 三泵 + 竖管 */}
        <Pump cx={X_L} cy={Y_PUMP} on={pumpL} />
        <Pump cx={X_C} cy={Y_PUMP} on={pumps.center} />
        <Pump cx={X_R} cy={Y_PUMP} on={pumpR} />

        <line className="sd-line-green" x1={X_L} y1={Y_DUCT_TOP} x2={X_L} y2="198" strokeWidth={1.3} />
        <line className="sd-line-green" x1={X_C} y1={Y_DUCT_TOP} x2={X_C} y2="192" strokeWidth={1.3} />
        <line className="sd-line-green" x1={X_R} y1={Y_DUCT_TOP} x2={X_R} y2="198" strokeWidth={1.3} />
        <line className="sd-line-green" x1={X_L} y1="196" x2={valveLx - 11} y2={valveY} strokeWidth={1.3} />
        <line className="sd-line-green" x1={X_R} y1="196" x2={valveRx + 11} y2={valveY} strokeWidth={1.3} />
        <line className="sd-line-green" x1={X_C} y1="192" x2={X_C} y2={valveY - 11} strokeWidth={1.3} />

        <ValveSq cx={valveLx} cy={valveY} closed={!xfeedLine} />
        <ValveSq cx={valveRx} cy={valveY} closed={!xfeedLine} />

        {xfeedLine ? (
          <line className="sd-line-green" x1={valveLx + 11} y1={valveY} x2={valveRx - 11} y2={valveY} strokeWidth={1.4} />
        ) : null}
        <line className="sd-line-green" x1={X_C} y1={valveY + 11} x2={X_C} y2="228" strokeWidth={1.3} />

        {ctrTransfer.warn ? (
          <text className="sd-val-amber" x="260" y="206" textAnchor="middle" fontSize="10" fontWeight="700">
            CTR
          </text>
        ) : null}

        <text className="sd-label-w" x="24" y="408" fontSize="11" fontWeight="700">
          F. FLOW
        </text>
        <text x="24" y="424" fontSize="10">
          <tspan className="sd-label-w">1+2 : </tspan>
          {fuelFlow.mode === 'number' ? (
            <tspan className={fuelFlow.className} fontSize="13" fontWeight="700">
              {fuelFlow.text}
            </tspan>
          ) : (
            <tspan className="sd-val-amber" fontSize="13" fontWeight="700">
              --
            </tspan>
          )}
          <tspan className="sd-unit-cyan" fontSize="9">
            {' '}
            KG/MIN
          </tspan>
        </text>

        <rect x="232" y="396" width="156" height="42" className="sd-arc" strokeWidth={1.05} fill="none" />
        <text x="244" y="424" fontSize="11">
          <tspan className="sd-label-w" fontWeight="700">
            FOB :{' '}
          </tspan>
          {fob.mode === 'number' ? (
            <tspan className={fob.className} fontSize="15" fontWeight="700">
              {fob.text}
            </tspan>
          ) : (
            <tspan className="sd-val-amber" fontSize="15" fontWeight="700">
              --
            </tspan>
          )}
          <tspan className="sd-unit-cyan" fontSize="9">
            {' '}
            KG
          </tspan>
        </text>

        {/* 底栏：单外框 + 两竖线三等分 */}
        <rect x="8" y={FUEL_FOOTER_TOP} width="504" height={FUEL_FOOTER_H} fill="none" stroke="#ffffff" strokeWidth="1.05" />
        <line x1="176" y1={FUEL_FOOTER_TOP} x2="176" y2={footerBottom} stroke="#ffffff" strokeWidth={0.95} />
        <line x1="344" y1={FUEL_FOOTER_TOP} x2="344" y2={footerBottom} stroke="#ffffff" strokeWidth={0.95} />

        <text x="16" y={tatY} fontSize="10">
          <tspan className="sd-label-w">TAT </tspan>
          <tspan className="sd-val-green" fontSize="12" fontWeight="700">
            {footer.tatText}
          </tspan>
          <tspan className="sd-unit-cyan" fontSize="9">
            {' '}
            °C
          </tspan>
        </text>
        <text x="16" y={satY} fontSize="10">
          <tspan className="sd-label-w">SAT </tspan>
          <tspan className="sd-val-green" fontSize="12" fontWeight="700">
            {footer.satText}
          </tspan>
          <tspan className="sd-unit-cyan" fontSize="9">
            {' '}
            °C
          </tspan>
        </text>

        <text className="sd-val-green" x={260} y={utcY} textAnchor="middle" fontSize="15" fontWeight="700" letterSpacing="0.06em">
          {footer.utcText}
        </text>

        <text x="364" y={gwY} fontSize="10">
          <tspan className="sd-label-w">GW </tspan>
          {footer.gw.mode === 'invalid' ? (
            <tspan className="sd-invalid" fontSize="14" fontWeight="700">
              --
            </tspan>
          ) : (
            <tspan className="sd-val-green" fontSize="14" fontWeight="700">
              {footer.gw.text}
            </tspan>
          )}
          <tspan className="sd-unit-cyan" fontSize="9">
            {' '}
            KG
          </tspan>
        </text>
      </svg>
    </div>
  )
}
