import { socials } from '../content'
import { cx } from '../lib/cx'

/** lucide-react no longer ships brand icons, so the two marks live here. */
function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </svg>
  )
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  )
}

/** Instagram and Facebook pills, used on the home, contact page and footer. */
export function SocialLinks({ className, tone = 'light' }: { className?: string; tone?: 'light' | 'dark' }) {
  return (
    <div className={cx('flex flex-wrap gap-2', className)}>
      {socials.map((s) => {
        const Icon = s.icon === 'instagram' ? InstagramIcon : FacebookIcon
        return (
          <a
            key={s.label}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${s.label} do Aviário Soberano`}
            className={cx(
              'inline-flex min-h-10 items-center gap-2 rounded-pill border px-4 text-[14px] font-medium transition-colors',
              tone === 'dark'
                ? 'border-white/25 text-white/75 hover:border-white/60 hover:text-white'
                : 'border-line-strong text-ink-2 hover:border-ink hover:text-ink',
            )}
          >
            <Icon className="size-4" />
            {s.value}
          </a>
        )
      })}
    </div>
  )
}
