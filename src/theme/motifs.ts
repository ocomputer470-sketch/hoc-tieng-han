import type { Theme } from './themes'

const STRAWBERRY = [
  '..gg.gg..',
  '...ggg...',
  '.rrrgrrr.',
  'rrwrrrwrr',
  'rrrrwrrrr',
  '.rwrrrwr.',
  '..rrwrr..',
  '...rrr...',
  '....r....',
]
const ORANGE = [
  '....gg...',
  '...gg....',
  '..ooooo..',
  '.oyooooo.',
  'oyooooooo',
  'ooooooooo',
  'ooooooooo',
  '.ooooooo.',
  '..ooooo..',
]
const GRAPE = [
  '....gg...',
  '...g.....',
  'vkvkvkvk.',
  'kkkkkkkk.',
  '.vkvkvk..',
  '.kkkkkk..',
  '..vkvk...',
  '..kkkk...',
  '...vk....',
]
const KIWI = [
  '..sssss..',
  '.sgggggs.',
  'sgEgggEgs',
  'sggwwwggs',
  'sgEwwwEgs',
  'sggwwwggs',
  'sgEgggEgs',
  '.sgggggs.',
  '..sssss..',
]

/** Hoa văn nền và biểu tượng của từng chủ đề. */
export const MOTIFS: Record<Theme, string[][]> = {
  // Lá cây
  wood: [[
    '......ggg',
    '....ggggg',
    '..gggggng',
    '.gggggng.',
    '.ggggngg.',
    'ggggnggg.',
    '.ggnggg..',
    '..nggg...',
    '.n.......',
  ]],
  // Bong bóng
  sea: [[
    '..TTTT...',
    '.T....T..',
    'T.WW...T.',
    'T.W....T.',
    'T......T.',
    'T......T.',
    '.T....T..',
    '..TTTT.TT',
    '.......TT',
  ]],
  // Trái tim
  pink: [[
    '.........',
    '.RR...RR.',
    'RLLR.RRRR',
    'RLRRRRRRR',
    'RRRRRRRRR',
    '.RRRRRRR.',
    '..RRRRR..',
    '...RRR...',
    '....R....',
  ]],
  // Cỏ bốn lá
  mint: [[
    '.gg...gg.',
    'gggg.gggg',
    'gggggggg.',
    '..ggggg..',
    '...ggg...',
    '..ggggg..',
    'gggggggg.',
    'gggg.gggg',
    '.gg.g.gg.',
  ]],
  // Hoa vanilla
  vanilla: [[
    '...sss...',
    '..swwws..',
    '.sswwwss.',
    'swwwywwws',
    'swwyyywws',
    'swwwywwws',
    '.sswwwss.',
    '..swwws..',
    '...sss...',
  ]],
  // Ong
  honey: [[
    '...TT.TT..',
    '..TTT.TTT.',
    '..TTT.TTT.',
    '.yyEEyyEE.',
    'yyyEEyyEEy',
    'yEyEEyyEEE',
    'yyyEEyyEEy',
    '.yyEEyyEE.',
    '..........',
  ]],
  fruit: [STRAWBERRY, ORANGE, KIWI, GRAPE],
}
