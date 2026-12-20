import React from 'react'

interface ScreenDamageProps {
  phaseIndex: number
}

interface DamagePatch {
  id: string
  halo: string
  core: string
  impact?: boolean
}

interface Fracture {
  id: string
  path: string
}

const PHASE_ONE_PATCHES: DamagePatch[] = [
  {
    id: 'phase-1-edge-blemish',
    halo: 'M1000 0 L982 0 L978 8 L985 14 L979 21 L989 28 L1000 25 Z',
    core: 'M1000 0 L987 0 L983 7 L989 12 L984 18 L993 22 L1000 19 Z',
    impact: true,
  },
]

const PHASE_TWO_PATCHES: DamagePatch[] = [
  ...PHASE_ONE_PATCHES,
  {
    id: 'phase-2-upper-left',
    halo: 'M0 0 L61 0 L67 9 L56 15 L70 23 L64 32 L52 35 L49 45 L35 48 L29 40 L18 44 L11 35 L0 39 Z',
    core: 'M0 0 L48 0 L52 8 L42 15 L53 22 L45 29 L34 30 L30 39 L21 34 L13 38 L8 28 L0 31 Z',
  },
  {
    id: 'phase-2-upper-right-spread',
    halo: 'M1000 0 L962 0 L956 12 L947 17 L951 26 L940 32 L946 43 L936 51 L942 60 L955 57 L964 68 L976 64 L982 75 L1000 70 Z',
    core: 'M1000 0 L974 0 L970 11 L959 16 L965 25 L954 32 L960 41 L952 50 L962 55 L971 50 L979 60 L989 54 L994 62 L1000 60 Z',
    impact: true,
  },
]

const PHASE_THREE_PATCHES: DamagePatch[] = [
  ...PHASE_TWO_PATCHES,
  {
    id: 'phase-3-upper-right-impact',
    halo: 'M1000 0 L906 0 L899 13 L881 18 L887 30 L870 39 L878 52 L856 61 L865 75 L849 87 L860 100 L841 112 L854 127 L840 140 L856 153 L847 168 L863 180 L886 174 L896 188 L917 179 L932 193 L952 184 L967 197 L982 187 L1000 194 Z',
    core: 'M1000 0 L923 0 L916 12 L897 17 L904 28 L887 36 L895 49 L875 58 L885 71 L869 83 L881 95 L863 107 L877 120 L866 133 L883 145 L875 158 L894 169 L907 163 L920 175 L940 166 L953 180 L972 169 L986 181 L1000 174 Z',
  },
  {
    id: 'phase-3-lower-left-impact',
    halo: 'M0 600 L0 472 L13 466 L19 449 L33 455 L42 437 L57 444 L69 426 L85 435 L99 422 L113 435 L130 426 L143 441 L160 435 L174 451 L193 447 L204 464 L222 462 L231 480 L217 493 L232 507 L215 520 L224 538 L204 548 L211 565 L189 569 L181 587 L160 581 L149 600 Z',
    core: 'M0 600 L0 495 L12 489 L19 471 L33 478 L43 459 L58 468 L71 450 L85 460 L100 448 L114 462 L130 454 L143 470 L160 464 L172 480 L190 476 L199 491 L213 490 L218 504 L204 516 L216 529 L197 539 L202 554 L180 558 L171 577 L151 570 L140 600 Z',
  },
  {
    id: 'phase-3-right-mid',
    halo: 'M1000 167 L979 176 L969 190 L953 186 L945 202 L930 198 L922 216 L907 220 L916 234 L901 246 L911 259 L899 274 L912 287 L904 302 L921 312 L916 329 L934 338 L951 328 L962 340 L978 329 L989 338 L1000 330 Z',
    core: 'M1000 188 L982 194 L972 207 L958 203 L949 219 L935 214 L930 229 L915 235 L925 246 L913 257 L923 268 L914 281 L927 291 L921 304 L938 313 L951 304 L964 315 L979 304 L991 313 L1000 307 Z',
  },
  {
    id: 'phase-3-left-branch',
    halo: 'M0 231 L30 222 L39 230 L55 220 L70 229 L83 218 L99 226 L114 214 L128 223 L143 216 L151 230 L139 241 L152 251 L138 262 L146 277 L130 284 L126 302 L107 300 L97 316 L81 307 L68 319 L54 305 L38 311 L31 294 L14 292 L18 276 L0 267 Z',
    core: 'M0 246 L27 237 L39 244 L55 235 L69 244 L83 233 L97 241 L111 231 L123 239 L136 234 L141 243 L130 253 L141 262 L128 271 L135 283 L119 290 L116 304 L101 299 L91 311 L78 302 L66 312 L54 299 L40 304 L33 289 L17 287 L20 273 L0 264 Z',
  },
]

const PHASE_FOUR_PATCHES: DamagePatch[] = [
  ...PHASE_THREE_PATCHES,
  {
    id: 'phase-4-upper-left-impact',
    halo: 'M0 0 L173 0 L180 12 L163 21 L178 32 L165 45 L183 55 L173 69 L188 82 L176 96 L194 107 L182 122 L198 135 L188 150 L207 164 L195 179 L211 193 L197 210 L179 207 L167 223 L151 214 L138 229 L122 216 L108 228 L94 213 L77 224 L65 209 L49 218 L39 200 L21 205 L17 187 L0 184 Z',
    core: 'M0 0 L143 0 L150 11 L136 20 L151 31 L138 44 L155 54 L145 68 L161 80 L149 94 L166 106 L153 120 L169 133 L158 147 L176 160 L164 175 L180 187 L166 202 L151 199 L139 214 L124 204 L111 219 L97 205 L82 216 L70 201 L55 212 L45 195 L29 200 L25 183 L0 180 Z',
  },
  {
    id: 'phase-4-lower-right-impact',
    halo: 'M1000 600 L839 600 L833 586 L851 577 L837 564 L851 551 L835 540 L847 526 L833 512 L846 497 L831 482 L847 468 L839 451 L858 442 L872 451 L888 439 L902 453 L918 443 L930 459 L947 451 L959 468 L978 463 L983 481 L1000 487 Z',
    core: 'M1000 600 L870 600 L864 587 L880 578 L867 566 L880 553 L865 542 L877 529 L863 515 L876 500 L862 486 L877 472 L870 457 L886 449 L899 459 L914 447 L926 461 L941 453 L952 469 L969 464 L974 482 L1000 489 Z',
  },
  {
    id: 'phase-4-lower-left-spread',
    halo: 'M0 414 L20 419 L28 435 L46 432 L55 450 L73 444 L83 462 L101 455 L112 474 L133 469 L143 486 L162 481 L170 499 L188 497 L196 516 L216 512 L225 530 L210 545 L224 561 L205 573 L210 590 L188 600 L0 600 Z',
    core: 'M0 440 L17 443 L26 458 L42 455 L51 472 L68 466 L77 483 L96 477 L106 494 L125 489 L135 505 L153 500 L162 517 L180 515 L188 532 L207 529 L213 542 L198 555 L210 569 L191 581 L196 593 L178 600 L0 600 Z',
  },
  {
    id: 'phase-4-right-edge-spread',
    halo: 'M1000 311 L983 319 L976 337 L960 333 L951 351 L934 346 L926 365 L909 361 L900 379 L884 376 L875 395 L859 388 L849 405 L835 398 L828 414 L813 405 L800 415 L789 401 L777 406 L768 389 L782 376 L772 360 L787 347 L778 331 L795 321 L790 304 L809 299 L815 282 L833 289 L844 273 L860 283 L875 268 L889 282 L907 273 L916 290 L935 283 L941 301 L961 298 L968 314 Z',
    core: 'M1000 333 L985 339 L978 355 L963 351 L954 367 L938 362 L931 379 L915 375 L906 391 L891 388 L883 405 L867 398 L857 413 L844 406 L837 420 L822 411 L812 419 L803 406 L791 410 L783 393 L795 381 L786 367 L800 355 L792 340 L808 331 L804 316 L821 311 L827 296 L843 302 L854 288 L868 298 L883 284 L896 298 L912 290 L921 306 L938 300 L944 316 L962 313 L969 328 Z',
  },
  {
    id: 'phase-4-upper-left-core',
    halo: 'M0 0 L53 0 L58 8 L48 15 L54 22 L43 29 L34 24 L27 32 L17 27 L10 33 L4 24 L0 26 Z',
    core: 'M0 0 L37 0 L41 7 L33 13 L39 19 L29 25 L22 19 L15 26 L8 21 L3 25 L0 18 Z',
    impact: true,
  },
  {
    id: 'phase-4-lower-right-core',
    halo: 'M1000 600 L947 600 L942 592 L952 585 L946 578 L957 571 L966 576 L973 568 L983 573 L990 567 L996 576 L1000 574 Z',
    core: 'M1000 600 L963 600 L959 593 L967 587 L961 581 L971 575 L978 581 L985 574 L992 579 L997 574 L1000 582 Z',
    impact: true,
  },
]

const PHASE_TWO_FRACTURES: Fracture[] = [
  {
    id: 'phase-2-upper-right',
    path: 'M992 8 C980 14 976 24 963 30 S949 43 937 49 M963 30 L969 42 L962 50 M947 42 L936 38 L929 30',
  },
  {
    id: 'phase-2-upper-left',
    path: 'M12 14 C24 20 27 30 39 34 L47 45 M27 30 L18 39',
  },
]

const PHASE_THREE_FRACTURES: Fracture[] = [
  ...PHASE_TWO_FRACTURES,
  {
    id: 'phase-3-upper-right',
    path: 'M941 51 C925 61 918 73 899 78 S879 91 865 104 M900 78 L908 91 L903 103 M882 89 L867 83',
  },
  {
    id: 'phase-3-lower-left',
    path: 'M18 584 C31 573 37 558 52 552 S68 538 78 522 M52 552 L45 537 L49 525 M65 541 L80 548',
  },
  {
    id: 'phase-3-right-mid',
    path: 'M992 245 C978 250 973 262 958 267 L944 283 M973 262 L983 275 M958 267 L952 254',
  },
]

const PHASE_FOUR_FRACTURES: Fracture[] = [
  ...PHASE_THREE_FRACTURES,
  {
    id: 'phase-4-upper-left',
    path: 'M43 40 C57 46 64 58 79 63 L91 77 M64 58 L58 73 L47 80 M79 63 L91 54',
  },
  {
    id: 'phase-4-upper-right-branch',
    path: 'M866 104 C850 112 844 125 827 130 L813 145 M844 125 L850 140 M827 130 L815 121',
  },
  {
    id: 'phase-4-lower-right',
    path: 'M984 568 C968 561 962 548 947 541 L931 526 M962 548 L968 533 L980 525 M947 541 L936 552',
  },
  {
    id: 'phase-4-left-edge',
    path: 'M27 285 C40 279 46 267 60 262 L74 249 M46 267 L41 253 M60 262 L70 272',
  },
]

const PATCHES_BY_PHASE = [
  [],
  PHASE_ONE_PATCHES,
  PHASE_TWO_PATCHES,
  PHASE_THREE_PATCHES,
  PHASE_FOUR_PATCHES,
] as const

const FRACTURES_BY_PHASE = [
  [],
  [],
  PHASE_TWO_FRACTURES,
  PHASE_THREE_FRACTURES,
  PHASE_FOUR_FRACTURES,
] as const

export const ScreenDamage: React.FC<ScreenDamageProps> = ({ phaseIndex }) => {
  const phase = Math.max(0, Math.min(PATCHES_BY_PHASE.length - 1, phaseIndex))
  const patches = PATCHES_BY_PHASE[phase]
  const fractures = FRACTURES_BY_PHASE[phase]

  if (patches.length === 0) return null

  return (
    <div
      className="screen-damage"
      data-screen-damage
      data-phase={phase}
      aria-hidden="true"
    >
      <svg
        className="screen-damage__svg"
        viewBox="0 0 1000 600"
        preserveAspectRatio="none"
        focusable="false"
      >
        <defs>
          <linearGradient id="lcd-bleed-halo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#383047" stopOpacity="0.76" />
            <stop offset="0.44" stopColor="#1c1c2b" stopOpacity="0.82" />
            <stop offset="1" stopColor="#090b13" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id="lcd-bleed-core" x1="0.12" y1="0" x2="0.84" y2="1">
            <stop offset="0" stopColor="#191722" />
            <stop offset="0.48" stopColor="#050608" />
            <stop offset="1" stopColor="#0d1018" />
          </linearGradient>
          <filter
            id="lcd-bleed-soft-edge"
            x="-25%"
            y="-25%"
            width="150%"
            height="150%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation="4.5" />
          </filter>
        </defs>

        <g className="screen-damage__bleeds">
          {patches.map((patch, index) => (
            <g
              key={patch.id}
              className={`screen-damage__bleed${patch.impact ? ' screen-damage__bleed--impact' : ''}`}
              style={{ animationDelay: `${Math.min(index * 38, 430)}ms` }}
            >
              <path
                className="screen-damage__halo"
                d={patch.halo}
                fill="url(#lcd-bleed-halo)"
                filter="url(#lcd-bleed-soft-edge)"
              />
              <path
                className="screen-damage__core"
                d={patch.core}
                fill="url(#lcd-bleed-core)"
              />
            </g>
          ))}
        </g>

        <g className="screen-damage__fracture-edges">
          {fractures.map((fracture, index) => (
            <path
              key={`${fracture.id}-edge`}
              d={fracture.path}
              pathLength="1"
              style={{ animationDelay: `${Math.min(index * 46, 300)}ms` }}
            />
          ))}
        </g>
        <g className="screen-damage__fracture-highlights">
          {fractures.map((fracture, index) => (
            <path
              key={`${fracture.id}-highlight`}
              d={fracture.path}
              pathLength="1"
              style={{ animationDelay: `${Math.min(index * 46, 300)}ms` }}
            />
          ))}
        </g>
      </svg>
    </div>
  )
}
