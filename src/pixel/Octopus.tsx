import { useProgress } from '../progress/ProgressContext'
import type { Theme } from '../theme/themes'
import { COSTUMES } from './costumes'
import { PixelCells } from './Pixel'

export type Mood = 'idle' | 'happy' | 'sad'

const BODY = [
  '......OOOOOOOO......',
  '....OOPPPPPPPPOO....',
  '...OPPLLPPPPPPPPO...',
  '..OPPLLPPPPPPPPPPO..',
  '..OPPLPPPPPPPPPPPO..',
  '.OPPPPPPPPPPPPPPPPO.',
  '.OPPPPPPPPPPPPPPPPO.',
  '.OPPPPPPPPPPPPPPPPO.',
  '.OPPPPPPPPPPPPPPPPO.',
  '.OPPPPPPPPPPPPPPPPO.',
  '.OPPPPPPPPPPPPPPPPO.',
  '..OPPPPPPPPPPPPPPO..',
  '.OPPDPPPDPPDPPPDPPO.',
  'OPPDOPPDOPPODPPODPPO',
  'OPPOOPPOOPPOOPPOOPPO',
  '.OO..OO..OO..OO..OO.',
]

const BLANK = '.'.repeat(20)
const from = (y: number, ...rows: string[]) => [...Array<string>(y).fill(BLANK), ...rows]

const FACES: Record<Mood, string[]> = {
  idle: from(5,
    '.....WEE....WEE.....',
    '.....EEE....EEE.....',
    '.....EEE....EEE.....',
    '.....EEW....EEW.....',
    '...CC...M..M...CC...',
    '.........MM.........',
  ),
  happy: from(6,
    '......E......E......',
    '.....E.E....E.E.....',
    '........MMMM........',
    '...CC...MRRM...CC...',
    '.........MM.........',
  ),
  sad: from(3,
    '......EE....EE......',
    '....EE........EE....',
    '....................',
    '.....WEE....WEE.....',
    '.....EEE....EEE.....',
    '.....EEE....EEE.....',
    '.....T...MM.........',
    '.....T..M..M........',
  ),
}

/**
 * Mascot của web. Thêm tâm trạng mới bằng cách thêm một khuôn mặt vào FACES.
 * standing: bỏ chỗ ngồi (ốc quế) để đi lại trên bản đồ.
 * Mỗi ô luôn rộng bằng --px, nên đội mũ hay ngồi ốc quế thì thân vẫn giữ nguyên cỡ.
 */
export function Octopus({ mood = 'idle', theme, className = '', standing = false }: { mood?: Mood; theme?: Theme; className?: string; standing?: boolean }) {
  const { data } = useProgress()
  const { seat, skin, props = [] } = COSTUMES[theme ?? data.theme] ?? {}
  const body = { x: 0, y: 0, rows: BODY }
  const face = { x: 0, y: 0, rows: FACES[mood] }
  const layers = [standing ? undefined : seat, body, skin, face, ...props].filter((l) => l !== undefined)
  const left = Math.min(...layers.map((b) => b.x))
  const top = Math.min(...layers.map((b) => b.y))
  const width = Math.max(...layers.map((b) => b.x + b.rows[0]!.length)) - left
  const height = Math.max(...layers.map((b) => b.y + b.rows.length)) - top
  return (
    <svg
      className={`octopus ${mood} ${className}`}
      style={{ width: `calc(var(--px) * ${width})`, height: `calc(var(--px) * ${height})` }}
      viewBox={`${left} ${top} ${width} ${height}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {layers.map((l, i) => (
        <g key={i} transform={`translate(${l.x} ${l.y})`}><PixelCells rows={l.rows} /></g>
      ))}
    </svg>
  )
}
