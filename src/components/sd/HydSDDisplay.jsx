import './HydSDDisplay.css'
import { createDemoHydViewModel } from '../../sd/hyd/presenter/hydPresenter.js'
import SdReferenceBar from './SdReferenceBar.jsx'

const STROKE_G = '#00ff00'
const STROKE_B = '#00ccff'
const STROKE_Y = '#ffff00'

/** 顶角空心三角（与 ECAM 一致：描边不着色填充） */
function TriUpOutline({ cx, cy, stroke }) {
  return (
    <polygon
      fill="none"
      stroke={stroke}
      strokeWidth={1.25}
      strokeLinejoin="miter"
      points={`${cx},${cy - 6} ${cx + 7},${cy + 5} ${cx - 7},${cy + 5}`}
    />
  )
}

function PumpSq({ cx, cy, on }) {
  return (
    <g>
      <rect x={cx - 7} y={cy - 7} width="14" height="14" className="sd-arc" strokeWidth={1.1} fill="none" />
      {on ? (
        <line className="sd-line-green" x1={cx} y1={cy - 5} x2={cx} y2={cy + 5} strokeWidth={1.3} strokeLinecap="round" />
      ) : (
        <line className="sd-line-green" x1={cx - 5} y1={cy} x2={cx + 5} y2={cy} strokeWidth={1.3} strokeLinecap="round" />
      )}
    </g>
  )
}

function PumpCirc({ cx, cy, on }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={8} className="sd-arc" strokeWidth={1.1} fill="none" />
      {on ? (
        <line className="sd-line-green" x1={cx} y1={cy - 5} x2={cx} y2={cy + 5} strokeWidth={1.3} strokeLinecap="round" />
      ) : (
        <line className="sd-line-green" x1={cx - 5} y1={cy} x2={cx + 5} y2={cy} strokeWidth={1.3} strokeLinecap="round" />
      )}
    </g>
  )
}

/** ECAM 油箱：外框 + 内竖条 + 绿色液位 + 底琥珀戒线区 */
function HydReservoir({ x, y, ratio }) {
  const fw = 28
  const fh = 56
  const bw = 9
  const bx = x + (fw - bw) / 2
  const pad = 2
  const innerTop = y + pad
  const innerBottom = y + fh - pad
  const innerH = innerBottom - innerTop
  const amberH = 5
  const greenMaxH = Math.max(0, innerH - amberH)
  const greenH = Math.max(2, ratio * greenMaxH)
  const greenY = innerBottom - amberH - greenH

  return (
    <g>
      <rect x={x} y={y} width={fw} height={fh} className="sd-arc" strokeWidth={1.05} fill="none" />
      <line className="sd-arc" x1={bx + bw} y1={innerTop + 1} x2={bx + bw} y2={innerBottom - 1} strokeWidth={0.9} opacity={0.95} />
      <rect x={bx} y={greenY} width={bw} height={greenH} fill="#00ff00" opacity={0.9} />
      <rect x={bx} y={innerBottom - amberH} width={bw} height={amberH} fill="#ff8000" opacity={0.95} />
    </g>
  )
}

function PsiBlock({ xCenter, y, psi }) {
  return (
    <g>
      <text x={xCenter - 2} y={y} textAnchor="end" fontSize="14" fontWeight="700" className={psi.className}>
        {psi.text}
      </text>
      <text x={xCenter + 4} y={y} textAnchor="start" fontSize="10" fontWeight="600" className="sd-unit-cyan">
        PSI
      </text>
    </g>
  )
}

/** PTU 示意：左右箭头 + 横线 + 上凸小弧（结构常显，接通时绿色加亮） */
function PtuBridge({ y, active }) {
  const stroke = active ? STROKE_G : '#9ca3af'
  const sw = active ? 1.45 : 1.05
  const xL = 118
  const xR = 232
  const xm = 175
  return (
    <g aria-hidden>
      <text x={xm} y={y - 10} textAnchor="middle" fontSize="9" fontWeight="700" className={active ? 'hyd-ptu-lbl-on' : 'hyd-ptu-lbl-off'}>
        PTU
      </text>
      <polygon fill="none" stroke={stroke} strokeWidth={sw} points={`${xL + 10},${y - 3} ${xL},${y} ${xL + 10},${y + 3}`} />
      <line x1={xL + 10} y1={y} x2={xR - 10} y2={y} stroke={stroke} strokeWidth={sw} />
      <path d={`M ${xm - 16} ${y} A 16 16 0 0 0 ${xm + 16} ${y}`} fill="none" stroke={stroke} strokeWidth={sw} />
      <polygon fill="none" stroke={stroke} strokeWidth={sw} points={`${xR - 10},${y - 3} ${xR},${y} ${xR - 10},${y + 3}`} />
    </g>
  )
}

function RatIndicator({ x, y, deployed }) {
  const stroke = deployed ? STROKE_G : '#e5e5e5'
  return (
    <g>
      <text x={x - 14} y={y + 3} fontSize="9" fontWeight="700" fill={deployed ? STROKE_G : '#e5e5e5'}>
        RAT
      </text>
      <polygon fill="none" stroke={stroke} strokeWidth={1.1} points={`${x + 6},${y - 4} ${x - 2},${y} ${x + 6},${y + 4}`} />
    </g>
  )
}

/**
 * ECAM HYD：buildHydViewModel
 */
export default function HydSDDisplay({ className = '', viewModel: vmProp }) {
  const vm = vmProp ?? createDemoHydViewModel()
  const { psi, pumps, reservoir, ptu, ratDeployed, footer } = vm

  const xG = 90
  const xB = 260
  const xY = 430

  const ySqEng = 154
  const yNumEng = 208
  const yCircEng = 268
  const yPtu = 128
  const yRat = 112

  return (
    <div
      className={['hyd-sd w-full max-w-xl overflow-hidden rounded-sm border border-neutral-900', className]
        .filter(Boolean)
        .join(' ')}
    >
      <SdReferenceBar pageId="HYD" />
      <svg viewBox="0 0 520 620" className="block h-auto w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-label="HYD SD">
        <rect width="520" height="620" fill="#000000" />

        <text className="sd-label-w" x="260" y="28" textAnchor="middle" fontSize="15" fontWeight="700">
          HYD
        </text>

        <TriUpOutline cx={xG} cy={46} stroke={STROKE_G} />
        <text className="hyd-sys-green" x={xG} y="68" textAnchor="middle" fontSize="11" fontWeight="700">
          GREEN
        </text>
        <TriUpOutline cx={xB} cy={46} stroke={STROKE_B} />
        <text className="hyd-sys-blue" x={xB} y="68" textAnchor="middle" fontSize="11" fontWeight="700">
          BLUE
        </text>
        <TriUpOutline cx={xY} cy={46} stroke={STROKE_Y} />
        <text className="hyd-sys-yellow" x={xY} y="68" textAnchor="middle" fontSize="11" fontWeight="700">
          YELLOW
        </text>

        <PsiBlock xCenter={xG - 6} y={92} psi={psi.green} />
        <PsiBlock xCenter={xB} y={92} psi={psi.blue} />
        <PsiBlock xCenter={xY + 14} y={92} psi={psi.yellow} />

        <line className="sd-line-green" x1={xG} y1="100" x2={xG} y2="380" strokeWidth={1.4} />
        <line className="sd-line-green" x1={xB} y1="100" x2={xB} y2="380" strokeWidth={1.4} />
        <line className="sd-line-green" x1={xY} y1="100" x2={xY} y2="380" strokeWidth={1.4} />

        <RatIndicator x={xG + 52} y={yRat} deployed={ratDeployed} />
        <PtuBridge y={yPtu} active={ptu} />

        <PumpSq cx={xG} cy={ySqEng} on={pumps.greenEngOn} />
        <text className="sd-label-w" x={xG + 22} y={yNumEng} fontSize="11" fontWeight="700">
          1
        </text>
        <PumpCirc cx={xG} cy={yCircEng} on={pumps.greenEngOn} />

        <text className="sd-label-w" x={xB} y="188" textAnchor="middle" fontSize="9">
          ELEC
        </text>
        <PumpSq cx={xB} cy={210} on={pumps.blueElecOn} />

        <PumpSq cx={xY} cy={ySqEng} on={pumps.yellowEngOn} />
        <text className="sd-label-w" x={xY - 22} y={yNumEng} fontSize="11" fontWeight="700">
          2
        </text>
        <PumpCirc cx={xY} cy={yCircEng} on={pumps.yellowEngOn} />

        <text className="sd-label-w" x={xY} y="188" textAnchor="middle" fontSize="9">
          ELEC
        </text>
        <polygon fill="none" stroke="#ffffff" strokeWidth={1} points={`${xY - 28},${204} ${xY - 14},${210} ${xY - 28},${216}`} />
        <PumpSq cx={xY} cy={210} on={pumps.yellowElecOn} />

        <HydReservoir x={xG - 12} y={400} ratio={reservoir.green.ratio} />
        <HydReservoir x={xB - 12} y={400} ratio={reservoir.blue.ratio} />
        <HydReservoir x={xY - 12} y={400} ratio={reservoir.yellow.ratio} />

        <rect x="8" y="488" width="504" height="92" fill="none" stroke="#ffffff" strokeWidth={1.05} />
        <line x1="176" y1="488" x2="176" y2="580" stroke="#ffffff" strokeWidth={0.95} />
        <line x1="344" y1="488" x2="344" y2="580" stroke="#ffffff" strokeWidth={0.95} />

        <text x="16" y="520" fontSize="10">
          <tspan className="hyd-footer-lbl">TAT </tspan>
          <tspan className="sd-val-green" fontSize="12" fontWeight="700">
            {footer.tatText}{' '}
          </tspan>
          <tspan className="sd-val-green" fontSize="9" fontWeight="600">
            °C
          </tspan>
        </text>
        <text x="16" y="542" fontSize="10">
          <tspan className="hyd-footer-lbl">SAT </tspan>
          <tspan className="sd-val-green" fontSize="12" fontWeight="700">
            {footer.satText}{' '}
          </tspan>
          <tspan className="sd-val-green" fontSize="9" fontWeight="600">
            °C
          </tspan>
        </text>
        <text className="sd-val-green" x={260} y="544" textAnchor="middle" fontSize="15" fontWeight="700" letterSpacing="0.06em">
          {footer.utcText}
        </text>
        <text x="364" y="538" fontSize="10">
          <tspan className="hyd-footer-lbl">GW </tspan>
          {footer.gw.mode === 'invalid' ? (
            <tspan className="sd-invalid" fontSize="14" fontWeight="700">
              --
            </tspan>
          ) : (
            <tspan className="sd-val-green" fontSize="14" fontWeight="700">
              {footer.gw.text}{' '}
            </tspan>
          )}
          <tspan className="sd-val-green" fontSize="9" fontWeight="600">
            KG
          </tspan>
        </text>
      </svg>
    </div>
  )
}
