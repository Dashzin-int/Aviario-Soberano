import { useId } from 'react'
import { Link } from 'react-router'

import { brand, PHOTOS } from '../content'
import { cx } from '../lib/cx'

/**
 * The shop logo. `full` draws the whole artwork (silhouettes + name) for the
 * footer; the default is the cropped silhouette mark next to the name, which
 * stays readable at header size.
 */
export function Logo({ withName = false, full = false, className }: { withName?: boolean; full?: boolean; className?: string }) {
  return (
    <Link to="/" aria-label={`${brand.name}, página inicial`} className={cx('inline-flex items-center gap-2.5', className)}>
      {full ? (
        <img src={PHOTOS.logo} alt="" width={176} height={176} className="w-40 rounded-[20px] object-cover shadow-card sm:w-44" />
      ) : (
        <>
          <img src={PHOTOS.logoMark} alt="" width={100} height={44} className="h-10 w-auto shrink-0 rounded-[12px] object-cover shadow-card sm:h-11" />
          {/* On phones the mark alone keeps the header inside the screen. */}
          {withName && <span className="hidden font-display text-[22px] font-semibold leading-none tracking-[-0.03em] text-ink sm:inline">Aviário Soberano</span>}
        </>
      )}
    </Link>
  )
}

/** A photo from PHOTOS, or the SVG illustration when that entry is empty. */
export function Photo({ src, alt = '', className, position = 'center', eager }: { src?: string; alt?: string; className?: string; position?: string; eager?: boolean }) {
  if (!src) return <HeroArt className={className} />
  return <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" className={cx('h-full w-full object-cover', className)} style={{ objectPosition: position }} />
}

/** Fallback hero: a cockatiel on a branch, drawn, for when PHOTOS.hero is empty. */
export function HeroArt({ className }: { className?: string }) {
  const raw = useId().replace(/:/g, '')
  const id = (s: string) => `${raw}-${s}`
  return (
    <div className={cx('pointer-events-none grid place-items-center', className)} aria-hidden>
      <svg viewBox="0 0 600 600" className="h-full w-full">
        <defs>
          <radialGradient id={id('glow')}>
            <stop offset="0" stopColor="#ffd9a8" stopOpacity="0.9" />
            <stop offset="1" stopColor="#ffb25e" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={id('wing')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#a9b98a" />
            <stop offset="1" stopColor="#6f8a5b" />
          </linearGradient>
        </defs>
        <circle cx="300" cy="280" r="250" fill={`url(#${id('glow')})`} />
        {/* branch */}
        <path d="M90 470 q140 -40 300 -18 q60 8 110 -18" stroke="#8a5a2b" strokeWidth="22" fill="none" strokeLinecap="round" />
        <path d="M90 470 q140 -40 300 -18 q60 8 110 -18" stroke="#a5733d" strokeWidth="10" fill="none" strokeLinecap="round" />
        {/* body */}
        <ellipse cx="320" cy="330" rx="88" ry="122" fill="#f2dc63" />
        <ellipse cx="330" cy="330" rx="66" ry="104" fill="#f7ea93" />
        {/* wing */}
        <path d="M300 260 q-64 40 -58 128 q6 62 44 96 q-30 -70 -6 -124 q16 -36 44 -62z" fill={`url(#${id('wing')})`} />
        <path d="M280 330 q-24 46 -8 92" stroke="#4f6440" strokeWidth="6" fill="none" opacity="0.6" />
        {/* tail */}
        <path d="M340 440 q10 70 -8 116 l34 -6 q8 -64 6 -108z" fill="#9fb37c" />
        {/* head */}
        <circle cx="318" cy="208" r="66" fill="#f6e07a" />
        <path d="M292 148 q-8 -54 18 -76 q6 34 18 62z" fill="#f2d54f" />
        <circle cx="296" cy="200" r="7" fill="#17140f" />
        <circle cx="294" cy="198" r="2.5" fill="#fff" />
        <ellipse cx="268" cy="222" rx="17" ry="13" fill="#e98a4d" />
        <path d="M270 218 q-26 -4 -36 8 q22 8 38 2z" fill="#c9a07d" />
        {/* feet */}
        <path d="M312 452 q-10 14 -2 24 M312 452 q6 14 16 20 M336 452 q-12 12 -6 24 M336 452 q8 12 20 18" stroke="#b98a6a" strokeWidth="7" fill="none" strokeLinecap="round" />
      </svg>
    </div>
  )
}
