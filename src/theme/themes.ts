/** ID được lưu cùng tiến độ, không đổi. Màu nằm trong themes.css. */
export const THEMES = ['wood', 'sea', 'pink', 'mint', 'vanilla', 'honey', 'fruit'] as const
export type Theme = (typeof THEMES)[number]
export const DEFAULT_THEME: Theme = 'wood'

export const isTheme = (x: unknown): x is Theme => THEMES.includes(x as Theme)
