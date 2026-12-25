export function Coast() {
  return (
    <>
    <svg viewBox="0 0 600 220" aria-hidden="true" preserveAspectRatio="xMaxYMax meet"
      className="absolute bottom-0 right-0 h-full w-[54%] max-md:w-[58%] max-sm:w-[62%] max-sm:translate-x-[12%]">
      <defs>
        <filter id="paper" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".66" numOctaves="3" stitchTiles="stitch"/>
        </filter>
        <path id="pine" d="M0 0C-15-18-4-77 0-84 6-76 15-15 0 0Z"/>
        <path id="gull" d="M0 0q10-2 15 6 3-10 14-12-9 4-13 16Q10 2 0 0"/>
      </defs>
      <circle cx="331" cy="106" r="82" fill="#ffad36"/>
      <path fill="#fff8e6" d="M103 91q9-10 36-9 13-20 41-16 22-39 67-4 24-2 35 12 24-3 40 3l-97 2-12 7ZM372 40q21-9 42-6 10-15 31-9 14-22 41-5 17-2 31 13l-69 3Z"/>
      <g fill="#382749">
        <use href="#gull" transform="translate(155 44) scale(.75)"/>
        <use href="#gull" transform="translate(191 26) scale(.54)"/>
        <use href="#gull" transform="translate(209 45) scale(.4)"/>
      </g>
      <path fill="#c5abda" d="M42 189q64-37 123-74 15-10 37 2l25 10 54-28q17-10 33 1l59 27 78-39 149 68v64H42Z"/>
      <path fill="#9579bc" d="M64 190q57-40 108-51 76-16 123 6l57-20 75-14 173-49v158H64Z"/>
      <path fill="#70c6bd" d="M131 151h469v69H0Z"/>
      <path fill="#238586" d="M0 220q37-54 126-68 47-8 112 0l-65 4 115 5-93 6 58 6-105 18 244-12 73-22 135-4v67Z"/>
      <path fill="#fff1cd" d="m241 153 130 1-53 4 33 2-65 3 33-6Zm106 13 74-1-22 4-83 2Zm-51 19 60-6 38-1-57 6Zm-122 21 98-15-44 11Zm97 1 100-13-49 11Z"/>
      <path fill="#355467" d="M0 220q41-58 95-75 42-17 94 6l-82 7 58 10-90 19 45 4-50 29Z"/>
      <g transform="translate(256 135)">
        <path fill="#fff9e5" d="M0 0v42h-25Zm4 10 17 32H4Z"/>
        <path fill="#472d55" d="M-29 45h55l-9 7h-38Z"/>
      </g>
      <path fill="#246562" d="M347 165q26-39 86-42l84-8 83-39v144Z"/>
      <g fill="#163f47">
        <use href="#pine" x="555" y="151"/>
        <use href="#pine" transform="translate(576 145) scale(1.35)"/>
        <use href="#pine" transform="translate(596 133) scale(.8)"/>
        <use href="#pine" transform="translate(424 142) scale(.56)"/>
      </g>
      <g transform="translate(464 18)">
        <path fill="#fff7e5" d="M-14 32h28l11 104h-50Z"/>
        <path fill="#f05b38" d="M-15 42h30l2 19h-34Zm-4 39h38l2 21h-42Z"/>
        <path fill="#552340" opacity=".2" d="M4 32h10l11 104H9Z"/>
        <path fill="#352640" d="M-20 29h40v5h-40Zm7-2V10h26v17H9V13H-9v14ZM-17 10 0-1l17 11ZM-3 66h6v9h-6Zm-2 66v-16q5-8 10 0v16Z"/>
        <path stroke="#352640" strokeWidth="2" d="M0 0v-10m-19 40v-9h38v9"/>
        <path fill="#ff7939" d="M-4 15h8v5h-8Z"/>
        <path fill="#fff7e5" d="M24 98h44v34H24Z"/>
        <path fill="#ec5737" d="m19 99 12-15h28l13 15Z"/>
        <path fill="#392a42" d="M32 106h6v9h-6Zm17 0h8v18h-8Z"/>
      </g>
      <path fill="#eca441" d="M329 181q64-54 156-39l115-19v97H410Z"/>
      <path fill="#f37143" d="m298 220 58-52 78-19-33 23 69-14-34 34 164-51v79Z"/>
      <path fill="#bf4541" d="m333 220 45-35-10 22 58-24-22 29 91-18-36 26Z"/>
      <path fill="#114f50" d="M390 220q57-45 119-45 17-39 91-45v90Z"/>
      <g fill="#153941">
        <use href="#pine" transform="translate(554 219) scale(.72)"/>
        <use href="#pine" transform="translate(579 224) scale(1.14)"/>
        <path d="M450 220q75-33 150-39v39Z"/>
      </g>
    </svg>
    <svg aria-hidden="true" className="absolute inset-0 h-full w-full mix-blend-multiply">
      <rect width="100%" height="100%" filter="url(#paper)" opacity=".16"/>
    </svg>
    </>
  );
}
