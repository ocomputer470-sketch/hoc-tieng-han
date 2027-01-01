/** Bảng màu chung của mọi hình pixel. X lấy màu chữ xung quanh, dấu chấm là trong suốt.
    Màu bạch tuộc (O P L D C M) đổi theo chủ đề. */
const COLORS: Record<string, string> = {
  X: 'currentColor',
  O: 'var(--oct-edge)', P: 'var(--oct-body)', L: 'var(--oct-light)', D: 'var(--oct-shade)', C: 'var(--oct-cheek)', M: 'var(--oct-mouth)',
  E: '#3b1a2b', W: '#ffffff', R: '#ff5c7a', T: '#8fe3ff',
  y: '#ffd84d', o: '#f08a24', r: '#e4573d', d: '#8f2f28', b: '#4bb4e6', n: '#2572a8',
  g: '#7ed37a', v: '#c79bf2', k: '#7a52b3', w: '#fff3d9', s: '#d9b48a',
  a: '#c3cbe0', q: '#6f7596',
  f: '#3f8f4d', j: '#f0b400', z: '#cf6612', c: '#e3a355', x: '#bd7730', u: '#7a4518',
}

/** Vẽ hình từ các dòng ký tự, mỗi ký tự là một ô màu. */
export function Pixel({ rows, className }: { rows: string[]; className?: string }) {
  const width = Math.max(...rows.map((r) => r.length))
  return (
    <svg className={className} viewBox={`0 0 ${width} ${rows.length}`} shapeRendering="crispEdges" aria-hidden="true">
      <PixelCells rows={rows} />
    </svg>
  )
}

export function PixelCells({ rows }: { rows: string[] }) {
  return rows.flatMap((row, y) =>
    [...row.matchAll(/([^.])\1*/g)].map((run) => (
      <rect key={`${run.index}-${y}`} x={run.index} y={y} width={run[0].length} height={1} style={{ fill: COLORS[run[1]!] }} />
    )),
  )
}
