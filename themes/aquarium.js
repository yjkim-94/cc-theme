// aquarium-a: deep sea. Dark = the deep ocean with jellyfish, light = the same sea near the surface by day.
const R1 = (n) => Math.round(n * 10) / 10
const TENT = ['M-9 3Q-13 15 -9 26T-9 48', 'M0 4Q4 17 0 30T0 54', 'M9 3Q13 15 9 26T9 46']
// Jellyfish, all baked gradients (the parts that move carry no filter): a glow disc, soft fading tentacles (a thick and a thin strand
// per group, one wave animation each), oral arms, and a translucent bell with a bright rim, inner glow, canals, a frilled margin,
// glowing beads and a specular glint. The bell contracts and relaxes every 0.65*dur s (3.9-5.2 s); each tentacle group waves on its own period and phase.
const FIL = ['M-12 2Q-15 12 -12 22T-12 38', 'M3.5 4Q7 14 3.5 24T3.5 36', 'M12 3Q16 13 12 22T12 34']
const ARMS = 'M-3 2C-7 10 -2 16 -5 25C-3 23 -1 19 0 15C1 19 3 23 5 25C2 16 7 10 3 2Z'
const BELL = 'M-15 2C-16 -9 -9 -17 0 -17C9 -17 16 -9 15 2Q13 5.2 10.5 3.2Q8 6 5.2 3.6Q2.6 6.2 0 3.8Q-2.6 6.2 -5.2 3.6Q-8 6 -10.5 3.2Q-13 5.2 -15 2Z'
const MARGIN = 'M-15 2Q-13 5.2 -10.5 3.2Q-8 6 -5.2 3.6Q-2.6 6.2 0 3.8Q2.6 6.2 5.2 3.6Q8 6 10.5 3.2Q13 5.2 15 2'
const GONAD = 'M0 -9C-3 -12 -8 -10 -6 -6C-5 -3 -1 -4 0 -6C1 -4 5 -3 6 -6C8 -10 3 -12 0 -9Z'
const BEADS = [[-10.5, 3.4], [-5.2, 3.8], [0, 4], [5.2, 3.8], [10.5, 3.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4"/>`).join('')
const jelly = (x, y, s, k, dur, delay) => {
  const n = k.slice(1)
  const tents = TENT.map((d, i) => `<g class="tw" style="animation-duration:${R1(2.6 + i * 0.7 + (dur % 3) * 0.3)}s;animation-delay:-${R1(delay + i * 1.7)}s"><path class="jt" stroke="url(#tg${n})" d="${d}"/><path class="jf" stroke="url(#tg${n})" d="${FIL[i]}"/></g>`).join('')
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="dr" style="animation-duration:${dur + 6}s;animation-delay:-${delay}s"><circle cy="-5" r="28" fill="url(#jg${n})"/><g class="sw" style="animation-duration:${dur + 2}s;animation-delay:-${delay}s">${tents}<path class="jo" fill="url(#oa${n})" d="${ARMS}"/></g><g class="bl ${k}" style="animation-duration:${R1(dur * 0.65)}s;animation-delay:-${delay}s"><path class="jb" fill="url(#bf${n})" d="${BELL}"/><path class="jc" d="M0 -6Q-6 -2 -12 -1M0 -6Q-6 -7 -9 -11M0 -6Q1 -10 0 -14.5M0 -6Q6 -7 9 -11M0 -6Q6 -2 12 -1"/><path fill="url(#go${n})" d="${GONAD}"/><path class="jm" d="${MARGIN}"/><g fill="url(#bd${n})">${BEADS}</g><path class="jh" d="M-10 -5Q-8 -12 -2.5 -14.5"/><ellipse class="js" cx="-6.5" cy="-10.5" rx="2.3" ry="1.1" transform="rotate(-38 -6.5 -10.5)"/></g></g></g>`
}
// Layout: the root has no viewBox, so a nested svg's 100% is the real window. The sea is loose art (slice); the subjects live in two
// pinned edge strips (left xMinYMid, right xMaxYMid, viewBox 160x640, meet), so they keep a sane size at any window shape and
// stay out of the chat column. A strip's vertical range always equals the window height; a right-strip x counts from its own origin.
const jl = (list) => list.map((a) => jelly(...a)).join('')
const jelliesL = jl([[70, 80, 1.1, 'j1', 7, 0], [72, 250, 0.9, 'j2', 6.5, 5]])
const jelliesR = jl([[92, 150, 1.3, 'j2', 8, 3], [88, 430, 1, 'j1', 7.5, 2], [96, 290, 0.85, 'j1', 6, 4], [90, 560, 0.8, 'j2', 7, 6]])
const flakes = (list) => list.map(([cx, cy, r, d, dl]) => `<circle class="sn" cx="${cx}" cy="${cy}" r="${R1(r * 2)}" style="animation-duration:${d}s;animation-delay:-${dl}s"/>`).join('')
// marine snow: a halo disc per animated flake (core ~35% of r), plus still specks scattered over each strip (seeded, so it is stable)
const specks = (seed) => {
  let q = seed
  const r = () => (q = (q * 16807) % 2147483647) / 2147483647, d = ['', '', '']
  for (let i = 0; i < 36; i++) d[Math.floor(r() * 3)] += `M${R1(r() * 160)} ${R1(r() * 640)}h0`
  return d.map((v, i) => `<path class="sp s${i}" d="${v}"/>`).join('')
}
const snowL = flakes([[10, 200, 1.6, 20, 2], [18, 440, 1.8, 22, 5], [8, 560, 1.4, 21, 7], [26, 20, 1.3, 23, 1]])
const snowR = flakes([[150, 300, 1.4, 24, 9], [144, 60, 1.5, 26, 12], [152, 520, 1.7, 25, 14], [100, 12, 1.5, 27, 16]])

// Swimmers: manta (near, defined, seen from above, heading up the side strips) and whale shark (far, faint, slow, side view, crosses
// the whole width). Each manta kind has three long Catmull-Rom paths with different lengths and run times. A cycle of P seconds is cut
// into 6 runs: copy c swims its path forward at start offset MOFF[c] and the same path reversed half a cycle later, so the direction
// alternates. The offsets are uneven: usually one or two mantas are on screen, and for a short moment in each half cycle all three (never more). Keyframes translate to the path point and rotate to the tangent. Copy 0 rests at a visible spot
// (reduced motion); copies 1 and 2 stay hidden until animation is allowed.
const sample = (pts, per) => {
  const P = [pts[0], ...pts, pts.at(-1)], S = []
  for (let i = 1; i < P.length - 2; i++) {
    for (let k = 0; k < per; k++) {
      const t = k / per, [a, b, c, d] = [P[i - 1], P[i], P[i + 1], P[i + 2]]
      S.push([0, 1].map((j) => 0.5 * (2 * b[j] + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t ** 3)))
    }
  }
  S.push(pts.at(-1))
  return S
}
// frames of one run over [from%, to%] of the cycle
const run = (S, from, to) => {
  const cum = [0]
  for (let i = 1; i < S.length; i++) cum.push(cum[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]))
  let prev = 0
  return S.map((q, i) => {
    const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)]
    let ang = (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180) / Math.PI
    while (ang - prev > 180) ang -= 360
    while (ang - prev < -180) ang += 360
    prev = ang
    return `${Math.round((from + (to - from) * (cum[i] / cum.at(-1))) * 100) / 100}%{transform:translate(${R1(q[0])}px,${R1(q[1])}px) rotate(${R1(ang)}deg)}`
  })
}
const track = (name, pts, dur, P, per = 4) => {
  const S = sample(pts, per), w = (dur / P) * 100
  const fwd = run(S, 0, w), rev = run([...S].reverse(), 50, 50 + w)
  return `@keyframes ${name}{${[...fwd, ...rev].join('')}100%{${rev.at(-1).replace(/^[^{]*\{/, '').replace(/\}$/, '')}}}`
}
// Manta lanes (strip units; the jellies sit mid-margin and animals may overlap):
// left strip x 80-135, right strip x 35-70. Every manta path enters and leaves through the top or bottom, never from the side.
const mantaPaths = [
  ['m1', [[104, -90], [116, 10], [98, 110], [120, 220], [104, 330], [122, 430], [100, 540], [114, 640], [106, 720]]],
  ['m2', [[52, 720], [64, 600], [46, 480], [62, 360], [48, 240], [60, 120], [44, 10], [54, -90]]],
  ['m3', [[44, -90], [58, 40], [42, 150], [62, 260], [44, 380], [60, 490], [46, 600], [56, 720]]],
]
const MKS = 35 // manta cycle = 6 * MKS = 210 s; each half cycle repeats the same three runs in opposite directions
const MOFF = [0, 95, 35] // run start of m1, m2, m3 in the cycle, s (m2 and m3 start in the next half cycle's first part)
const mDur = [54, 63, 69] // run lengths: usually 1 or 2 mantas are in view, and for a moment all three (never none)
const kf = mantaPaths.map(([n, p], i) => track(n, p, mDur[i], MKS * 6)).join('\n')
const MANTA = 'M0 -24C-6 -24 -10 -20 -13 -16C-26 -17 -44 -10 -52 4C-38 4 -26 10 -14 18C-9 22 -5 26 -3 32L0 62L3 32C5 26 9 22 14 18C26 10 38 4 52 4C44 -10 26 -17 13 -16C10 -20 6 -24 0 -24Z'
// The wing flap animates the path itself (CSS d: path(), Chromium): only the wingtips move, the body stays put.
// warp() moves every point of an absolute-coordinate path; the plain d attribute is the neutral, finished pose.
const warp = (d, f) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => f(+x, +y).map(R1).join(' '))
const clamp01 = (v) => Math.min(1, Math.max(0, v))
const mantaAt = (a) => warp(MANTA, (x, y) => { const w = clamp01((Math.abs(x) - 13) / 39); return [x * (1 - 0.06 * a * w), y + 10 * a * w * w] })
const dKf = (name, f) => `@keyframes ${name}{0%{d:path("${f(-1)}")}100%{d:path("${f(1)}")}}`
// Manta (seen from above): the animated outline carries the dorsal shading and the rim; the horns, ridge, shoulder chevrons and spots sit
// inside |x| < 22, where the flap moves a point by under 1 unit, so they stay glued to the body.
const dots = (list) => list.map(([x, y]) => `M${x} ${y}h0`).join('')
const MSPOTS = [[-9, 8], [-15, 13], [-5, 17], [-18, 4], [-11, 24], [8, 12], [14, 7], [5, 22], [17, 15], [10, 31], [-4, 36], [2, 28]]
const mantaBody = `<g transform="scale(0.85)"><path class="mh" d="M-12 -16C-16 -24 -12 -31 -7 -35C-8 -29 -7 -23 -6 -17Z"/><path class="mh" d="M12 -16C16 -24 12 -31 7 -35C8 -29 7 -23 6 -17Z"/><path class="mt" d="${MANTA}"/><path fill="url(#ms)" d="M0 -22C-5 -16 -8 0 -4 30L0 54L4 30C8 0 5 -16 0 -22Z"/><path class="mw" d="M-11 -12Q-20 -11 -27 -3Q-19 -6 -11 -7Z"/><path class="mw" d="M11 -12Q20 -11 27 -3Q19 -6 11 -7Z"/><path class="msp" d="${dots(MSPOTS)}"/></g>`
// Whale shark (far, faint), side view facing right, origin mid-body: nose x 125, peduncle x -96, tail tip x -127. Real anatomy: blunt flat head
// with a terminal mouth, 5 big gill slits, 3 ridges on the upper flank, a big first dorsal that sweeps back (concave rear edge), a small
// second dorsal near the tail, sickle pectorals angled down and back, small pelvic and anal fins, a tall crescent tail (upper lobe larger),
// dark back to pale belly, a pale checkerboard with round spots inside the squares.
const BODY = 'M118 -12C108 -17 85 -21 55 -23C20 -26 -20 -22 -55 -14C-75 -10 -88 -6 -96 -4V5C-85 9 -70 13 -50 17C-10 22 50 22 90 17C108 14 120 12 124 8C128 3 128 -5 122 -10Z'
const FINS = 'M10 -22.5C2 -34 -6 -46 -14 -54C-17 -40 -27 -28 -36 -18.5ZM-56 -14C-62 -20 -68 -26 -73 -29C-73 -22 -76 -14 -82 -8ZM74 8C68 26 44 40 24 46C32 38 44 26 50 14ZM-34 18C-40 26 -46 30 -52 32C-50 26 -50 20 -52 15.5ZM-66 12C-72 18 -77 20 -82 22C-80 17 -81 12 -84 8Z'
const TAIL = 'M0 -4C-8 -18 -20 -34 -31 -48C-30 -34 -26 -16 -16 -2C-22 8 -26 18 -26 28C-14 20 -6 12 0 5Z'
const ptAt = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x >= pts[i][0]) return pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * (x - pts[i - 1][0])) / (pts[i][0] - pts[i - 1][0]) }
const TOP = [[118, -12], [85, -20], [55, -23], [20, -24], [-20, -21], [-55, -14], [-96, -4]], BOT = [[124, 8], [90, 16], [50, 20], [-10, 20], [-50, 16], [-96, 5]]
const COLS = Array.from({ length: 10 }, (_, k) => 52 - 12 * k)
const GRID = COLS.map((x) => `M${x} ${R1(ptAt(TOP, x) + 3)}V${R1(ptAt(BOT, x) - 3)}`).join('') + [-12, -2, 8].map((y) => `M52 ${y}H-56`).join('')
const SSPOTS = COLS.flatMap((x) => [-17, -7, 3, 12].filter((y) => ptAt(TOP, x - 6) + 4 < y && y < ptAt(BOT, x - 6) - 4).map((y) => [x - 6, y]))
const RIDGES = [0, 1, 2].map((i) => { const y1 = ptAt(TOP, 56) + 5 + 7 * i, y3 = ptAt(TOP, -62) + 3 + 4 * i; return `M56 ${R1(y1)}Q-4 ${R1(2 * (ptAt(TOP, -4) + 4 + 5.5 * i) - (y1 + y3) / 2)} -62 ${R1(y3)}` }).join('')
const GILLS = [0, 1, 2, 3, 4].map((j) => `M${86 - 7 * j} -13Q${88.5 - 7 * j} -2 ${86 - 7 * j} 9`).join('')
const FSPOTS = [[-4, -34], [-12, -44], [-18, -28], [-66, -18], [54, 22], [45, 32], [34, 41], [-44, 24], [113, -7], [107, -12], [99, -14], [92, -9], [110, 9], [101, 11], [93, 12]]
const sharkParts = `<path class="wfn" d="${FINS}"/><path class="ws" d="${BODY}"/><path class="wrd" d="${RIDGES}"/><path class="wst" d="${GRID}"/><path class="wsb" d="${dots(SSPOTS)}"/><path class="wsp" d="${dots(FSPOTS)}"/><path class="wgl" d="${GILLS}M126.5 3Q118 6.5 108 5.5"/><circle class="wey" cx="101" cy="-1" r="1.4"/>`
const sharkBody = `<g class="wg">${sharkParts}<g transform="translate(-95.4 0.5)"><g class="tl"><path class="wfn" d="${TAIL}"/><path class="wsp" d="${dots([[-14, -24], [-22, -38], [-10, -10], [-18, 14]])}"/></g></g></g>`
// One shark element crosses the window in six runs per 900 s cycle (one run per 150 s slot), so two sharks can never be on screen together.
// Each run is a lane (y), a gentle drift (da) and a duration; even runs go left to right, odd runs right to left, mirrored to face the way
// they swim. The shark starts and ends at x -700 / 1700 (fully outside a view up to about 5:1) and holds there between runs. The tilt follows the drift.
const SKS = 150, SX0 = -700, SX1 = 1700
const SR = [[160, 18, 128], [100, -16, 140], [220, 14, 146], [100, 16, 128], [220, -14, 140], [160, -18, 146]]
const SKF = SR.flatMap(([ly, da, secs], k) => {
  const dir = k % 2 ? -1 : 1
  return Array.from({ length: 9 }, (_, j) => {
    const u = j / 8, x = dir > 0 ? SX0 + (SX1 - SX0) * u : SX1 - (SX1 - SX0) * u, tilt = (dir * Math.atan((da * Math.PI * Math.cos(Math.PI * u)) / (SX1 - SX0)) * 180) / Math.PI
    return `${R1((100 * (k * SKS + secs * u)) / (SKS * 6))}%{transform:translate(${R1(x)}px,${R1(ly + da * Math.sin(Math.PI * u))}px) rotate(${R1(tilt)}deg) scale(${dir},1)}`
  })
}).join('')
const sharkKf = `@keyframes sk{${SKF}100%{transform:translate(${SX0}px,160px) rotate(0deg) scale(1,1)}}`
// One manta per path: copy i goes into the left or right strip, starting at MOFF[i]; copy 0 has a visible rest pose
const swim = (kind, body, slot, phase, n, base, i) =>
  `<g class="sm ${kind}${i ? ' alt' : ''}" transform="${base}" style="animation-name:${n};animation-duration:${slot * 6}s;animation-delay:-${(slot * 6 - MOFF[i] + phase) % (slot * 6)}s"><g>${body}</g></g>`
const mk = (n, base, i) => swim('mk', mantaBody, MKS, 20, n, base, i)
const gone = 'translate(900 900)'
// the whale shark (far) has its own full-width layer under both strips; mantas and jellies swim over it
const mantasL = mk('m1', 'translate(108 170) rotate(-12) scale(0.55)', 0)
const mantasR = mk('m2', gone, 1) + mk('m3', gone, 2)
const shark = `<svg x="0" y="0" width="100%" height="100%" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid meet"><g class="sm sh" transform="translate(230 235)" style="animation-name:sk;animation-duration:${SKS * 6}s">${sharkBody}</g></svg>`
const strip = (side, body) => `<svg x="0" y="0" width="100%" height="100%" viewBox="0 0 160 640" preserveAspectRatio="x${side}YMid meet">${body}</svg>`

// gradient stops take their colour from CSS variables (light values on the root, dark ones in the dark media block), so one defs set serves both modes
const st = (list) => list.map(([o, c, op]) => `<stop offset="${o}"${op === undefined ? '' : ` stop-opacity="${op}"`} style="stop-color:var(--${c})"/>`).join('')
const lin = (id, a, stops, cls = '') => `<linearGradient id="${id}"${cls ? ` class="${cls}"` : ''} ${a}>${st(stops)}</linearGradient>`
const rad = (id, a, stops, cls = '') => `<radialGradient id="${id}"${cls ? ` class="${cls}"` : ''} ${a}>${st(stops)}</radialGradient>`
const V = 'x1="0" y1="0" x2="0" y2="1"'
const jellyDefs = [1, 2].map((n) => {
  const c = `j${n}`
  return [
    rad(`jg${n}`, '', [[0, 'c', 0.4], [1, 'c', 0]], c),
    rad(`bf${n}`, 'cx=".5" cy=".78" r=".8"', [[0, 'b', 0.06], [0.5, 'b', 0.22], [0.82, 'a', 0.55], [1, 'a', 0.92]], c),
    rad(`go${n}`, '', [[0, 'c', 0.95], [0.6, 'c', 0.4], [1, 'c', 0.1]], c),
    rad(`bd${n}`, '', [[0, 'a', 1], [0.4, 'c', 0.6], [1, 'c', 0]], c),
    lin(`tg${n}`, V, [[0, 'a', 0.9], [0.45, 'b', 0.5], [1, 'b', 0]], c),
    lin(`oa${n}`, V, [[0, 'b', 0.7], [1, 'b', 0]], c),
  ].join('')
}).join('')
// Light shafts: one soft-edged ray each, a radial gradient stretched into a tall tilted ellipse centred on the top edge (no stacked bands);
// all rays are still (a pulsing opacity on these large areas repainted them every frame).
const SHAFTS = [[70, 38, 5], [190, 30, 6], [300, 22, 8], [140, 16, 5], [245, 18, 7]]
const shaftDefs = SHAFTS.map(([xc, rx, deg], i) => rad(`sh${i}`, `gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${xc} 0) rotate(-${deg}) scale(${rx} 540)"`, [[0, 'sh', 0.85], [0.3, 'sh', 0.5], [0.6, 'sh', 0.18], [1, 'sh', 0]])).join('')
const shafts = SHAFTS.map(([xc, rx, deg], i) => { const t = Math.tan((deg * Math.PI) / 180) * 560, e = rx * 0.9; return `<path fill="url(#sh${i})" d="M${R1(xc - e)} 0H${R1(xc + e)}L${R1(xc + e + t)} 560H${R1(xc - e + t)}Z"/>` }).join('')

const scene = `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
<style>
svg{--sh:#ffffffcc;--mc0:#0c4f8cb0;--mc1:#3a90d090;--mrim:#ffffffa0;--mridge:#021c3a66;--mspot:#cfeaff66;--mchev:#e8f6ff80;--sko:0.62;--sc0:#1f5a99;--sc1:#9fd4f5;--sridge:#082a5a40;--sspot:#ffffff70;--sline:#ffffff22;--sgill:#0b3a6a60}
.j1{--a:#ffffff;--b:#cfefff;--c:#6fcaf5;--r:#ffffffd0}
.j2{--a:#ffffff;--b:#ffd0ec;--c:#ff8fcf;--r:#ffffffd0}
.sea0{stop-color:#9fe8ff}
.sea1{stop-color:#62c0f0}
.sea2{stop-color:#2f93d4}
.sea3{stop-color:#1f78c4}
.vg{stop-color:#0b4a8a}
.vgo{stop-opacity:0.12}
.hz{stop-color:#ffffff}
.surf{fill:#e6faff;fill-opacity:0.55}
.surf2{fill:none;stroke:#ffffff;stroke-opacity:0.7;stroke-width:1.2;stroke-linecap:round}
.cau{fill:#ffffff;fill-opacity:0.6;filter:url(#cf)}
.jb{stroke-width:0.9;stroke-linejoin:round;stroke:var(--r)}
.jt{fill:none;stroke-width:1.7;stroke-linecap:round}
.jf{fill:none;stroke-width:0.6;stroke-linecap:round}
.jc{fill:none;stroke:var(--a);stroke-opacity:0.25;stroke-width:0.4}
.jm{fill:none;stroke:var(--a);stroke-opacity:0.85;stroke-width:1;stroke-linecap:round;stroke-linejoin:round}
.jh{fill:none;stroke:#ffffff;stroke-opacity:0.9;stroke-width:1.3;stroke-linecap:round}
.js{fill:#ffffff;fill-opacity:0.85}
.sn{fill:url(#snd);animation:snow 22s ease-in-out infinite alternate}
.sp{fill:none;stroke:#ffffff;stroke-opacity:0.3;stroke-width:0.8;stroke-linecap:round}
.s1{stroke-width:1.1}
.s2{stroke-width:1.5;stroke-opacity:0.5}
.dr{animation:drift 13s ease-in-out infinite alternate}
.sw{animation:sway 9s ease-in-out infinite alternate}
.bl{animation:pulse 4.5s ease-in-out infinite}
.sm{animation-timing-function:linear;animation-iteration-count:infinite}
.alt{opacity:0}
.mt{animation:flap 3.2s ease-in-out infinite alternate}
.tl{animation:tail 4s ease-in-out infinite alternate}
.wg{opacity:var(--sko);animation:wag 6.5s ease-in-out infinite alternate}
.tw{animation:wave 3.4s ease-in-out infinite alternate}
.mt{fill:url(#mf);stroke:url(#mr);stroke-width:1.1}
.mh{fill:var(--mc0)}
.mw{fill:var(--mchev)}
.msp{fill:none;stroke:var(--mspot);stroke-width:2;stroke-linecap:round}
.ws{fill:url(#sf)}
.wfn{fill:var(--sc0)}
.wrd{fill:none;stroke:var(--sridge);stroke-width:1.3;stroke-linecap:round}
.wsp{fill:none;stroke:var(--sspot);stroke-width:2.6;stroke-linecap:round}
.wsb{fill:none;stroke:url(#gs);stroke-width:2.6;stroke-linecap:round}
.wst{fill:none;stroke:url(#gl);stroke-width:0.7;stroke-linecap:round}
.wgl{fill:none;stroke:var(--sgill);stroke-width:1.1;stroke-linecap:round}
.wey{fill:var(--sgill)}
@keyframes tail{0%{transform:skewY(-6deg) scaleY(0.88)}100%{transform:skewY(6deg) scaleY(1)}}
@keyframes wave{0%{transform:skewX(-9deg)}100%{transform:skewX(9deg)}}
@keyframes wag{0%{transform:rotate(-1.6deg)}100%{transform:rotate(1.6deg)}}
@media (prefers-reduced-motion: no-preference){.alt{opacity:1}}
@media (prefers-reduced-motion: reduce){.sm,.mt,.tl,.wg{animation:none}.sh{animation-name:none!important}}
@keyframes drift{0%{transform:translate(0,0)}100%{transform:translate(-5px,16px)}}
@keyframes sway{0%{transform:rotate(-4deg)}100%{transform:rotate(4deg)}}
@keyframes pulse{0%,100%{transform:scale(1.04,0.94)}45%{transform:scale(0.84,1.12)}}
@keyframes snow{0%{transform:translate(0,0)}100%{transform:translate(6px,28px)}}
@media (prefers-color-scheme: dark){
svg{--sh:#7fd8ff66;--mc0:#2a6aa8d8;--mc1:#7cc8f0a0;--mrim:#bff0ffb0;--mridge:#0a2e5a80;--mspot:#ffffff48;--mchev:#e8fbff70;--sko:0.55;--sc0:#2a78c0;--sc1:#5fa8dc;--sridge:#02162c60;--sspot:#d4f1ff40;--sline:#d4f1ff26;--sgill:#02162c70}
.j1{--a:#d6f7ff;--b:#3fbff5;--c:#5fe6ff;--r:#a8ecffe0}
.j2{--a:#efe3ff;--b:#a58bf2;--c:#ff8ad8;--r:#dccbffe0}
.sea0{stop-color:#0e4478}
.sea1{stop-color:#0a2c52}
.sea2{stop-color:#06192f}
.sea3{stop-color:#030a16}
.vg{stop-color:#000814}
.vgo{stop-opacity:0.4}
.hz{stop-color:#5fd0ff}
.surf{fill:#7fd8ff;fill-opacity:0.1}
.surf2{stroke:#9fe6ff;stroke-opacity:0.35}
.cau{fill-opacity:0.2}
.sp{stroke:#a8e4ff;stroke-opacity:0.26}
.s2{stroke-opacity:0.45}
.js{fill:#e8fbff}
.jh{stroke:#e8fbff}
}
${kf}
${sharkKf}
${dKf('flap', mantaAt)}
</style>
<defs>
${lin('sea', V, [], '').replace('></linearGradient>', '><stop class="sea0" offset="0"/><stop class="sea1" offset="0.35"/><stop class="sea2" offset="0.7"/><stop class="sea3" offset="1"/></linearGradient>')}
<radialGradient id="vg" cx=".5" cy=".45" r=".78"><stop class="vg" offset="0.55" stop-opacity="0"/><stop class="vg vgo" offset="1"/></radialGradient>
<radialGradient id="hz" cx=".12" cy="0" r=".7"><stop class="hz" offset="0" stop-opacity="0.4"/><stop class="hz" offset="1" stop-opacity="0"/></radialGradient>
<radialGradient id="snd"><stop class="hz" offset="0" stop-opacity="0.95"/><stop class="hz" offset="0.35" stop-opacity="0.6"/><stop class="hz" offset="1" stop-opacity="0"/></radialGradient>
<filter id="cf" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="turbulence" baseFrequency="0.033 0.055" numOctaves="2" seed="5"/><feComponentTransfer><feFuncR type="table" tableValues="1 0.7 0.35 0.1 0 0 0 0"/></feComponentTransfer><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1 0 0 0 0"/><feGaussianBlur stdDeviation="0.6"/></filter>
<linearGradient id="cm" ${V}><stop offset="0" stop-color="#fff"/><stop offset="0.8" stop-color="#000"/></linearGradient>
<mask id="cmk" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#cm)"/></mask>
${lin('mf', 'gradientUnits="userSpaceOnUse" x1="-52" y1="0" x2="52" y2="0"', [[0, 'mc1'], [0.38, 'mc0'], [0.62, 'mc0'], [1, 'mc1']])}
${lin('mr', 'gradientUnits="userSpaceOnUse" x1="0" y1="-24" x2="0" y2="62"', [[0, 'mrim', 1], [1, 'mrim', 0.25]])}
${lin('ms', 'gradientUnits="userSpaceOnUse" x1="-8" y1="0" x2="8" y2="0"', [[0, 'mridge', 0], [0.5, 'mridge'], [1, 'mridge', 0]])}
${lin('gl', 'gradientUnits="userSpaceOnUse" x1="58" y1="0" x2="-62" y2="0"', [[0, 'sline', 0], [0.2, 'sline'], [0.8, 'sline'], [1, 'sline', 0]])}
${lin('gs', 'gradientUnits="userSpaceOnUse" x1="58" y1="0" x2="-62" y2="0"', [[0, 'sspot', 0], [0.2, 'sspot'], [0.8, 'sspot'], [1, 'sspot', 0]])}
${lin('sf', 'gradientUnits="userSpaceOnUse" x1="0" y1="-24" x2="0" y2="22"', [[0, 'sc0'], [0.4, 'sc0'], [1, 'sc1']])}
${jellyDefs}${shaftDefs}
</defs>
<svg x="0" y="0" width="100%" height="100%" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice">
<rect width="360" height="640" fill="url(#sea)"/>
<rect width="360" height="640" fill="url(#vg)"/>
</svg>
<svg x="0" y="0" width="100%" height="100%" viewBox="0 0 360 640" preserveAspectRatio="xMidYMin slice">
<rect width="360" height="640" fill="url(#hz)"/>
${shafts}
</svg>
<svg x="0" y="0" width="100%" height="36%" viewBox="0 0 400 100" preserveAspectRatio="xMidYMin slice"><rect class="cau" width="400" height="100" mask="url(#cmk)"/></svg>
<svg x="0" y="0" width="100%" height="22" viewBox="0 0 360 22" preserveAspectRatio="none"><path class="surf" d="M0 0H360V12Q300 20 240 12T120 12T0 12Z"/><path class="surf2" d="M0 12Q60 19 120 12T240 12T360 12"/></svg>
${shark}
${strip('Min', specks(11) + snowL + mantasL + jelliesL)}
${strip('Max', specks(23) + snowR + mantasR + jelliesR)}
</svg>`

// Droplet card: three round corners and one pointed tail bottom-left, a glint top-left, a tiny bubble bottom-right.
const droplet = [
  { d: 'M18 0H78Q96 0 96 18V78Q96 96 78 96H0V42Q0 0 18 0Z', color: 'bg-assistant-message' },
  { d: 'M8 26Q8 8 26 8V12Q12 12 12 26Z', color: 'bg-user-message' },
  { d: 'M80 82a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0ZM88 74a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z', color: 'bg-user-message' },
]
const pebble = [
  { d: 'M24 0H82Q96 0 96 14V72C96 85.3 85.3 96 72 96H14Q0 96 0 82V24C0 10.7 10.7 0 24 0Z', color: 'bg-user-message' },
  { d: 'M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z', color: 'bg-assistant-message' },
]

const assetSvg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${body}</svg>`
// asset previews use the light-mode values of the named colors
const NAMES = { 'bg-user-message': '#72c4ee', 'bg-assistant-message': '#f2fbff' }
const paths = (list) => list.map((p) => `<path d="${p.d}" fill="${NAMES[p.color] ?? p.color}"/>`).join('')

export default {
  id: 'aquarium-a',
  theme: 'aquarium',
  title: '깊은 바다',
  concept: '가장자리에서 해파리가 천천히 떠다니고, 만타가오리와 고래상어가 불규칙한 길로 유영하는 깊은 바다, 라이트는 햇살이 비치는 얕은 바다',
  mood: ['해파리', '만타가오리', '고래상어', '빛줄기', '깊은 푸른색'],
  mouse: '커서가 가까이 오면 해파리가 천천히 몸을 오므려 비켜 가고, 클릭하면 작은 물방울이 올라와요. 만타가오리와 고래상어는 마우스와 상관없이 제 갈 길을 가요',
  colors: {
    label: 'Deep Sea',
    roles: { accent: '#5fd0ff', danger: '#ff6b7a', success: '#4fd8a0', warning: '#f2b24a', pro: '#b79cf2' },
    light: {
      roles: { accent: '#0a6fa8', danger: '#c23a4a', success: '#1e8a5a', warning: '#9a6410', pro: '#6a4fa3' },
      gray: { anchors: { 'surface-0': '#d4edf9', 'surface-1': '#e2f4fc', 'surface-2': '#f0fafe', 'surface-3': '#f0fafe', 'text-primary': '#0a2238', 'text-secondary': '#264660', 'text-muted': '#3a5f7a' } },
    },
    dark: {
      gray: { anchors: { 'surface-0': '#06101e', 'surface-1': '#0b1b30', 'surface-2': '#0d2036', 'surface-3': '#102640', 'text-primary': '#e4f3ff', 'text-secondary': '#b5d0e6', 'text-muted': '#8fb0cb' } },
    },
  },
  messageColors: {
    light: { 'bg-user-message': '#72c4ee', 'bg-assistant-message': '#f2fbff', 'text-user-message': '#04182c', 'text-assistant-message': '#0a2238' },
    dark: { 'bg-user-message': '#1b5a88', 'bg-assistant-message': '#0e2338', 'text-user-message': '#eaf6ff', 'text-assistant-message': '#e4f3ff' },
  },
  style: {
    Text: { fontFamily: ['sans'], fontSize: 14, lineHeight: 21 },
    Heading: { fontWeight: 'bold', fontSize: 16, lineHeight: 22, color: 'text-assistant-message' },
    UserMessage: {
      color: 'text-user-message', backgroundColor: 'bg-user-message', paddingTop: 9, paddingBottom: 9, paddingLeft: 20, paddingRight: 18,
      fill: { vector: { viewBox: 96, slice: 24, paths: pebble } },
    },
    AssistantMessage: {
      color: 'text-assistant-message', backgroundColor: 'bg-assistant-message', paddingTop: 24, paddingBottom: 24, paddingLeft: 24, paddingRight: 24,
      shadow: { x: 0, y: 2, blur: 8, color: '#00000030' },
      fill: { vector: { viewBox: 96, slice: 40, paths: droplet } },
    },
    ToolUse: { color: 'text-primary', fontFamily: ['mono'], backgroundColor: 'surface-1', radius: 6, paddingX: 10 },
  },
  scene,
  assets: [
    { name: '물방울 말풍선', kind: 'decoration', svg: assetSvg(96, 96, paths(droplet)) },
    { name: '조약돌 말풍선', kind: 'decoration', svg: assetSvg(96, 48, `<g transform="scale(1 0.5)">${paths(pebble)}</g>`) },
    { name: '깊은 바다 (배경)', kind: 'scene', svg: scene },
    { name: '해파리', kind: 'scene', svg: assetSvg(48, 76, `<g transform="translate(24 20)"><path d="M-9 3Q-13 15 -9 26T-9 48M0 4Q4 17 0 30T0 54M9 3Q13 15 9 26T9 46" fill="none" stroke="#3a9bd6" stroke-width="1.8" stroke-linecap="round"/><path d="M-15 2C-15 -17 15 -17 15 2Q7.5 6 0 2Q-7.5 6 -15 2Z" fill="#9fe0ff" fill-opacity="0.8" stroke="#3a9bd6" stroke-width="1.6" stroke-linejoin="round"/></g>`) },
    { name: '만타가오리', kind: 'scene', svg: assetSvg(80, 80, `<g transform="translate(40 22) scale(0.72)"><path d="${MANTA}" fill="#1b6aa8" fill-opacity="0.85"/></g>`) },
    { name: '고래상어', kind: 'scene', svg: assetSvg(110, 50, `<g transform="translate(52 28) scale(0.4)" fill="#2a7fc0" fill-opacity="0.8"><path d="${FINS}"/><path d="${BODY}"/><path transform="translate(-96 0.5)" d="${TAIL}"/><path d="${dots(SSPOTS)}" fill="none" stroke="#ffffff" stroke-opacity="0.5" stroke-width="2.6" stroke-linecap="round"/></g>`) },
  ],
}
