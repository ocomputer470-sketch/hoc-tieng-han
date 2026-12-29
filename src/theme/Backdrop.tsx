import { PixelCells } from '../pixel/Pixel'
import { MOTIFS } from './motifs'
import type { Theme } from './themes'

const STEP = 48

/** Hoa văn pixel mờ sau lưng nội dung. */
export function Backdrop({ theme }: { theme: Theme }) {
  const motifs = MOTIFS[theme]
  const size = STEP * 2
  return (
    <svg className="backdrop" shapeRendering="crispEdges" aria-hidden="true">
      <pattern id="motif" width={size} height={size * 2} patternUnits="userSpaceOnUse" patternTransform="scale(2)">
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${10 + (i % 2) * STEP} ${10 + i * STEP})`}>
            <PixelCells rows={motifs[i % motifs.length]!} />
          </g>
        ))}
      </pattern>
      <rect width="100%" height="100%" fill="url(#motif)" />
    </svg>
  )
}
