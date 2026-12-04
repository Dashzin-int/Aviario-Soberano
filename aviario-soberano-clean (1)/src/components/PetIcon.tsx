import { pets } from '../lib/taxonomy'

/**
 * Silhueta do pet, recortada da própria arte do aviário. A lista de pets e as
 * artes ficam em src/lib/taxonomy.ts; pet sem arte mostra as iniciais.
 */
export function PetIcon({ animal, className }: { animal: string; className?: string }) {
  const art = pets.find((pet) => pet.name === animal)?.art
  if (!art) {
    return (
      <span
        aria-hidden
        className={`grid select-none place-items-center rounded-full bg-surface-2 font-display text-[20px] font-semibold uppercase text-ink-2 sm:text-[26px] ${className ?? ''}`}
      >
        {animal.slice(0, 2)}
      </span>
    )
  }
  return (
    <img
      src={art.src}
      alt=""
      aria-hidden
      width={art.width}
      height={art.height}
      draggable={false}
      className={`select-none ${className ?? ''}`}
    />
  )
}
