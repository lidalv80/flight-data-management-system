import './WheelSDDisplay.css'
import { createDemoWheelViewModel } from '../../sd/wheel/presenter/wheelPresenter.js'
import SdReferenceBar from './SdReferenceBar.jsx'

function GearSymbol({ cx, cy, label, leg, dashed }) {
  const ok = !leg.amber
  const cls = ok ? 'wh-gear-strk wh-gear-strk--ok' : 'wh-gear-strk wh-gear-strk--warn'
  const w = label === 'NOSE' ? 34 : 44
  const h = label === 'NOSE' ? 40 : 36
  return (
    <g>
      <rect
        x={cx - w / 2}
        y={cy - h / 2}
        width={w}
        height={h}
        className={cls}
        rx={4}
        strokeDasharray={dashed ? '4 3' : undefined}
      />
      <text className="sd-label-w" x={cx} y={cy + 4} textAnchor="middle" fontSize="9" fontWeight="700">
        {label}
      </text>
    </g>
  )
}

/**
 * ECAM WHEEL：由 `buildWheelViewModel` 驱动。
 */
export default function WheelSDDisplay({ className = '', viewModel: vmProp }) {
  const vm = vmProp ?? createDemoWheelViewModel()
  const {
    gear,
    doors,
    brakes,
    autobrake,
    antiskid,
    bscuMonFault,
    nwsFault,
    normalBrakeFault,
    gearSelector,
    footer,
  } = vm

  let autoBrkLabel = 'AUTO BRK'
  let autoBrkClass = 'sd-val-green'
  if (autobrake.fault) {
    autoBrkLabel = 'AUTO BRK FAULT'
    autoBrkClass = 'sd-val-amber'
  } else if (autobrake.off) {
    autoBrkLabel = 'AUTO BRK OFF'
    autoBrkClass = 'sd-val-amber'
  }

  let skidText = 'ANTI SKID OFF'
  let skidClass = 'sd-val-amber'
  if (antiskid.fault) {
    skidText = 'ANTI SKID FAULT'
    skidClass = 'sd-val-amber'
  } else if (antiskid.on) {
    skidText = 'ANTI SKID ON'
    skidClass = 'sd-val-green'
  }

  return (
    <div
      className={['wheel-sd w-full max-w-xl overflow-hidden rounded-sm border border-neutral-900', className]
        .filter(Boolean)
        .join(' ')}
    >
      <SdReferenceBar pageId="WHEEL" />
      <svg viewBox="0 0 520 640" className="block h-auto w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-label="WHEEL SD">
        <rect width="520" height="640" fill="#000000" />

        <text className="sd-label-w" x="16" y="28" fontSize="15" fontWeight="700">
          WHEEL
        </text>
        <line x1="12" y1="32" x2="88" y2="32" stroke="#ffffff" strokeWidth="1.2" />

        <text className={autoBrkClass} x="400" y="26" textAnchor="end" fontSize="10" fontWeight="700">
          {autoBrkLabel}
        </text>
        <text className={skidClass} x="400" y="42" textAnchor="end" fontSize="9" fontWeight="700">
          {skidText}
        </text>

        <text className="sd-label-w" x="260" y="62" textAnchor="middle" fontSize="8" fontWeight="700">
          {gearSelector.down ? 'GEAR DN' : gearSelector.up ? 'GEAR UP' : 'GEAR —'}
        </text>

        <line className="sd-line-green" x1="120" y1="210" x2="400" y2="210" strokeWidth={1.1} />

        <GearSymbol cx={260} cy={160} label="NOSE" leg={gear.nose} dashed={doors.noseLhFullOpen || doors.noseRhFullOpen} />
        {doors.noseLhFullOpen ? (
          <text className="wh-door-on" x={212} y={148}>
            DOOR
          </text>
        ) : null}
        {doors.noseRhFullOpen ? (
          <text className="wh-door-on" x={288} y={148}>
            DOOR
          </text>
        ) : null}

        <GearSymbol cx={168} cy={268} label="LH" leg={gear.lh} dashed={doors.lhMainFullOpen} />
        {doors.lhMainFullOpen ? (
          <text className="wh-door-on" x={118} y={262}>
            DOOR
          </text>
        ) : null}

        <GearSymbol cx={352} cy={268} label="RH" leg={gear.rh} dashed={doors.rhMainFullOpen} />
        {doors.rhMainFullOpen ? (
          <text className="wh-door-on" x={382} y={262}>
            DOOR
          </text>
        ) : null}

        <line className="sd-line-green" x1="96" y1="325" x2="424" y2="325" strokeWidth={1.1} />

        <text className="sd-label-w" x="260" y="352" textAnchor="middle" fontSize="9" fontWeight="700">
          BRAKE TEMP °C
        </text>
        <text className={brakes.t1.className} x="118" y="378" textAnchor="middle" fontSize="14" fontWeight="700">
          {brakes.t1.text}
        </text>
        <text className={brakes.t2.className} x="198" y="378" textAnchor="middle" fontSize="14" fontWeight="700">
          {brakes.t2.text}
        </text>
        <text className={brakes.t3.className} x="322" y="378" textAnchor="middle" fontSize="14" fontWeight="700">
          {brakes.t3.text}
        </text>
        <text className={brakes.t4.className} x="402" y="378" textAnchor="middle" fontSize="14" fontWeight="700">
          {brakes.t4.text}
        </text>
        <text className="sd-unit-cyan" x="118" y="392" textAnchor="middle" fontSize="8">
          1
        </text>
        <text className="sd-unit-cyan" x="198" y="392" textAnchor="middle" fontSize="8">
          2
        </text>
        <text className="sd-unit-cyan" x="322" y="392" textAnchor="middle" fontSize="8">
          3
        </text>
        <text className="sd-unit-cyan" x="402" y="392" textAnchor="middle" fontSize="8">
          4
        </text>

        <text className={bscuMonFault ? 'sd-val-amber' : 'sd-val-green'} x="72" y="430" fontSize="8" fontWeight="700">
          BSCU {bscuMonFault ? 'MON' : 'OK'}
        </text>
        <text className={nwsFault ? 'sd-val-amber' : 'sd-val-green'} x="200" y="430" fontSize="8" fontWeight="700">
          NWS {nwsFault ? 'FAULT' : 'OK'}
        </text>
        <text
          className={normalBrakeFault ? 'sd-val-amber' : 'sd-val-green'}
          x="340"
          y="430"
          fontSize="8"
          fontWeight="700"
        >
          NORM BRK {normalBrakeFault ? 'FAULT' : 'OK'}
        </text>

        <rect x="8" y="498" width="504" height="92" fill="none" stroke="#ffffff" strokeWidth={1.1} />
        <line x1="172" y1="498" x2="172" y2="590" stroke="#ffffff" strokeWidth={1} />
        <line x1="348" y1="498" x2="348" y2="590" stroke="#ffffff" strokeWidth={1} />

        <text className="sd-unit-cyan" x="16" y="528" fontSize="10">
          TAT
        </text>
        <text className="sd-val-green" x="48" y="528" fontSize="12" fontWeight="700">
          {footer.tatText}
        </text>
        <text className="sd-unit-cyan" x="62" y="528" fontSize="9">
          °C
        </text>
        <text className="sd-unit-cyan" x="16" y="548" fontSize="10">
          SAT
        </text>
        <text className="sd-val-green" x="48" y="548" fontSize="12" fontWeight="700">
          {footer.satText}
        </text>
        <text className="sd-unit-cyan" x="62" y="548" fontSize="9">
          °C
        </text>

        <text className="sd-val-green" x={260} y="552" textAnchor="middle" fontSize="15" fontWeight="700" letterSpacing="0.06em">
          {footer.utcText}
        </text>

        <text className="sd-unit-cyan" x="364" y="546" fontSize="10">
          GW
        </text>
        {footer.gw.mode === 'invalid' ? (
          <text className="sd-invalid" x="396" y="546" fontSize="14" fontWeight="700">
            --
          </text>
        ) : (
          <text className="sd-val-green" x="396" y="546" fontSize="14" fontWeight="700">
            {footer.gw.text}
          </text>
        )}
        <text className="sd-unit-cyan" x="438" y="546" fontSize="9">
          KG
        </text>
      </svg>
    </div>
  )
}
