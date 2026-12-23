import s from './styles/Mascota.module.css';

export default function Mascota({ alerta = false, curiosa = false, className }) {
  return <svg className={className} data-alerta={alerta} data-curiosa={curiosa} viewBox="0 0 136 88" fill="none" aria-hidden="true">
    <g stroke="#194154" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
      <g className={s.headTilt}>
      <path d="M31 83Q35 58 40 30C45 5 90 4 98 30L106 83" fill="#fff9eb"/>
      <path d="M74 12Q99 15 97 44Q89 56 75 45Q68 40 74 12" stroke="none" fill="#fdaf72"/>
      <path d="M44 19C36 5 17 33 18 50Q21 64 33 52L47 23Z" fill="#bd673e"/>
      <path d="M94 19C104 7 122 32 119 50Q115 63 105 51L91 22Z" fill="#bd673e"/>
      {curiosa ? <>
        <path d="M46 30q3-5 9-4m24 1q5-4 10-1"/>
        <g fill="#fff">
          <ellipse cx="53" cy="38" rx="6.7" ry="7.4"/>
          <ellipse cx="84" cy="38" rx="6.7" ry="7.4"/>
        </g>
        <g fill="#194154" stroke="none" className={s.gaze}>
          <circle cx="55" cy="37" r="4.8"/><circle cx="86" cy="37" r="4.8"/>
          <path fill="white" d="M54 34a1.5 1.5 0 1 0 .1 0M85 34a1.5 1.5 0 1 0 .1 0"/>
        </g>
        <ellipse cx="69" cy="59" rx="3.3" ry="3.9" fill="#194154"/>
        <path d="M45 49h6m35 0h6" stroke="#f89578" strokeWidth="4"/>
      </> : alerta ? <>
        <path d="M49 31q5 0 9-4m21 0q4 4 9 4"/>
        <g fill="#194154"><circle cx="54" cy="39" r="4"/><circle cx="83" cy="39" r="4"/></g>
        <g fill="white" stroke="none"><circle cx="53" cy="37" r="1.6"/><circle cx="82" cy="37" r="1.6"/></g>
        <path d="M61 55q4 5 8-3 4 8 8 3"/>
      </> : <>
        <path d="M50 40q4-6 8 0m21 0q4-6 8 0" />
        <path d="M63 58v5c0 10 12 10 12 0v-5" fill="#ff8672"/>
        <path d="M57 54q6 9 12-2 6 11 12 2m-12 8v-3"/>
      </>}
      <path d="M64 47q5-2 10 0l-5 5Z" fill="#194154"/>
      </g>
      <path d="M9 78h119" stroke={alerta ? '#efb16a' : '#88c9be'}/>
      <path d="M26 79c-2-18 24-18 23 0q-1 9-12 7-10 1-11-7Zm62 0c-2-18 24-18 23 0q-1 9-12 7-10 1-11-7Z" fill="#fff9eb"/>
      <path d="M33 85v-5m8 5v-5m54 5v-5m8 5v-5"/>
    </g>
    <g className={s.petSignal}>
      {curiosa ? <>
        <path d="M119 1c19 0 20 24 2 25l-10 6 2-7C97 19 102 1 119 1" fill="#087a77"/>
        <path d="M114 10c0-7 13-6 9 1-1 2-5 2-5 5m0 4v.1" stroke="white" strokeWidth="3" strokeLinecap="round"/>
      </> : alerta ? <>
        <circle cx="119" cy="15" r="12" fill="#d95032"/>
        <path d="M119 9v7m0 5v.1" stroke="white" strokeWidth="3.5" strokeLinecap="round"/>
      </> : <path fill="#fa8564" d="M113 12c-5-10-17 1 0 10 17-9 5-20 0-10"/>}
    </g>
    <path fill="#f1ad39" d="m19 5 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>
  </svg>;
}

