import { useState } from 'react'

import type { Pet } from '../lib/taxonomy'

/**
 * Foto do pet, cadastrada no painel (aba Pets). Sem foto, mostra as iniciais
 * do nome, para o corredor nunca ficar vazio.
 */
export function PetIcon({ pet, className }: { pet: Pet; className?: string }) {
  const [broken, setBroken] = useState(false)
  if (!pet.foto || broken) {
    return (
      <span
        aria-hidden
        className={`grid select-none place-items-center rounded-full bg-surface-2 font-display text-[20px] font-semibold uppercase text-ink-2 sm:text-[26px] ${className ?? ''}`}
      >
        {pet.name.slice(0, 2)}
      </span>
    )
  }
  return (
    <img
      src={pet.foto}
      alt=""
      aria-hidden
      draggable={false}
      onError={() => setBroken(true)}
      className={`select-none object-contain ${className ?? ''}`}
    />
  )
}
