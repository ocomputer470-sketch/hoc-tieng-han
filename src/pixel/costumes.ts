import type { Theme } from '../theme/themes'

/** Một lớp hình đặt lên bạch tuộc. Ô (0, 0) là góc trên bên trái của thân, số âm là phía trên đầu. */
interface Layer {
  x: number
  y: number
  rows: string[]
}

interface Costume {
  /** Nằm sau lưng bạch tuộc, như ốc quế */
  seat?: Layer
  /** Nằm dưới nét mặt, như sọc ong */
  skin?: Layer
  /** Nằm trên cùng, như mũ */
  props?: Layer[]
}

const mirror = (half: string) => half + [...half].reverse().join('')

/** Trang phục của bạch tuộc theo chủ đề. Màu da nằm trong theme/themes.css. */
export const COSTUMES: Partial<Record<Theme, Costume>> = {
  // Sọc và râu ong
  honey: {
    skin: {
      x: 0,
      y: 2,
      rows: [
        '....OOOOOOOOOOOO....',
        '...OOOOOOOOOOOOOO...',
        '....................',
        '....................',
        '..OO............OO..',
        '..OO............OO..',
        '....................',
        '....................',
        '....................',
        '...OOOOOOOOOOOOOO...',
        '..OOOOOOOOOOOOOOOO..',
      ],
    },
    props: [{
      x: 0,
      y: -3,
      rows: [
        '....OO........OO....',
        '....OOO......OOO....',
        '......O......O......',
      ],
    }],
  },
  // Quả quýt lớn
  fruit: {
    props: [{
      x: 0,
      y: -9,
      rows: [
        '..........ff........',
        '.........fgggf......',
        '......oooffooo......',
        '.....oyyooooooo.....',
        '....oyyooooooooo....',
        '....oyoooooooooz....',
        '....oooooooooooz....',
        '....oooooooooozz....',
        '.....oooooooozz.....',
        '......zzzzzzzz......',
      ],
    }],
  },
  // Lát chanh vàng
  mint: {
    props: [{
      x: 9,
      y: -7,
      rows: [
        '...jjjjj...',
        '..jWWWWWj..',
        '.jWyyWyyWj.',
        'jWWyyWyyWWj',
        'jWyWyWyWyWj',
        'jWyyWWWyyWj',
        'jWyWyWyWyWj',
        'jWWyyWyyWWj',
        '.jWyyWyyWj.',
        '..jWWWWWj..',
        '...jjjjj...',
      ],
    }],
  },
  // Ngồi trên ốc quế, đầu có lá bạc hà. Ốc quế ở phía sau để không che xúc tu.
  vanilla: {
    seat: {
      x: 0,
      y: 13,
      rows: [
        '..uccccccc',
        '..uccccccc',
        '..uccccccc',
        '...uuuuuuu',
        '....uxcccx',
        '....ucxcxc',
        '.....ucxcc',
        '.....uxcxc',
        '......uccx',
        '......ucxc',
        '.......uxc',
        '........uc',
        '.........u',
      ].map(mirror),
    },
    props: [{
      x: 0,
      y: -4,
      rows: [
        '....ff........ff....',
        '....fggf....fggf....',
        '.....fgggffgggf.....',
        '......ffggggff......',
        '.........ff.........',
      ],
    }],
  },
}
