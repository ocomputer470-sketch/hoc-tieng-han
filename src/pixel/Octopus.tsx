import { Pixel, PixelCells } from './Pixel'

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

/** Mascot của web. Thêm tâm trạng mới bằng cách thêm một khuôn mặt vào FACES. */
export function Octopus({ mood = 'idle', className = '' }: { mood?: Mood; className?: string }) {
  return (
    <Pixel rows={BODY} className={`octopus ${mood} ${className}`}>
      <PixelCells rows={FACES[mood]} />
    </Pixel>
  )
}
