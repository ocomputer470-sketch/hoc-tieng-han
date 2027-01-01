import { Pixel } from '../pixel/Pixel'
import { ITEM_ICONS } from './icons'
import type { Item } from './items'

/** look: dark là chưa có công thức, chỉ thấy bóng. */
export function ItemIcon({ item, look = 'plain' }: { item: Item; look?: 'plain' | 'dark' | 'shiny' }) {
  return <span className={`item-icon ${look}`}><Pixel rows={ITEM_ICONS[item.id]!} /></span>
}
