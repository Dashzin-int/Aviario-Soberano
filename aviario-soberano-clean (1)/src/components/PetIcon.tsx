type PetArt = { src: string; width: number; height: number }

/** Silhuetas recortadas da própria arte do aviário, com a linha de chão. */
const ART: Record<string, PetArt> = {
  Cães: { src: '/images/pets/cao.png', width: 216, height: 251 },
  Gatos: { src: '/images/pets/gato.png', width: 170, height: 251 },
  Aves: { src: '/images/pets/ave.png', width: 235, height: 251 },
  Roedores: { src: '/images/pets/roedor.png', width: 248, height: 251 },
}

export function PetIcon({ animal, className }: { animal: string; className?: string }) {
  const art = ART[animal]
  if (!art) return null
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
