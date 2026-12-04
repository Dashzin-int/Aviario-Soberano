import { useId, useState } from 'react'

import { PHOTOS, type Art, type Product } from '../content'
import { cx } from '../lib/cx'

/**
 * Packshot for a product. A photo from PHOTOS.products wins when one is set;
 * otherwise an SVG stand-in drawn from the product's `art` recipe, so the
 * catalogue never shows a broken image.
 */
export function ProductArt({ product, className }: { product: Product; className?: string }) {
  const photo = product.photo ?? PHOTOS.products[product.slug]
  const [broken, setBroken] = useState(false)
  // A missing photo file falls back to the drawn packshot instead of a broken image.
  if (photo && !broken) return <img src={photo} alt="" width={720} height={720} loading="lazy" decoding="async" onError={() => setBroken(true)} className={cx('h-full w-full object-contain', className)} />
  return <Packshot art={product.art} label={product.name} className={className} />
}

export function Packshot({ art, label, className }: { art: Art; label: string; className?: string }) {
  const raw = useId().replace(/:/g, '')
  const id = (s: string) => `${raw}-${s}`
  return (
    <svg viewBox="0 0 200 200" className={cx('h-full w-full', className)} aria-hidden>
      <defs>
        <linearGradient id={id('shade')} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.16" />
          <stop offset="0.22" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.14" />
        </linearGradient>
        <radialGradient id={id('shadow')}>
          <stop offset="0" stopColor="#3a2c1a" stopOpacity="0.22" />
          <stop offset="1" stopColor="#3a2c1a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="181" rx="64" ry="8" fill={`url(#${id('shadow')})`} />
      {art.kind === 'bag' && <Bag art={art} id={id} />}
      {art.kind === 'cage' && <Cage art={art} id={id} />}
      {art.kind === 'combo' && <Combo art={art} id={id} />}
      {art.kind === 'bowl' && <Bowl art={art} id={id} />}
      {art.kind === 'toy' && <Toy art={art} id={id} />}
      <title>{label}</title>
    </svg>
  )
}

type P = { art: Art; id: (s: string) => string }

function Bag({ art, id }: P) {
  return (
    <g>
      {/* folded top */}
      <path d="M60 52 L70 34 h60 l10 18z" fill={art.cap} />
      <path d="M70 34 h60 l-4 8 h-52z" fill="#000" opacity="0.14" />
      {/* body */}
      <path d="M60 52 h80 v112 q0 8 -8 8 h-64 q-8 0 -8 -8z" fill={art.body ?? art.fill} />
      <path d="M60 52 h80 v112 q0 8 -8 8 h-64 q-8 0 -8 -8z" fill={`url(#${id('shade')})`} />
      {/* label */}
      <rect x="60" y="84" width="80" height="46" fill={art.fill} />
      <text x="100" y="101" textAnchor="middle" fontSize="7" fontWeight="700" letterSpacing="1.6" fill="#17140f" fontFamily="Outfit, sans-serif">
        AVIÁRIO
      </text>
      <text x="100" y="112" textAnchor="middle" fontSize="5.4" fontWeight="600" letterSpacing="1.2" fill="#17140f" fontFamily="Outfit, sans-serif">
        SOBERANO
      </text>
      <rect x="82" y="118" width="36" height="2.4" rx="1.2" fill="#fff" opacity="0.75" />
      {/* gusset */}
      <path d="M60 164 q40 8 80 0" stroke="#000" strokeOpacity="0.12" strokeWidth="2" fill="none" />
      {/* kibble */}
      {[0, 1, 2, 3, 4].map((i) => (
        <ellipse key={i} cx={72 + i * 14} cy={176 - (i % 2) * 2} rx="4.4" ry="3.2" fill={art.cap} opacity="0.8" />
      ))}
      <rect x="60" y="52" width="80" height="120" rx="3" fill="none" stroke="#000" strokeOpacity="0.08" />
    </g>
  )
}

function Cage({ art }: P) {
  return (
    <g>
      {/* handle */}
      <path d="M88 42 q12 -20 24 0" stroke={art.cap} strokeWidth="5" fill="none" strokeLinecap="round" />
      {/* dome */}
      <path d="M52 152 V92 q0 -46 48 -46 t48 46 v60" fill={art.body ?? '#f4efe6'} fillOpacity="0.5" />
      <path d="M52 152 V92 q0 -46 48 -46 t48 46 v60" fill="none" stroke={art.cap} strokeWidth="4" />
      {/* bars */}
      {[66, 80, 94, 108, 122, 136].map((x) => (
        <path key={x} d={`M${x} 56 V152`} stroke={art.cap} strokeWidth="1.6" opacity="0.7" />
      ))}
      <path d="M52 78 H148" stroke={art.cap} strokeWidth="1.6" opacity="0.7" />
      <path d="M52 116 H148" stroke={art.cap} strokeWidth="1.6" opacity="0.7" />
      {/* bird */}
      <g>
        <ellipse cx="88" cy="102" rx="13" ry="17" fill={art.fill} transform="rotate(-12 88 102)" />
        <circle cx="96" cy="82" r="8.5" fill={art.fill} />
        <path d="M96 73 q2 -10 7 -11 q-1 6 0 11z" fill={art.fill} />
        <circle cx="99" cy="81" r="1.5" fill="#17140f" />
        <path d="M104 84 l7 3 -7 3z" fill="#d9822b" />
        <path d="M86 118 q6 10 0 16" stroke={art.cap} strokeWidth="2" fill="none" />
      </g>
      {/* perch */}
      <path d="M58 128 H142" stroke="#a5733d" strokeWidth="5" strokeLinecap="round" />
      {/* tray */}
      <rect x="46" y="150" width="108" height="20" rx="6" fill={art.cap} />
      <rect x="52" y="150" width="96" height="7" rx="3" fill="#fff" opacity="0.22" />
      {/* bowls */}
      <path d="M62 114 h16 q-2 10 -8 10 t-8 -10z" fill="#c9cdc7" />
      <path d="M122 114 h16 q-2 10 -8 10 t-8 -10z" fill="#c9cdc7" />
    </g>
  )
}

function Combo({ art, id }: P) {
  return (
    <g>
      {/* bag behind */}
      <path d="M72 46 h40 v54 H72z" fill={art.body ?? art.fill} />
      <rect x="72" y="62" width="40" height="15" fill={art.cap} opacity="0.75" />
      <path d="M72 46 l8 -10 h24 l8 10z" fill={art.body ?? art.fill} />
      {/* box */}
      <path d="M42 104 h92 v70 h-92z" fill={art.fill} />
      <path d="M42 104 l18 -16 h92 l-18 16z" fill="#fff" opacity="0.3" />
      <path d="M134 104 l18 -16 v70 l-18 16z" fill={art.cap} opacity="0.35" />
      <rect x="42" y="124" width="92" height="30" fill={art.cap} />
      <text x="88" y="137" textAnchor="middle" fontSize="8" fontWeight="700" letterSpacing="2.4" fill="#fff" fontFamily="Outfit, sans-serif">
        COMBO
      </text>
      <text x="88" y="147" textAnchor="middle" fontSize="4.6" letterSpacing="1.2" fill="#fff" opacity="0.85" fontFamily="Outfit, sans-serif">
        AVIÁRIO SOBERANO
      </text>
      <path d="M110 112 h16 v46 h-16z" fill="#fff" opacity="0.18" />
      <circle cx="118" cy="100" r="13" fill="#fff" opacity="0.55" />
      <path d="M42 104 h92 v70 h-92z" fill={`url(#${id('shade')})`} />
    </g>
  )
}

function Bowl({ art, id }: P) {
  return (
    <g>
      {/* tray */}
      <ellipse cx="100" cy="164" rx="62" ry="12" fill={art.cap} opacity="0.55" />
      {/* bowl body */}
      <path d="M42 108 h116 q-6 54 -58 54 t-58 -54z" fill={art.body ?? art.fill} />
      <path d="M42 108 h116 q-2 14 -16 20 H58 q-14 -6 -16 -20z" fill="#fff" opacity="0.45" />
      <ellipse cx="100" cy="108" rx="58" ry="14" fill={art.fill} />
      <ellipse cx="100" cy="108" rx="50" ry="10" fill={art.cap} opacity="0.35" />
      {/* kibble */}
      {[
        [76, 106], [88, 110], [100, 104], [112, 110], [124, 106], [94, 114], [106, 114],
      ].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="3.2" ry="2.2" fill="#f7e6c2" opacity="0.9" />
      ))}
      <path d="M42 108 h116 q-6 54 -58 54 t-58 -54z" fill={`url(#${id('shade')})`} />
      <path d="M42 108 h116" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.5" />
    </g>
  )
}

function Toy({ art, id }: P) {
  return (
    <g>
      <path d="M100 18 v34" stroke={art.cap} strokeWidth="3" strokeLinecap="round" />
      <circle cx="100" cy="30" r="5" fill="none" stroke={art.cap} strokeWidth="2.5" />
      <circle cx="100" cy="112" r="38" fill={art.fill} />
      <circle cx="100" cy="112" r="38" fill={`url(#${id('shade')})`} />
      {[-24, -12, 0, 12, 24].map((o) => (
        <path key={o} d={`M${66} ${100 + o} a38 38 0 0 1 68 0`} transform={`rotate(${o} 100 112)`} fill="none" stroke={art.cap} strokeWidth="2" opacity="0.5" />
      ))}
      <path d="M88 140 q-8 22 2 32" stroke={art.cap} strokeWidth="2.5" fill="none" />
      <path d="M100 144 q0 24 6 34" stroke={art.cap} strokeWidth="2.5" fill="none" />
      <path d="M112 140 q8 22 0 32" stroke={art.cap} strokeWidth="2.5" fill="none" />
      {[
        { d: 'M88 172 q6 -20 18 -22 q6 16 -4 24z', fill: '#e2b25e' },
        { d: 'M100 176 q12 -18 22 -16 q0 16 -12 22z', fill: '#d98a2b' },
        { d: 'M108 170 q-2 -20 10 -26 q10 12 0 26z', fill: '#c9741f' },
      ].map((feather, i) => (
        <path key={i} d={feather.d} fill={feather.fill} />
      ))}
      <circle cx="100" cy="112" r="10" fill="#fff" opacity="0.25" />
    </g>
  )
}
