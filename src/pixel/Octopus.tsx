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
 * Mỗi ô luôn rộng bằng --px, nên đội mũ hay ngồi bát thì thân vẫn giữ nguyên cỡ.
 */
export function Octopus({ mood = 'idle', theme, className = '' }: { mood?: Mood; theme?: Theme; className?: string }) {
  const { data } = useProgress()
  const { skin, props = [] } = COSTUMES[theme ?? data.theme] ?? {}
  const boxes = [{ x: 0, y: 0, rows: BODY }, ...props]
  const left = Math.min(...boxes.map((b) => b.x))
  const top = Math.min(...boxes.map((b) => b.y))
  const width = Math.max(...boxes.map((b) => b.x + b.rows[0]!.length)) - left
  const height = Math.max(...boxes.map((b) => b.y + b.rows.length)) - top
  const layers = [boxes[0]!, ...(skin ? [skin] : []), { x: 0, y: 0, rows: FACES[mood] }, ...props]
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
