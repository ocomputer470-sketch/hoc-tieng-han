// Vẽ ảnh nền bản đồ kiểu mực và màu nước. Chạy bằng ve.cjs để xuất ra file ảnh.
const Z = 2
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * R()
const hsh = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n) }
const ns = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = (t) => t * t * (3 - 2 * t), m = (p, q, t) => p + (q - p) * t; return m(m(hsh(a, b), hsh(a + 1, b), s(u)), m(hsh(a, b + 1), hsh(a + 1, b + 1), s(u)), s(v)) }
const fb = (x, y) => ns(x, y) * .53 + ns(x * 2.1, y * 2.1 + 9) * .27 + ns(x * 4.3 + 5, y * 4.3) * .13 + ns(x * 9, y * 9) * .07
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const INK = '#3d2a1c'
let g, L
const K = .84 // cỡ công trình so với mặt đất

function jag(a, b, amp, n = 4) { let p = [a, b]; for (let k = 0; k < n; k++) { const q = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const [u, v] = [p[i], p[i + 1]], d = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, o = (R() - .5) * amp * d; q.push([(u[0] + v[0]) / 2 - (v[1] - u[1]) / d * o, (u[1] + v[1]) / 2 + (v[0] - u[0]) / d * o], v) } p = q } return p }
const trace = (p, close) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); if (close) g.closePath() }
// Nét bút: đậm nhạt không đều
function pen(p, w = 1, c = INK, a = .9) { g.strokeStyle = c; g.lineCap = 'round'; g.lineJoin = 'round'; for (let i = 0; i < p.length - 1; i++) { g.globalAlpha = a * rr(.75, 1); g.lineWidth = w * rr(.65, 1.2); g.beginPath(); g.moveTo(...p[i]); g.lineTo(...p[i + 1]); g.stroke() } g.globalAlpha = 1 }
const spline = (at, n = 14) => { const o = [], q = (k) => at[cl(k, 0, at.length - 1)]; for (let k = 0; k < at.length - 1; k++) for (let i = 0; i < n; i++) { const u = i / n, [a, b, c, d] = [q(k - 1), q(k), q(k + 1), q(k + 2)]; o.push([0, 1].map((m) => .5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u * u + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u ** 3))) } o.push(at.at(-1)); return o }
// Hình tô màu có viền mực hơi run
function shp(p, fill, w = 1, sh) { const e = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; e.push(a, [(a[0] + b[0]) / 2 + rr(-.35, .35), (a[1] + b[1]) / 2 + rr(-.35, .35)]) } trace(e, 1); g.fillStyle = fill; g.fill(); if (sh) { g.save(); g.clip(); sh(); g.restore() } if (w) pen([...e, e[0]], w) }
const oval = (x, y, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const t = a0 + (a1 - a0) * i / n; return [x + Math.cos(t) * rx, y + Math.sin(t) * ry] })
const hatch = (x, y, w, h, n, c = INK, a = .35) => { for (let i = 0; i < n; i++) { const u = x + w * i / n; pen([[u, y], [u - h * .35, y + h]], .5, c, a) } }

/* Hình dạng tờ giấy */
function sheet() {
  const m = 20, { w, h } = L, p = []
  const side = (x0, y0, x1, y1, nx, ny) => { const len = Math.hypot(x1 - x0, y1 - y0); let cut = rr(70, 150); for (let d = 0; d < len; d += 4) { const t = d / len; let o = (fb((x0 + d) / 38 + nx * 9, y0 / 38 + ny * 7) - .5) * 13; if (d > cut) { p.push([x0 + (x1 - x0) * t + nx * rr(12, 20) , y0 + (y1 - y0) * t + ny * rr(12, 20)]); cut += rr(90, 210) } p.push([x0 + (x1 - x0) * t + nx * o, y0 + (y1 - y0) * t + ny * o]) } }
  side(m, m, w - m, m, 0, 1); side(w - m, m, w - m, h - m, -1, 0); side(w - m, h - m, m, h - m, 0, -1); side(m, h - m, m, m, 1, 0)
  return p
}

function ground() {
  const { w, h } = L, W = w * Z, H = h * Z, im = g.createImageData(W, H), mask = new Uint8Array(W * H)
  // Đất liền: đa giác có bờ gồ ghề, thêm các đảo
  const c2 = document.createElement('canvas'); c2.width = W; c2.height = H; const q = c2.getContext('2d', { willReadFrequently: true }); q.scale(Z, Z); q.fillStyle = '#fff'
  q.beginPath(); spline([...L.land, L.land[0]], 10).forEach((a, i) => i ? q.lineTo(...a) : q.moveTo(...a)); q.fill()
  for (const [x, y, a, b] of L.isles) { q.beginPath(); q.ellipse(x, y, a, b, 0, 0, 7); q.fill() }
  const raw = q.getImageData(0, 0, W, H).data
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / Z, v = y / Z, X = Math.round((u + (fb(u / 30, v / 30) - .5) * 30 + (fb(u / 7, v / 7) - .5) * 9) * Z), Y = Math.round((v + (fb(u / 30 + 50, v / 30) - .5) * 26 + (fb(u / 7 + 30, v / 7) - .5) * 9) * Z); mask[y * W + x] = X >= 0 && Y >= 0 && X < W && Y < H ? raw[(Y * W + X) * 4 + 3] > 127 : u > 30 && v > 30 && raw[(cl(Y, 0, H - 1) * W + cl(X, 0, W - 1)) * 4 + 3] > 127 }
  // Khoảng cách tới bờ
  const D = [1, 0].map((s) => { const d = new Float32Array(W * H); for (let i = 0; i < d.length; i++) d[i] = mask[i] === s ? 1e6 : 0; const f = (i, j, k) => { if (d[j] + k < d[i]) d[i] = d[j] + k }; for (let y = 1; y < H; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; f(i, i - 1, 1); f(i, i - W, 1); f(i, i - W - 1, 1.41); f(i, i - W + 1, 1.41) } for (let y = H - 2; y >= 0; y--) for (let x = W - 2; x > 0; x--) { const i = y * W + x; f(i, i + 1, 1); f(i, i + W, 1); f(i, i + W + 1, 1.41); f(i, i + W - 1, 1.41) } return d })
  const paper = hx('#fbedc2'), tan = hx('#e6b96c'), brown = hx('#a86c34'), olive = hx('#b4d455'), dark = hx('#8cba3c'), shoal = hx('#c8f4e6'), sea = hx('#62d0de'), deep = hx('#2fa5d2'), ink = hx(INK)
  const hue = ['#ffe08a', '#74c247', '#cbbfd0', '#ffb84a', '#ffb3a6', '#fbfdff', '#a99de0'].map(hx)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, u = x / Z, v = y / Z, e = Math.min(u, v, w - u, h - v) - 20, n = fb(u / 60, v / 60), n2 = fb(u / 14 + 70, v / 14), gr = hsh(x, y) - .5
    const base = mix(paper, tan, cl(ss(.5, .85, n) * .35 + (1 - ss(0, 60, e)) * .85)); let c = mix(base, brown, (1 - ss(-4, 16, e)) * .65)
    const fade = ss(6, 62, e + (n - .5) * 46)
    if (mask[i]) {
      const d = D[0][i] / Z; let l = mix(olive, dark, cl(ss(.42, .75, n2) * .55 + ss(.45, .8, n) * .35)), tot = 0, t = [0, 0, 0]
      L.spots.forEach(([a, b], k) => { const s = Math.exp(-(((u - a) / 98) ** 2 + ((v - b + 14) / 74) ** 2)); tot += s; t = t.map((z, j) => z + hue[k][j] * s) })
      if (tot > .001) l = mix(l, mix(t.map((z) => z / tot), l, .12 + n2 * .3), cl(tot * 1.3) * .93)
      l = mix(l, dark, (1 - ss(0, 9, d)) * .4)
      c = mix(c, l, .9 * fade * (.8 + n2 * .3)); c = mix(c, ink, (1 - ss(.5, 1.2, d)) * .9 * cl(.55 + fade))
    } else if (mask[i] === 0 && y > 9 * Z && [2, 4, 6, 8].some((k) => mask[i - k * Z * W])) {
      let k = 1; while (!mask[i - k * W]) k++; k /= Z; const st = ns(u / 2.2, v / 40) , r = mix(hx('#b08a58'), hx('#6d4a2b'), cl(k / 8 * .7 + (st > .6 ? .45 : 0)))
      c = mix(c, r, cl(.5 + fade)); c = mix(c, ink, Math.max(1 - ss(.7, 1.4, k), ss(7, 7.6, k)) * .9 * cl(.55 + fade))
    } else {
      const d = D[1][i] / Z, s = mix(shoal, mix(sea, deep, ss(.4, .72, n)), ss(2, 46, d + (n2 - .5) * 16))
      c = mix(c, s, .93 * fade * (.82 + n2 * .28)); c = mix(c, ink, (1 - ss(.8, 1.9, d)) * .92 * cl(.55 + fade))
      const wob = d + (fb(u / 9, v / 9) - .5) * 3
      for (const [r, a] of [[5, .5], [10, .34], [16, .2]]) c = mix(c, hx('#1f7fa3'), (1 - ss(.15, .75, Math.abs(wob - r))) * a * (ns(u / 11, v / 5 + r) > .38 ? 1 : 0) * fade)
    }
    const st = fb(u / 34 + 200, v / 34); if (st > .7) c = mix(c, tan, ss(.7, .72, st) * .16)
    im.data.set([c[0] + gr * 11, c[1] + gr * 11, c[2] + gr * 11, 255], i * 4)
  }
  const t = document.createElement('canvas'); t.width = W; t.height = H; t.getContext('2d').putImageData(im, 0, 0)
  L.isLand = (x, y, m = 0) => { const i = Math.round(y * Z) * W + Math.round(x * Z); return mask[i] && D[0][i] / Z > m }
  L.isSea = (x, y, m = 0) => { const i = Math.round(y * Z) * W + Math.round(x * Z); return !mask[i] && D[1][i] / Z > m }
  return t
}

function mountain(x, base, w, h, kind) {
  const [lite, mid, dk, top] = kind ? ['#eec27c', '#cc8f50', '#8a5630', '#ffe0a4'] : ['#d9d8e6', '#a6a5c2', '#5f5c80', '#ffffff']
  const p = [x + rr(-.08, .08) * w, base - h], l = jag(p, [x - w / 2, base], .32), r = jag(p, [x + w / 2, base], .32), sp = jag(p, [x + rr(-.02, .14) * w, base], .42)
  const fadeTo = (c, a = 1) => { const f = g.createLinearGradient(0, p[1], 0, base); const [q, s, t] = hx(c); f.addColorStop(0, `rgba(${q},${s},${t},${a})`); f.addColorStop(.72, `rgba(${q},${s},${t},${a})`); f.addColorStop(1, `rgba(${q},${s},${t},0)`); return f }
  trace([...l.slice().reverse(), ...r], 1); g.fillStyle = fadeTo(lite); g.fill()
  g.save(); g.clip()
  trace([...sp, ...r.slice().reverse()], 1); g.fillStyle = fadeTo(mid); g.fill()
  // Khe núi
  for (let k = 0; k < 7; k++) { const a = sp[Math.floor(rr(1, sp.length * .6))], s = k % 2 ? 1 : -1, b = [a[0] + s * rr(.12, .34) * w, Math.min(base, a[1] + rr(.3, .6) * h)], q = jag(a, b, .4, 3); trace([...q, [a[0] + s * w * .03, b[1]]], 1); g.fillStyle = fadeTo(s > 0 ? dk : mid, .42); g.fill(); pen(q, .7, INK, .6) }
  if (!kind || h > 50) { trace([p, ...l.slice(1, 6), [p[0] - w * .07, p[1] + h * .4], [p[0] - w * .02, p[1] + h * .24], [p[0] + w * .05, p[1] + h * .42], [p[0] + w * .09, p[1] + h * .26], ...r.slice(1, 6).reverse()], 1); g.fillStyle = top; g.globalAlpha = .9; g.fill(); g.globalAlpha = 1 }
  for (let k = 0; k < w * .62; k++) { const t = Math.sqrt(R()), a = r[Math.floor(t * (r.length - 1))], b = sp[Math.floor(t * (sp.length - 1))], m = rr(.05, 1), X = b[0] + (a[0] - b[0]) * m, len = rr(5, 15), al = .5 * (1 - ss(.72, 1, t)); pen([[X, a[1]], [X + len * .28, a[1] + len * .5], [X + len * .42, a[1] + len]], .55, INK, al) }
  for (let k = 0; k < w * .16; k++) { const t = R(), a = l[Math.floor(t * (l.length - 1))], b = sp[Math.floor(t * (sp.length - 1))], X = a[0] + (b[0] - a[0]) * rr(.1, .8), len = rr(4, 9); pen([[X, a[1]], [X - len * .5, a[1] + len]], .45, INK, .3 * (1 - t)) }
  g.restore(); pen(l.slice(0, l.length - 1), 1.15); pen(r.slice(0, r.length - 1), 1.35); pen(sp.slice(0, sp.length * .8), .9, INK, .75)
}

function volcano(x, y, w, h) {
  // Khói
  for (const [a, b, r] of [[2, -12, 8], [-5, -21, 10], [7, -25, 11], [-1, -36, 13], [14, -38, 10], [25, -44, 8]]) { const p = [], X = x + a, Y = y - h + b; for (let k = 0; k < 8; k++) { const t = k / 8 * 6.283; for (let j = -2; j <= 2; j++) p.push([X + Math.cos(t) * r * .7 + Math.cos(t + j * .5) * r * .34, Y + Math.sin(t) * r * .5 + Math.sin(t + j * .5) * r * .3]) } shp(p, '#efe6d2', .9, () => { g.fillStyle = 'rgba(120,95,70,.25)'; g.beginPath(); g.ellipse(X + r * .4, Y + r * .4, r * .9, r * .5, 0, 0, 7); g.fill() }) }
  const l = jag([x - w * .13, y - h], [x - w / 2, y], .22), r = jag([x + w * .13, y - h], [x + w / 2, y], .22), f = g.createLinearGradient(0, y - h, 0, y); f.addColorStop(0, '#8a5a40'); f.addColorStop(.75, '#7a5038'); f.addColorStop(1, 'rgba(122,80,56,0)')
  trace([...l.slice().reverse(), ...r], 1); g.fillStyle = f; g.fill(); g.save(); g.clip(); const f2 = g.createLinearGradient(0, y - h, 0, y); f2.addColorStop(0, 'rgba(50,30,24,.6)'); f2.addColorStop(.75, 'rgba(50,30,24,.45)'); f2.addColorStop(1, 'rgba(50,30,24,0)'); trace([[x + 2, y - h], ...jag([x + 2, y - h], [x + w * .1, y], .4, 3), ...r.slice().reverse()], 1); g.fillStyle = f2; g.fill()
  for (const [a, b, k] of [[-.07, -.26, .7], [.02, .04, .85], [.09, .27, .6]]) { const p = jag([x + a * w, y - h + 2], [x + b * w, y - h * (1 - k)], .4, 3); pen(p, 4.6, '#7a2415', 1); pen(p, 3, '#e2552b', 1); pen(p, 1.2, '#f7b84a', 1) }
  for (let k = 0; k < 16; k++) { const X = x + rr(-.4, .4) * w, Y = y - rr(.1, .7) * h; pen([[X, Y], [X + Math.sign(X - x) * 3, Y + 7]], .6, INK, .5) } g.restore()
  shp(oval(x, y - h, w * .13, 3.6), '#e2552b', 1.2); shp(oval(x, y - h + .5, w * .08, 1.8), '#f7b84a', 0); pen(l.slice(0, -1), 1.3); pen(r.slice(0, -1), 1.5)
}

function pine(x, y, s, [a, b]) {
  g.fillStyle = 'rgba(50,45,20,.2)'; g.beginPath(); g.ellipse(x + 3 * s, y, 6 * s, 1.8 * s, 0, 0, 7); g.fill()
  pen([[x, y], [x, y - 4 * s]], 1.3)
  const l = [[x, y - 20 * s]], r = [[x, y - 20 * s]]; for (let k = 1; k <= 5; k++) { const Y = y - 20 * s + k * 3.5 * s, k2 = k * 1.15 * s + .6; l.push([x - k2 - rr(0, .9), Y], [x - k2 * .6, Y - .5 * s]); r.push([x + k2 + rr(0, .9), Y], [x + k2 * .6, Y - .5 * s]) }
  const p = [...l, ...r.reverse()]; trace(p, 1); g.fillStyle = a; g.fill(); g.save(); g.clip(); g.fillStyle = b; g.fillRect(x + .3, y - 22 * s, 9 * s, 22 * s); for (let k = 0; k < 6; k++) { const Y = y - rr(3, 16) * s; pen([[x + .5, Y], [x + 4 * s, Y + 2.2]], .5, INK, .5) } g.restore(); pen([...p, p[0]], .75, INK, .85)
}
function oak(x, y, s, [a, b, c]) {
  g.fillStyle = 'rgba(50,45,20,.2)'; g.beginPath(); g.ellipse(x + 3 * s, y, 8 * s, 2 * s, 0, 0, 7); g.fill()
  pen([[x - .4, y], [x, y - 6 * s]], 1.8 * s); pen([[x, y - 4 * s], [x + 2.5 * s, y - 8 * s]], .8)
  const p = [], n = 9; for (let k = 0; k < n; k++) { const t = k / n * 6.283, X = x + Math.cos(t) * 6.4 * s, Y = y - 11 * s + Math.sin(t) * 4.8 * s; for (let j = -2; j <= 2; j++) { const q = t + j * .52; p.push([X + Math.cos(q) * 2.7 * s, Y + Math.sin(q) * 2.5 * s]) } }
  trace(p, 1); g.fillStyle = a; g.fill(); g.save(); g.clip(); g.fillStyle = b; g.beginPath(); g.ellipse(x + 3 * s, y - 7.5 * s, 8 * s, 5 * s, -.3, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(x - 3 * s, y - 14 * s, 3.6 * s, 2 * s, -.3, 0, 7); g.fill(); g.restore()
  for (let k = 0; k < 5; k++) { const X = x + rr(-3, 6) * s, Y = y - rr(6, 13) * s; pen(oval(X, Y, 1.7 * s, 1.2 * s, 0, 2.6, 5), .5, INK, .55) } pen([...p, p[0]], .75, INK, .85)
}
function palm(x, y, s) { const t = spline([[x, y], [x + 1.5 * s, y - 9 * s], [x + 5 * s, y - 19 * s]], 8); pen(t, 2.6 * s); pen(t, 1.5 * s, '#b58a55', 1); for (let k = 2; k < t.length; k += 2) pen([[t[k][0] - s, t[k][1]], [t[k][0] + s, t[k][1] - .5]], .5); const [X, Y] = t.at(-1); for (const [dx, dy] of [[-11, 3], [-9, -4], [-3, -8], [5, -7], [10, -2], [11, 5], [-6, 8]]) { const m = [X + dx * .55 * s, Y + (dy * .5 - 4) * s], e = [X + dx * s, Y + dy * s]; const up = spline([[X, Y], m, e], 6), dn = spline([e, [m[0], m[1] + 3.2 * s], [X, Y]], 6); trace([...up, ...dn], 1); g.fillStyle = dx > 0 ? '#3f9d48' : '#78c84f'; g.fill(); pen([...up, ...dn], .65) } }
function bare(x, y, s) { pen(jag([x, y], [x + 1, y - 9 * s], .3, 2), 1.7 * s); for (const [a, b, c, d] of [[1, -7, -5, -13], [1, -8, 6, -14], [1, -5, 6, -8], [-2, -10, -1, -16], [3, -11, 3, -17]]) pen(jag([x + a * s, y + b * s], [x + c * s, y + d * s], .4, 2), .9 * s) }

/* Công trình từng vùng */
const BUILD = [
  (x, y) => { palm(x - 34, y - 3, 1.5); const st = (a, b, d) => { shp([[a, b], [a + 1, b - 21], [a + 5, b - 24], [a + 18, b - 24], [a + 21, b - 20], [a + 21, b]], '#f3ead4', 1.1, () => { g.fillStyle = 'rgba(90,70,45,.3)'; g.fillRect(a + 16, b - 30, 9, 40); hatch(a + 14, b - 6, 8, 5, 4) }); d(a, b) }
    st(x - 14, y - 9, (a, b) => pen([[a + 5, b - 18], [a + 15, b - 18], [a + 14, b - 6]], 2.4, '#2f5f7a', 1)); st(x + 11, y - 9, (a, b) => { pen([[a + 8, b - 19], [a + 8, b - 5]], 2.4, '#d8402f', 1); pen([[a + 8, b - 12], [a + 14, b - 12]], 2.4, '#d8402f', 1) })
    const a = x + 34, b = y + 2; shp([[a - 11, b], [a - 11, b - 9], [a + 11, b - 9], [a + 11, b]], '#9a6536', 1.1, () => hatch(a - 9, b - 8, 22, 7, 7)); shp([...oval(a, b - 11, 11, 8, Math.PI, 2 * Math.PI, 8)], '#b97f45', 1.1); shp(oval(a, b - 10, 9, 2.6), '#f0c64a', .7); pen([[a - 5, b], [a - 5, b - 8]], 1.6, '#d6a63c', 1); pen([[a + 5, b], [a + 5, b - 8]], 1.6, '#d6a63c', 1) },
  (x, y) => { const m = (a, b, s, c, d) => { shp([[a - 9 * s, b], [a - 7.5 * s, b - 15 * s], [a + 7.5 * s, b - 15 * s], [a + 9 * s, b]], '#efe0bf', 1, () => { g.fillStyle = 'rgba(110,80,45,.3)'; g.fillRect(a + 3 * s, b - 20 * s, 9 * s, 24 * s) }); shp([[a - 4 * s, b], [a - 4 * s, b - 6 * s], [a - 1.5 * s, b - 9 * s], [a + 1 * s, b - 6 * s], [a + 1 * s, b]], '#7a4c2a', .9); shp(oval(a + 5 * s, b - 8 * s, 1.9 * s, 2.1 * s), '#ffdf6b', .7)
      const cap = [...oval(a, b - 14 * s, 17 * s, 17 * s, Math.PI, 2 * Math.PI, 14), [a + 10 * s, b - 12 * s], [a, b - 11.3 * s], [a - 10 * s, b - 12 * s]]; shp(cap, c, 1.2, () => { g.fillStyle = d; g.beginPath(); g.ellipse(a + 9 * s, b - 14 * s, 12 * s, 14 * s, .3, 0, 7); g.fill(); hatch(a + 6 * s, b - 20 * s, 12 * s, 8 * s, 8) }); for (const [p, q, r] of [[-9, -19, 2.4], [-1, -26, 3], [7, -21, 2.4], [1, -17, 1.6]]) shp(oval(a + p * s, b + q * s, r * s, r * .75 * s), '#f6ead0', .6) }
    m(x + 22, y - 2, .85, '#a06ad6', '#7a48b0'); m(x - 8, y - 6, 1.35, '#ee4f3c', '#b8322c') },
  (x, y) => { const c = [[x - 17, y - 5], ...jag([x - 15, y - 16], [x - 6, y - 30], .3, 2), ...jag([x + 6, y - 31], [x + 16, y - 15], .3, 2), [x + 17, y - 5]]; shp(c, '#2b2018', 1.5); const gem = (a, b, h, f) => { shp([[a - 3, b], [a - 3.4, b - h * .7], [a, b - h], [a + 3.4, b - h * .7], [a + 3, b]], f, .9, () => { g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(a - 3, b - h, 2.4, h) }); pen([[a, b - h], [a + .4, b]], .5) }; gem(x - 7, y - 6, 13, '#5fdcec'); gem(x + 1, y - 5, 18, '#b483ec'); gem(x + 8, y - 6, 11, '#ff8fbc'); gem(x + 27, y + 2, 14, '#5fdcec'); gem(x + 33, y + 3, 9, '#b483ec'); gem(x - 28, y + 2, 11, '#ff8fbc') },
  (x, y) => { shp([[x - 8, y], [x - 5, y - 24], [x - 14, y - 34], [x + 14, y - 34], [x + 6, y - 24], [x + 10, y]], '#8d6238', 1.2, () => { hatch(x + 1, y - 26, 10, 26, 6); hatch(x - 6, y - 14, 5, 10, 3) }); for (const [a, b, r] of [[-24, -40, 13], [22, -42, 14], [-13, -55, 15], [11, -57, 15], [0, -44, 15]]) { const p = []; for (let k = 0; k < 9; k++) { const t = k / 9 * 6.283; for (let j = -2; j <= 2; j++) p.push([x + a + Math.cos(t) * r * .75 + Math.cos(t + j * .5) * r * .32, y + b + Math.sin(t) * r * .55 + Math.sin(t + j * .5) * r * .3]) } shp(p, a > 0 ? '#e8742a' : '#f79a36', 1, () => { hatch(x + a, y + b, r, r * .6, 6); g.fillStyle = 'rgba(245,205,110,.35)'; g.beginPath(); g.ellipse(x + a - r * .3, y + b - r * .4, r * .45, r * .25, -.3, 0, 7); g.fill() }) }
    shp([[x - 15, y - 27], [x - 15, y - 43], [x + 15, y - 43], [x + 15, y - 27]], '#d2a468', 1.1, () => { for (let k = 0; k < 4; k++) pen([[x - 15, y - 39 + k * 4], [x + 15, y - 39 + k * 4]], .4, INK, .5) }); shp([[x - 20, y - 42], [x, y - 56], [x + 20, y - 42]], '#d2553a', 1.2, () => hatch(x - 18, y - 54, 40, 14, 14)); shp([[x - 9, y - 32], [x - 9, y - 39], [x - 2, y - 39], [x - 2, y - 32]], '#ffdf6b', .8); shp([[x + 4, y - 27], [x + 4, y - 38], [x + 10, y - 38], [x + 10, y - 27]], '#6b4325', .8); pen([[x - 18, y - 26], [x + 18, y - 26]], 2); pen([[x + 12, y - 25], [x + 15, y]], .9); pen([[x + 18, y - 25], [x + 21, y]], .9); for (let k = 1; k < 7; k++) pen([[x + 12.5 + k * .4, y - 25 + k * 3.6], [x + 18.4 + k * .4, y - 25 + k * 3.6]], .8)
    const a = x - 32, b = y + 1; pen([[a, b], [a, b - 13]], 2.2); shp([[a - 7, b - 12], [a - 7, b - 18], [a - 3, b - 21], [a + 5, b - 21], [a + 8, b - 18], [a + 8, b - 12]], '#d8402f', 1) },
  (x, y) => { const t = (a, b, s, c) => { shp([[a - 15 * s, b], [a - 15 * s, b - 17 * s], [a + 15 * s, b - 17 * s], [a + 15 * s, b]], '#8a5a35', 1, () => { g.fillStyle = '#efc46a'; g.fillRect(a - 13 * s, b - 17 * s, 26 * s, 9 * s) }); shp([[a - 17 * s, b - 8 * s], [a + 17 * s, b - 8 * s], [a + 17 * s, b - 4 * s], [a - 17 * s, b - 4 * s]], '#c08c55', .9); for (let k = 0; k < 6; k++) { const u = a + (-18 + k * 6) * s, v = a + (-14 + k * 4.7) * s; shp([[v, b - 30 * s], [v + 4.7 * s, b - 30 * s], [u + 6 * s, b - 17 * s], [u + 3 * s, b - 14.5 * s], [u, b - 17 * s]], k % 2 ? '#f0e2c4' : c, .8) } for (const k of [-8, 0, 7]) shp(oval(a + k * s, b - 10 * s, 2.4 * s, 2 * s), ['#e8742a', '#7f9c43', '#d8402f'][k > 0 ? 2 : k ? 0 : 1], .6) }
    t(x + 23, y - 9, .95, '#2fa798'); t(x - 19, y - 4, 1.12, '#d8402f'); const p = spline([[x - 44, y - 38], [x - 22, y - 32], [x + 2, y - 39], [x + 22, y - 33], [x + 44, y - 40]], 8); pen(p, .8); for (const k of [4, 12, 20, 28]) { const [a, b] = p[k]; shp(oval(a, b + 4, 2.7, 3.4), k % 8 ? '#e0a63c' : '#ee4f3c', .8) } },
  (x, y) => { const tw = (a, b, w, h, c) => { shp([[a - w, b], [a - w, b - h], [a + w, b - h], [a + w, b]], '#f6f1fa', 1.1, () => { g.fillStyle = 'rgba(80,70,65,.32)'; g.fillRect(a + w * .25, b - h, w, h); for (let k = 0; k < 6; k++) { const X = a + rr(-.8, .5) * w, Y = b - rr(.1, .9) * h; pen([[X, Y], [X + 3, Y]], .5, INK, .5) } }); shp([[a - w - 2.5, b - h + 1], [a, b - h - w * 2.3 - 5], [a + w + 2.5, b - h + 1]], c, 1.1, () => hatch(a, b - h - 18, w + 3, 20, 6)); pen([[a, b - h - w * 2.3 - 5], [a, b - h - w * 2.3 - 13]], .9); shp([[a, b - h - w * 2.3 - 13], [a + 7, b - h - w * 2.3 - 11], [a, b - h - w * 2.3 - 8.5]], '#ee4f3c', .7); shp(oval(a, b - h * .68, 1.6, 3), '#3d2a1c', .5) }
    tw(x + 2, y - 10, 9, 38, '#7a4fc0'); shp([[x - 27, y - 5], [x - 27, y - 23], ...Array.from({ length: 9 }, (_, k) => [[x - 27 + k * 6, y - 27], [x - 24 + k * 6, y - 27], [x - 24 + k * 6, y - 23], [x - 21 + k * 6, y - 23]]).flat(), [x + 27, y - 5]], '#ece6f2', 1.1, () => { hatch(x + 8, y - 20, 20, 14, 9); for (let k = 0; k < 8; k++) { const X = x + rr(-25, 18), Y = y - rr(7, 21); pen([[X, Y], [X + 4, Y]], .5, INK, .5) } }); tw(x - 27, y - 4, 7, 25, '#d2553a'); tw(x + 28, y - 4, 7, 25, '#d2553a'); shp([[x - 6, y - 4], [x - 6, y - 13], [x, y - 18], [x + 6, y - 13], [x + 6, y - 4]], '#5f3b22', 1); pen(jag([x - 38, y - 3], [x + 38, y - 3], .12, 4), 1.1) },
  (x, y) => { shp([[x - 22, y - 2], [x - 19, y - 38], [x - 3, y - 38], [x, y - 2]], '#cfc6e6', 1.2, () => { g.fillStyle = 'rgba(60,55,75,.32)'; g.fillRect(x - 9, y - 40, 12, 40); for (let k = 0; k < 10; k++) { const X = x - rr(4, 19), Y = y - rr(4, 36); pen([[X, Y], [X + 3.4, Y]], .5, INK, .5) } }); shp([[x - 24, y - 37], [x - 24, y - 42], [x + 2, y - 42], [x + 2, y - 37]], '#8a6540', 1); shp([[x - 25, y - 42], [x - 16, y - 58], [x - 6, y - 74], [x - 8, y - 60], [x + 3, y - 42]], '#4166c4', 1.2, () => { hatch(x - 11, y - 66, 14, 24, 8); pen([[x - 25, y - 47], [x + 3, y - 47]], 1.4, '#d6a63c', 1) }); shp(oval(x - 11, y - 28, 3, 4.4), '#ffdf6b', .9); shp([[x - 15, y - 2], [x - 15, y - 11], [x - 11, y - 15], [x - 7, y - 11], [x - 7, y - 2]], '#5f3b22', .9)
    const a = x + 24, b = y - 4; shp([[a - 19, b - 15], [a, b - 12], [a + 19, b - 15], [a + 20, b + 1], [a, b + 4], [a - 20, b + 1]], '#7d3d2c', 1); shp([[a - 17, b - 17], [a - 8, b - 19], [a, b - 14], [a, b + 1], [a - 9, b - 3], [a - 17, b - 1]], '#f3e6c5', .9); shp([[a + 17, b - 17], [a + 8, b - 19], [a, b - 14], [a, b + 1], [a + 9, b - 3], [a + 17, b - 1]], '#e9d8b0', .9); for (let k = 0; k < 4; k++) { pen([[a - 14, b - 14 + k * 3], [a - 4, b - 11.5 + k * 3]], .6); pen([[a + 4, b - 11.5 + k * 3], [a + 14, b - 14 + k * 3]], .6) } },
]

function compass(x, y, r) {
  g.fillStyle = 'rgba(240,223,180,.55)'; g.beginPath(); g.arc(x, y, r * 1.02, 0, 7); g.fill()
  for (const [k, w] of [[1, 1.1], [.9, .5], [.62, .7], [.56, .4]]) pen(oval(x, y, r * k, r * k, 0, 6.283, 48), w, '#5a3b22')
  for (let k = 0; k < 48; k++) { const a = k / 48 * 6.283; pen([[x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9], [x + Math.cos(a) * r, y + Math.sin(a) * r]], .5, '#5a3b22') }
  const star = (n, off, len, wd) => { for (let k = 0; k < n; k++) { const a = off + k / n * 6.283, t = [x + Math.cos(a) * len, y + Math.sin(a) * len], b = (s) => [x + Math.cos(a + s * .78) * wd, y + Math.sin(a + s * .78) * wd]; shp([[x, y], b(-1), t], '#efdfb6', .6); shp([[x, y], b(1), t], '#5a3b22', .6) } }
  star(4, .785, r * .72, r * .13); star(4, 0, r * 1.14, r * .17);
}
function plaque(x, y, w, h) {
  const q = (k) => { const a = w / 2 - k, b = h / 2 - k, c = 13; return [...oval(x - a + c, y - b, c, c * .55, Math.PI * .5, Math.PI * 1, 5).reverse(), [x - a + c * 1.8, y - b - 2], [x - 18, y - b - 1], ...spline([[x - 18, y - b - 1], [x - 9, y - b - 7], [x, y - b - 5], [x + 9, y - b - 7], [x + 18, y - b - 1]], 5), [x + a - c * 1.8, y - b - 2], ...oval(x + a - c, y - b, c, c * .55, 0, Math.PI * .5, 5).reverse(), [x + a, y - b + 8], [x + a - 5, y], [x + a, y + b - 8], ...oval(x + a - c, y + b, c, c * .55, -Math.PI * .5, 0, 5).reverse(), [x + a - c * 1.8, y + b + 2], [x + 14, y + b + 1], [x, y + b + 9], [x - 14, y + b + 1], [x - a + c * 1.8, y + b + 2], ...oval(x - a + c, y + b, c, c * .55, Math.PI, Math.PI * 1.5, 5).reverse(), [x - a, y + b - 8], [x - a + 5, y], [x - a, y - b + 8]] }
  g.save(); g.shadowColor = 'rgba(50,30,10,.5)'; g.shadowBlur = 14; g.shadowOffsetY = 6; trace(q(0), 1); g.fillStyle = '#a87544'; g.fill(); g.restore(); shp(q(0), '#a87544', 1.5); shp(q(4), '#c99a62', .8); const f = g.createLinearGradient(0, y - h / 2, 0, y + h / 2); f.addColorStop(0, '#dfc08a'); f.addColorStop(.5, '#f3e2b8'); f.addColorStop(1, '#dcbb82'); shp(q(8), f, 1)
  for (const s of [-1, 1]) for (const t of [-1, 1]) { const p = []; for (let a = 0; a < 9; a += .5) p.push([x + s * (w / 2 - 21) + s * Math.cos(a) * a * .75, y + t * (h / 2 - 15) + t * Math.sin(a) * a * .62]); pen(p, .8, '#6b4526', .8) }
}
// Góc giấy cuộn: thân hình nón thuôn về một đầu, đầu kia là vòng xoắn
function curl(x, y, sx, sy, len, r) {
  g.save(); g.translate(x, y); g.scale(sx, sy); g.shadowColor = 'rgba(50,28,8,.55)'; g.shadowBlur = 12; g.shadowOffsetY = 7 * sy; g.shadowOffsetX = 3
  const top = spline([[0, -r], [len * .4, -r * .62], [len, -r * .2]], 14), bot = spline([[len, -r * .2], [len * .45, r * .52], [0, r]], 14), body = [...top, ...bot]
  trace(body, 1); const f = g.createLinearGradient(0, -r, 0, r); f.addColorStop(0, '#b98549'); f.addColorStop(.25, '#ecd09a'); f.addColorStop(.5, '#e0bb7e'); f.addColorStop(1, '#8d5a2c'); g.fillStyle = f; g.fill(); g.shadowColor = 'transparent'
  for (let k = 0; k < 26; k++) { const t = R(), X = t * len * .85, q = r * (1 - t) * .8; pen([[X, q * rr(.2, 1)], [X + rr(8, 26), q * rr(.2, .9)]], .4, '#6b4526', .35) }
  pen(body, 1.5); shp(oval(0, 0, r * .62, r, 0, 6.283, 26), '#c99658', 1.5, () => { g.fillStyle = 'rgba(90,50,20,.35)'; g.fillRect(0, -r, r, 2 * r) }); const s = []; for (let a = 0; a < 15; a += .35) s.push([Math.cos(a) * r * .62 * (1 - a / 17), Math.sin(a) * r * (1 - a / 17)]); pen(s, 1.2); g.restore()
}
function ship(x, y, s) { shp([[x - 17 * s, y - 5 * s], [x + 18 * s, y - 7 * s], [x + 12 * s, y + 3 * s], [x - 11 * s, y + 3 * s]], '#8a5a35', 1, () => hatch(x - 14 * s, y - 4 * s, 30 * s, 6 * s, 10)); for (const [a, h] of [[-7, 24], [5, 30]]) { pen([[x + a * s, y - 5 * s], [x + a * s, y - (h + 4) * s]], 1.1); shp([[x + (a - 6) * s, y - h * s], [x + (a + 6) * s, y - h * s], ...spline([[x + (a + 6) * s, y - h * s], [x + (a + 10) * s, y - (h / 2 + 3) * s], [x + (a + 6) * s, y - 8 * s]], 5), [x + (a - 6) * s, y - 8 * s], ...spline([[x + (a - 6) * s, y - 8 * s], [x + (a - 2) * s, y - (h / 2 + 3) * s], [x + (a - 6) * s, y - h * s]], 5)], '#efe1c0', .9) } shp([[x + 5 * s, y - 34 * s], [x + 13 * s, y - 31.5 * s], [x + 5 * s, y - 29 * s]], '#d8402f', .7); for (const k of [-1, 0, 1]) pen(spline([[x + (k * 17 - 9) * s, y + 5 * s], [x + k * 17 * s, y + 7.5 * s], [x + (k * 17 + 9) * s, y + 5 * s]], 4), .7, '#1f7fa3', .8) }
function serpent(x, y, s) { const c = '#3fb58c'; for (const [a, w, h] of [[34, 7, 9], [18, 10, 15], [0, 11, 18]]) { const o = oval(x + a * s, y, w * s, h * s, Math.PI, 2 * Math.PI, 10), i = oval(x + a * s, y, w * .42 * s, h * .5 * s, 0, -Math.PI, 8); shp([...o, ...i], c, 1, () => hatch(x + a * s, y - h * s, w * s, h * s, 6)); for (const t of [3, 5, 7]) { const [p, q] = o[t]; shp([[p - 2, q + .5], [p, q - 4 * s], [p + 2.4, q + .5]], '#f2b838', .6) } } shp([...spline([[x - 12 * s, y], [x - 17 * s, y - 12 * s], [x - 14 * s, y - 23 * s], [x - 22 * s, y - 28 * s], [x - 33 * s, y - 22 * s], [x - 31 * s, y - 18.5 * s], [x - 23 * s, y - 18 * s], [x - 25 * s, y - 9 * s], [x - 23 * s, y]], 5)], c, 1.1); shp(oval(x - 23 * s, y - 24 * s, 1.5, 1.5), '#fff', .7); for (const k of [-20, 2, 22, 38]) pen(spline([[x + (k - 9) * s, y + 1.5], [x + k * s, y + 4], [x + (k + 9) * s, y + 1.5]], 4), .7, '#1f7fa3', .8) }

function render(cv, layout) {
  L = layout; seed = 11; const { w, h } = L; cv.width = w * Z; cv.height = h * Z; g = cv.getContext('2d'); const base = ground(); const edge = sheet()
  g.setTransform(Z, 0, 0, Z, 0, 0); g.save(); g.shadowColor = 'rgba(40,25,10,.55)'; g.shadowBlur = 22; g.shadowOffsetX = 5; g.shadowOffsetY = 9; trace(edge, 1); g.fillStyle = '#d9b878'; g.fill(); g.restore()
  g.save(); trace(edge, 1); g.clip(); g.drawImage(base, 0, 0, w, h)
  const legs = L.legs.map((m, i) => spline([L.spots[i], ...m, L.spots[i + 1]], 12)), rv = L.river && spline(L.river, 12)
  if (rv) { while (rv.length && !L.isLand(...rv.at(-1), 0)) rv.pop(); for (let i = 0; i < rv.length - 1; i++) { const k = 3 + i / rv.length * 6; pen([rv[i], rv[i + 1]], k + 2.2, INK, .85) } for (let i = 0; i < rv.length - 1; i++) { const k = 3 + i / rv.length * 6; g.strokeStyle = '#45bede'; g.lineWidth = k; g.beginPath(); g.moveTo(...rv[i]); g.lineTo(...rv[i + 1]); g.stroke() } for (let i = 3; i < rv.length - 3; i += 4) pen([[rv[i][0] - 1, rv[i][1]], [rv[i + 2][0] - 1, rv[i + 2][1]]], .7, '#d7ebe3', .8) }
  // Vệt cỏ, gò đất, sóng biển
  const far = (x, y, pad) => legs.every((p) => p.every((q) => Math.abs(q[0] - x) > pad || Math.abs(q[1] - y) > pad)) && (!rv || rv.every((q) => Math.hypot(q[0] - x, q[1] - y) > pad + 2))
  const box = (x, y, a, t) => L.spots.every(([u, v], i) => !(Math.abs(x - u) < 50 + a && y > v - (i === 3 || i === 6 ? 72 : 52) && y - t < v + 10) && !(Math.abs(x - u) < 76 + a && y > v + 6 && y - t < v + 62))
  for (let k = 0; k < w * h / 1100; k++) { const x = rr(40, w - 40), y = rr(40, h - 40); if (L.isLand(x, y, 8) && far(x, y, 9)) { if (R() < .7) for (let j = 0; j < 3; j++) pen([[x + j * 2.4, y], [x + j * 2.4 + (j - 1) * .9, y - rr(2, 4)]], .55, INK, .5); else pen(jag([x - rr(8, 20), y], [x + rr(8, 20), y + rr(-4, 4)], .35, 3), .6, INK, .4) } else if (L.isSea(x, y, 20)) { const s = rr(5, 11); pen(spline([[x - s, y], [x - s / 2, y - 1.8], [x, y], [x + s / 2, y - 1.8], [x + s, y]], 3), .7, '#1f7fa3', .55) } }
  for (const p of L.peaks) p[4] === 2 ? volcano(...p) : mountain(...p)
  // Rừng theo vùng
  const G1 = ['#4fa544', '#2f7a3c'], P = [null, G1, G1, ['#e0922e', '#b0601f'], ['#62ac48', '#3c7f3c'], ['#dcebf0', '#8fb3c2'], null], O = [null, ['#6fbb45', '#418d39', '#b2e065'], ['#86bf4c', '#549443', '#c1e36f'], ['#f08433', '#c0501f', '#ffc552'], ['#ff94b0', '#d8608a', '#ffcfda'], ['#e4f0f4', '#a3c1d0', '#ffffff'], null]
  const T = [], near = (x, y) => L.spots.reduce((b, s, i) => { const d = Math.hypot(x - s[0], (y - s[1] + 20) * 1.15); return d < b[0] ? [d, i] : b }, [1e9, 0])
  for (let k = 0; k < 90000 && T.length < w * h / 760; k++) {
    const x = rr(34, w - 34), y = rr(52, h - 34), [d, i] = near(x, y), c = fb(x / 52 + 3, y / 44)
    if (c < (i === 1 ? .42 : i === 0 || i === 6 ? .3 : .53) || !L.isLand(x, y, 7) || !far(x, y, 13) || !box(x, y, 8, 20)) continue
    if (L.peaks.some((p) => Math.abs(p[0] - x) < p[2] * .52 && y > p[1] - p[3] && y < p[1] + 3)) continue
    if (T.some((t) => Math.abs(t[0] - x) < 7.6 && Math.abs(t[1] - y) < 5)) continue
    if ((i === 0 || i === 6) && (c < .56 || R() > .4 || T.some((t) => Math.hypot(t[0] - x, t[1] - y) < 19))) continue
    if (d > 170) continue
    T.push([x, y, i, fb(x / 40 + 60, y / 40) > (i === 1 ? .42 : i === 5 ? .3 : .56) ? 0 : 1])
  }
  T.sort((a, b) => a[1] - b[1]); for (const [x, y, i, k] of T) { const s = rr(.7, .88); if (i === 0) palm(x, y, s * .85); else if (i === 6) bare(x, y, s); else k ? oak(x, y, s, O[i]) : pine(x, y, s, P[i]) }
  L.spots.forEach(([x, y], i) => { g.save(); g.translate(x, y - 6); g.scale(K, K); BUILD[i](0, 0); g.restore() }); ship(...L.ship, 1); serpent(...L.serpent, .95); compass(...L.compass, 40)
  // Sờn mép
  g.restore(); g.save(); trace(edge, 1); g.clip(); for (const [lw, a] of [[9, .16], [4, .3]]) { trace(edge, 1); g.lineWidth = lw; g.strokeStyle = `rgba(95,55,20,${a})`; g.stroke() } g.restore(); pen([...edge, edge[0]], 1.5)
  const n = Math.min(210, w * .4); curl(28, 30, 1, 1, n, 24); curl(w - 26, 32, -1, 1, n * .9, 25); curl(26, h - 32, 1, -1, n * .8, 24); curl(w - 28, h - 30, -1, -1, n, 26)
  plaque(...L.title, 200, 58)
}
