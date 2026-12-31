import dialogue from './program-dialogue.webp'
import dialogueSmall from './program-dialogue-sm.webp'
import bridge from './program-bridge.webp'
import bridgeSmall from './program-bridge-sm.webp'
import './program.css'

const illustrations = {
  dialogue: {
    src: dialogue,
    small: dialogueSmall,
    width: 1200,
    height: 800,
    alt: 'Мужчина и женщина внимательно слушают друг друга',
  },
  bridge: {
    src: bridge,
    small: bridgeSmall,
    width: 1024,
    height: 1536,
    alt: 'Два человека идут навстречу друг другу по мосту',
  },
}

export function ProgramArt({
  scene,
  priority = false,
}: {
  scene: keyof typeof illustrations
  priority?: boolean
}) {
  const { src, small, width, height, alt } = illustrations[scene]
  return (
    <img
      className="programArt"
      src={src}
      srcSet={small + ' 560w, ' + src + ' ' + width + 'w'}
      sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1440px) 40vw, 560px"
      width={width}
      height={height}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
    />
  )
}
