// pixel helpers: every shape is built from rects on a grid; crispEdges keeps the edges hard
const rc = (list) => list.map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h${-w}z`).join('')
const lcg = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
// mirror a corner list (top-left) into all four corners of a 96 box
const corners = (list) => list.flatMap(([x, y, w, h]) => [[x, y, w, h], [96 - x - w, y, w, h], [x, 96 - y - h, w, h], [96 - x - w, 96 - y - h, w, h]])
// rows of a pixel disc as merged horizontal runs; skip(cx,cy) drops cells (for crescents)
const disc = (cx, cy, r, u, skip = () => false) => {
  const out = []
  for (let j = -r; j <= r; j++) {
    let a = null
    for (let i = -r; i <= r + 1; i++) {
      const on = i <= r && i * i + j * j <= r * r + r * 0.6 && !skip(i, j)
      if (on && a === null) a = i
      if (!on && a !== null) { out.push([(cx + a) * u, (cy + j) * u, (i - a) * u, u]); a = null }
    }
  }
  return out
}
// a stepped pixel cloud, 8 px grid, width 64
const cloud = [[16, 0, 24, 8], [8, 8, 48, 8], [0, 16, 64, 8], [40, 4, 16, 4]]
const assetSvg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges">${body}</svg>`

// arcade-b: pixel city at night, three layers pinned to the bottom edge of any window (nested svg, viewBox 640x260, scales with the
// window width so a window stays a few points). Far = hazy silhouette skyline, mid = buildings whose windows light one by one,
// near = rooftops, antennas and water tanks. Towers stand in the side corners (pinned by height); the middle stays low behind the
// chat column. Stars and the moon (sun in light) are pinned to the top strip. Pixel art only: hard-banded gradients (no soft ramps),
// stroke halos that grow a pixel shape by whole units, neon signs from rects (shapes only, no letters). Each layer drifts a few units.
const W0 = -24, W1 = 664, GY = 260 // wide city: art spans past both edges so the drift never shows a gap; GY = ground line
// far: low stepped silhouette across the width, a few antennas
const rf = lcg(11)
const farRects = []
for (let x = W0; x < W1;) {
  const w = 12 + 4 * Math.floor(rf() * 4), top = 150 + 4 * Math.floor(rf() * 8)
  farRects.push([x, top, w, GY + 8 - top])
  if (rf() < 0.3) farRects.push([x + (w >> 1) - 1, top - 14, 2, 14])
  x += w
}
const far = rc(farRects)
// mid: buildings with a 4 unit gap now and then; windows on a grid (wx, wy step), `p` of them lit
const rm = lcg(5), rw = lcg(7)
const winPath = (list, w = 3, h = 4) => list.map(([x, y]) => `M${x} ${y}h${w}v${h}h${-w}z`).join('')
// every grid cell as [x, y, lit, rectIndex]; one rnd() per cell so the lit set is the same as before the unlit cells were drawn
const gridCells = (rects, bottom, rnd, p, [sx, sy, w, h] = [8, 10, 3, 4]) => {
  const out = []
  rects.forEach(([x, top, bw], ri) => {
    for (let wx = x + 4; wx + w <= x + bw - 3; wx += sx) for (let wy = top + 6; wy + h <= bottom; wy += sy) out.push([wx, wy, rnd() < p, ri])
  })
  return out
}
const midRects = []
for (let x = W0; x < W1;) {
  const w = 20 + 4 * Math.floor(rm() * 5), top = 196 + 4 * Math.floor(rm() * 7)
  midRects.push([x, top, w, GY + 8 - top])
  x += w + (rm() < 0.25 ? 4 : 0)
}
// three taller landmark towers so the centre skyline has something to read on a tall window
const marks = [[236, 150, 28], [372, 164, 24], [500, 172, 22]].map(([x, t, w]) => [x, t, w, GY + 8 - t])
const midAll = midRects.concat(marks)
const mid = rc(midAll)
const cells = gridCells(midAll, GY - 22, rw, 0.55)
// drop cells of ordinary buildings that a landmark now covers
const hidden = ([x, y, , ri]) => ri < midRects.length && marks.some(([mx, mt, mw]) => x + 3 > mx && x < mx + mw && y >= mt)
const wins = cells.filter((c) => c[2] && !hidden(c))
const unlit = winPath(cells.filter((c) => !c[2] && !hidden(c)))
const steady = winPath(wins.filter((_, i) => i % 4 === 0 && i % 8 < 4))
const steady2 = winPath(wins.filter((_, i) => i % 4 === 0 && i % 8 >= 4))
const group = (list, nowClass) => Array.from({ length: 8 }, (_, g) => `<path class="${nowClass} v${g}" d="${winPath(list.filter((_, k) => k % 8 === g), 3, 4)}"/>`).join('')
const winGroups = group(wins.filter((_, i) => i % 4 !== 0), 'w')
// roof gear on the mid buildings: AC units, vent stacks, small antennas, a few water tanks (bands go to the lighter `mr` path)
const tank = (x, y) => ({ body: [[x, y, 10, 8], [x + 2, y - 2, 6, 2], [x + 4, y - 4, 2, 2], [x + 1, y + 8, 2, 6], [x + 7, y + 8, 2, 6]], band: [[x, y + 3, 10, 1], [x + 1, y + 1, 1, 6]] })
const ra = lcg(99)
const gear = [], tbands = []
midAll.forEach(([x, top, w], i) => {
  const r = ra()
  if (r < 0.4) gear.push([x + 3, top - 3, 6, 3], [x + 4, top - 4, 4, 1])
  else if (r < 0.55 && w >= 24) { const t = tank(x + 4, top - 14); gear.push(...t.body); tbands.push(...t.band) }
  else if (r < 0.7) gear.push([x + w - 7, top - 6, 3, 6], [x + w - 8, top - 7, 5, 1])
  else if (r < 0.8) gear.push([x + (w >> 1), top - 10, 1, 10], [x + (w >> 1) - 2, top - 7, 5, 1])
  if (i >= midRects.length) gear.push([x + (w >> 1) - 1, top - 16, 2, 16])
})
const midRim = rc(midAll.flatMap(([x, top, w, h]) => [[x, top, w, 1], [x + w - 1, top, 1, h]]).concat(tbands))
const midGear = rc(gear)
// neon sign shapes (no letters): outline frames, stacked chevrons, diamonds, edge strips
const frame = (x, y, w, h, t = 2) => [[x, y, w, t], [x, y + h - t, w, t], [x, y, t, h], [x + w - t, y, t, h]]
const chev = (x, y, w, n, gap) => Array.from({ length: n }, (_, k) => Array.from({ length: w / 4 }, (_, i) => [[x + i * 2, y + k * gap + i * 2, 2, 2], [x + w - 2 - i * 2, y + k * gap + i * 2, 2, 2]]).flat()).flat()
const diamond = (cx, cy, r) => Array.from({ length: r / 2 + 1 }, (_, i) => [[cx - r + i * 2, cy - i * 2, 2, 2], [cx + r - 2 - i * 2, cy - i * 2, 2, 2], [cx - r + i * 2, cy + i * 2, 2, 2], [cx + r - 2 - i * 2, cy + i * 2, 2, 2]]).flat()
// a lit sign: soft outer halo, inner halo, bright core (stroke grows the rect shape by whole units, so it stays pixel-crisp)
const neon = (list, cls, s) => { const d = rc(list); return `<path class="no ${cls} ${s}" d="${d}"/><path class="nh ${cls} ${s}" d="${d}"/><path class="nc ${cls}" d="${d}"/>` }
const neonWide = [
  neon([[416, 238, 58, 2], [416, 244, 40, 2]], 'nA', 'q'),
  neon([[236, 152, 28, 2], [236, 152, 2, 12], [262, 152, 2, 12]], 'nB', 'q'),
  neon(frame(562, 246, 12, 14, 1).concat([[566, 250, 4, 6]]), 'nC', 'q'),
  neon([[372, 166, 24, 2], [372, 172, 24, 1]], 'nA', 'q'),
  neon([[519, 176, 2, 40]], 'nB', 'q'),
].join('')
const haze = rc([[W0, 128, 688, 5], [W0, 160, 688, 6], [W0, 196, 688, 8]])
const glow = rc([[W0, 112, 688, 40], [W0, 136, 688, 28], [W0, 156, 688, 22], [W0, 174, 688, 16], [W0, 190, 688, 12]].map(([x, y, w, h]) => [x, y, w, GY + 8 - y]))
const street = rc([[W0, 214, 688, 60], [W0, 232, 688, 40], [W0, 246, 688, 30]])
// near row along the bottom: low roofs, a water tank on stilts, antennas with cross bars
const near = rc([
  [150, 236, 60, 30], [160, 224, 4, 12], [186, 206, 3, 30], [180, 214, 15, 3], [196, 226, 16, 10],
  [410, 228, 70, 40], [424, 214, 3, 14], [446, 214, 3, 14], [420, 200, 32, 14], [426, 196, 20, 4], [466, 192, 3, 36],
  [20, 244, 70, 20], [520, 240, 80, 24], [330, 246, 50, 18],
])
const rim = rc([[150, 236, 60, 2], [410, 228, 70, 2], [20, 244, 70, 2], [520, 240, 80, 2], [330, 246, 50, 2], [420, 206, 32, 2], [422, 200, 2, 14], [426, 196, 20, 1], [470, 228, 1, 38], [210, 236, 1, 28]])
const nearGear = rc([[156, 230, 8, 6], [160, 228, 2, 2], [28, 240, 10, 4], [68, 238, 8, 6], [540, 234, 12, 6], [572, 236, 8, 4], [340, 241, 10, 5]])
const nearWins = winPath([[160, 244], [172, 244], [184, 244], [160, 254], [184, 254], [418, 250], [430, 250], [442, 256], [454, 250], [466, 256], [28, 252], [44, 252], [60, 252], [528, 248], [544, 254], [560, 250], [584, 256], [338, 252], [354, 256], [366, 252]])
const reds = [[186, 202], [466, 188]].map(([x, y], i) => `<rect class="rd r${i}" x="${x}" y="${y}" width="3" height="3"/>`).join('')
// corner towers: pinned to the lower left / right corner, viewBox 110x900 so they scale with the window height
const cornerFar = {
  l: [[0, 610, 30, 290], [30, 570, 18, 330], [48, 650, 24, 250], [72, 690, 20, 210], [38, 520, 3, 50], [20, 580, 2, 30]],
  r: [[80, 600, 30, 300], [62, 640, 18, 260], [40, 690, 22, 210], [90, 520, 3, 80], [100, 550, 3, 50]],
}
const cornerMid = { l: [[0, 660, 56, 240], [56, 700, 28, 200], [84, 750, 26, 150]], r: [[54, 670, 56, 230], [30, 730, 24, 170], [8, 770, 22, 130]] }
const cornerNear = {
  l: [[0, 760, 44, 140], [44, 810, 28, 90], [8, 730, 3, 30], [28, 730, 3, 30], [4, 704, 32, 26], [10, 698, 20, 6], [38, 680, 3, 80], [32, 694, 15, 3], [34, 706, 11, 3]],
  r: [[60, 780, 50, 120], [40, 830, 20, 70], [66, 750, 3, 30], [88, 750, 3, 30], [62, 724, 32, 26], [68, 718, 20, 6], [98, 690, 3, 90], [92, 704, 15, 3], [94, 716, 11, 3]],
}
const cornerRim = {
  l: [[0, 760, 44, 2], [44, 810, 28, 2], [4, 704, 32, 1], [4, 712, 32, 2], [4, 722, 32, 2], [6, 706, 2, 22], [10, 698, 20, 1], [0, 760, 1, 140]],
  r: [[60, 780, 50, 2], [40, 830, 20, 2], [62, 724, 32, 1], [62, 732, 32, 2], [62, 742, 32, 2], [64, 726, 2, 22], [68, 718, 20, 1], [109, 780, 1, 120]],
}
const cornerMidRim = {
  l: [[0, 660, 56, 2], [56, 700, 28, 2], [84, 750, 26, 2], [55, 660, 1, 240]],
  r: [[54, 670, 56, 2], [30, 730, 24, 2], [8, 770, 22, 2], [109, 670, 1, 230]],
}
const cornerGear = {
  l: [[6, 652, 12, 8], [8, 650, 6, 2], [22, 656, 8, 4], [60, 696, 10, 4], [74, 692, 6, 8], [88, 744, 10, 6], [90, 742, 4, 2]],
  r: [[62, 662, 12, 8], [64, 660, 6, 2], [80, 665, 8, 5], [34, 724, 10, 6], [36, 722, 4, 2], [10, 764, 10, 6], [12, 762, 4, 2]],
}
const cornerReds = { l: [[38, 675]], r: [[98, 685]] }
const cornerNeon = {
  l: neon(frame(30, 772, 11, 78, 2).concat(chev(32, 778, 8, 4, 14)), 'nA', 'p') + neon(diamond(70, 744, 8), 'nB', 'p') + neon([[58, 702, 24, 2]], 'nC', 'p'),
  r: neon(frame(68, 800, 11, 70, 2).concat(chev(70, 806, 8, 4, 13)), 'nB', 'p') + neon([[56, 676, 48, 2], [56, 682, 30, 2]], 'nA', 'p') + neon(diamond(24, 782, 8), 'nC', 'p'),
}
const rc2 = lcg(31), rc3 = lcg(41)
const cornerCells = { l: gridCells(cornerMid.l, 880, rc2, 0.6, [10, 12, 4, 5]), r: gridCells(cornerMid.r, 880, rc2, 0.6, [10, 12, 4, 5]) }
const cornerNearCells = { l: gridCells([[0, 760, 44], [44, 810, 28]].map(([x, y, w]) => [x, y, w]), 892, rc3, 0.4, [10, 12, 4, 5]), r: gridCells([[60, 780, 50], [40, 830, 20]], 892, rc3, 0.4, [10, 12, 4, 5]) }
const cornerStreet = rc([[0, 790, 110, 110], [0, 830, 110, 70], [0, 862, 110, 38]])
const corner = (k, ri) => {
  const lit = cornerCells[k].filter((c) => c[2]), nl = cornerNearCells[k].filter((c) => c[2])
  return `<path class="fr fgc" d="${rc(cornerFar[k])}"/><path class="nr mgc" d="${rc(cornerMid[k])}"/><path class="mr" d="${rc(cornerMidRim[k])}"/><path class="ac" d="${rc(cornerGear[k])}"/><path class="uw" d="${winPath(cornerCells[k].filter((c) => !c[2]), 4, 5)}"/><path class="sw" d="${winPath(lit.filter((_, i) => i % 3 === 0), 4, 5)}"/>${Array.from({ length: 8 }, (_, g) => `<path class="w v${g}" d="${winPath(lit.filter((_, i) => i % 3 !== 0 && i % 8 === g), 4, 5)}"/>`).join('')}<path class="gs" d="${cornerStreet}"/><path class="ng" d="${rc(cornerNear[k])}"/><path class="sw2" d="${winPath(nl, 4, 5)}"/><path class="rm" d="${rc(cornerRim[k])}"/>${cornerNeon[k]}${cornerReds[k].map(([x, y]) => `<rect class="rd r${ri}" x="${x}" y="${y}" width="4" height="4"/>`).join('')}`
}
// top strip: stars (dark only) and the moon / sun on the right edge
const rs = lcg(23)
const starPts = Array.from({ length: 64 }, (_, i) => {
  const x = i < 40 ? (rs() < 0.5 ? 6 + rs() * 100 : 534 + rs() * 100) : 6 + rs() * 628
  return [Math.round(x / 2) * 2, 4 + 2 * Math.floor(rs() * 90), i % 9 === 0 ? 3 : 2]
})
// a brighter star (size 3) also gets a thin cross; a few static warm / cool stars sit between the twinkling ones
const starShape = ([x, y, s]) => `M${x} ${y}h${s}v${s}h${-s}z` + (s === 3 ? `M${x - 3} ${y + 1}h9v1h-9zM${x + 1} ${y - 3}h1v9h-1z` : '')
const starGroup = (g) => `<path class="st t${g}" d="${starPts.filter((_, i) => i % 6 === g).map(starShape).join('')}"/>`
const tint = (cls, pts) => `<path class="st ${cls}" d="${pts.map(([x, y, s]) => `M${x} ${y}h${s}v${s}h${-s}z`).join('')}"/>`
const tints = tint('sa', [[40, 60, 3], [150, 24, 2], [96, 120, 2], [600, 70, 2], [560, 110, 3], [30, 150, 2], [620, 160, 2]]) + tint('sb', [[70, 30, 2], [120, 90, 3], [540, 52, 2], [610, 130, 2], [20, 100, 2], [545, 160, 2]])
const moonCells = disc(298, 20, 6, 2, (i, j) => (i - 3) * (i - 3) + (j + 1) * (j + 1) <= 30)
const moon = rc(moonCells)
const maria = rc([[588, 40, 2, 2], [586, 44, 2, 2], [590, 34, 2, 2], [584, 38, 2, 2]])
const halo = (cx, cy, r, c, a) => `<path fill="${c}" fill-opacity="${a}" d="${rc(disc(cx, cy, r, 2))}"/>`
const moonHalo = halo(298, 20, 12, '#cfd8ff', 0.05) + halo(298, 20, 10, '#cfd8ff', 0.06) + halo(298, 20, 8, '#cfd8ff', 0.07)
const sun = rc(disc(298, 36, 6, 2))
const sunHalo = halo(298, 36, 13, '#fff1a8', 0.12) + halo(298, 36, 11, '#fff1a8', 0.14) + halo(298, 36, 9, '#fff1a8', 0.2) + halo(298, 36, 7, '#fff7c8', 0.5)
const bands = Array.from({ length: 8 }, (_, i) => `<rect class="b${i}" y="${i * 80}" width="360" height="80"/>`).join('')
const delays = Array.from({ length: 8 }, (_, i) => `.v${i}{animation-delay:-${(i * 7 + 3) % 44}s;animation-duration:${40 + i * 2}s}`).join('')
const lamp = ['#ffd36b', '#ff9f4a', '#8fe9ff', '#fff1b8', '#ff9ad5', '#cfe0ff', '#ffd36b', '#ffb866'].map((c, i) => `.v${i}{color:${c}}`).join('')
// hard-banded vertical gradient (4 flat bands, no soft ramp): classes `${pre}0..3` colour the bands
const gradBands = (id, y1, y2, pre) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y1}" x2="0" y2="${y2}">${[0, 1, 2, 3].map((i) => `<stop offset="${i / 4}" class="${pre}${i}"/><stop offset="${(i + 1) / 4}" class="${pre}${i}"/>`).join('')}</linearGradient>`
const defs = `<defs>${gradBands('gfW', 140, 262, 'f')}${gradBands('gmW', 190, 262, 'm')}${gradBands('gfC', 520, 900, 'f')}${gradBands('gmC', 660, 900, 'm')}</defs>`
const pin = (al, vb, body) => `<svg x="0" y="0" width="100%" height="100%" viewBox="${vb}" preserveAspectRatio="${al}" overflow="visible">${body}</svg>`

const scene = `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" shape-rendering="crispEdges">
<style>
.b0{fill:#8c7bc2}.b1{fill:#b98ac0}.b2{fill:#e093b4}.b3{fill:#f5a7a0}.b4{fill:#ffbb94}.b5{fill:#ffcf92}.b6{fill:#ffe0a0}.b7{fill:#ffecb8}
.f0{stop-color:#b27ba6}.f1{stop-color:#bb7fa4}.f2{stop-color:#c8869f}.f3{stop-color:#d6919f}
.m0{stop-color:#7f4f80}.m1{stop-color:#8a5683}.m2{stop-color:#9a5f84}.m3{stop-color:#ad6a86}
.fgw{fill:url(#gfW)}.fgc{fill:url(#gfC)}.mgw{fill:url(#gmW)}.mgc{fill:url(#gmC)}
.ng{fill:#47295f}.rm{fill:#7a4a96}.mr{fill:#c98ab0}.ac{fill:#9a6492}.uw{fill:#5a3a62;fill-opacity:0.35}
.rd{fill:#e03a3a;opacity:0.85}
.hz{fill:#fff1c8;fill-opacity:0.45}.gl{fill:#ffd9a0;fill-opacity:0.07}.gs{fill:#ffd9a0;fill-opacity:0.1}
.st{display:none}.sa{fill:#ffe2b0}.sb{fill:#9fd0ff}
.w,.sw,.sw2{fill:currentColor;stroke:currentColor;stroke-opacity:0.22;stroke-width:2}.sw{color:#ffd36b}.sw2{color:#9fe4f5}
.w{color:#ffe39a;animation:lit 40s linear infinite}
.d{display:none}
.rd{animation:blink 5s ease-in-out infinite}.r1{animation-duration:7s;animation-delay:-2s}.r2{animation-duration:6s;animation-delay:-4s}.r3{animation-duration:8s;animation-delay:-3s}
.no,.nh{fill:none;stroke:currentColor;stroke-linejoin:miter}.nc{fill:currentColor}
.no.p{stroke-width:9;stroke-opacity:0.09}.nh.p{stroke-width:5;stroke-opacity:0.22}.no.q{stroke-width:5;stroke-opacity:0.09}.nh.q{stroke-width:3;stroke-opacity:0.22}
.nA{color:#e0149a}.nB{color:#0aa2c0}.nC{color:#d49a00}
@keyframes blink{0%,100%{opacity:0.15}50%{opacity:1}}
.t0{animation:tw 5s ease-in-out infinite}.t1{animation:tw 7s ease-in-out -2s infinite}.t2{animation:tw 6s ease-in-out -4s infinite}.t3{animation:tw 9s ease-in-out -6s infinite}.t4{animation:tw 8s ease-in-out -1s infinite}.t5{animation:tw 5.5s ease-in-out -3s infinite}
@keyframes tw{0%,100%{opacity:0.9}50%{opacity:0.35}}
.lf{animation:df 320s linear infinite alternate}
.lm{animation:dm 240s linear infinite alternate}
@keyframes df{to{transform:translateX(-4px)}}
@keyframes dm{to{transform:translateX(-8px)}}
${delays}${lamp}
@keyframes lit{0%{opacity:0}5%{opacity:1}86%{opacity:1}92%{opacity:0}100%{opacity:0}}
@media (prefers-color-scheme: dark){
.b0{fill:#050816}.b1{fill:#080c20}.b2{fill:#0c1130}.b3{fill:#111640}.b4{fill:#171c4e}.b5{fill:#1e2360}.b6{fill:#272a70}.b7{fill:#2f2f78}
.f0{stop-color:#30377f}.f1{stop-color:#3a4290}.f2{stop-color:#4a4a9a}.f3{stop-color:#5c4f9e}
.m0{stop-color:#0b0f2c}.m1{stop-color:#10123a}.m2{stop-color:#1a1644}.m3{stop-color:#2a1b4c}
.ng{fill:#03040e}.rm{fill:#2c3374}.mr{fill:#2c3580}.ac{fill:#1a2058}.uw{fill:#3a4290;fill-opacity:0.3}.rd{fill:#ff5a5a}
.st{display:inline;fill:#d8dcff}.sa{fill:#ffe2b0}.sb{fill:#9fd0ff}.hz{fill:#ff7ab8;fill-opacity:0.06}.gl{fill:#ff7ab8;fill-opacity:0.05}.gs{fill:#ff8a4c;fill-opacity:0.07}
.sw{color:#ffd36b}.sw2{color:#8fe9ff}
.nA{color:#ff4fd0}.nB{color:#35e6ff}.nC{color:#ffe14f}
.l{display:none}.d{display:inline}
}
</style>
${defs}
${pin('xMidYMid slice', '0 0 360 640', bands)}
${pin('xMidYMin meet', '0 0 640 400', `<g class="d">${moonHalo}<path fill="#fff3c4" d="${moon}"/><path fill="#e3d49a" d="${maria}"/></g><g class="l">${sunHalo}<path fill="#fff1a8" d="${sun}"/></g>${[0, 1, 2, 3, 4, 5].map(starGroup).join('')}${tints}`)}
${pin('xMidYMax meet', '0 0 640 260', `<path class="gl" d="${glow}"/><g class="lf"><path class="hz" d="${haze}"/><path class="fr fgw" d="${far}"/></g><g class="lm"><path class="nr mgw" d="${mid}"/><path class="mr" d="${midRim}"/><path class="ac" d="${midGear}"/><path class="uw" d="${unlit}"/><path class="sw" d="${steady}"/><path class="sw2" d="${steady2}"/>${winGroups}</g><path class="gs" d="${street}"/><g><path class="ng" d="${near}"/><path class="rm" d="${rim}"/><path class="ac" d="${nearGear}"/><path class="sw" d="${nearWins}"/>${neonWide}${reds}</g>`)}
${pin('xMinYMax meet', '0 0 110 900', corner('l', 3))}
${pin('xMaxYMax meet', '0 0 110 900', corner('r', 2))}
</svg>`

const HEX = '#a86e24'
// arcade-a's dotted-dot bubble (notched corners, dotted lines along the four corner arms), recoloured to the amber of this city
const body = 'M8 0H88V4H92V8H96V88H92V92H88V96H8V92H4V88H0V8H4V4H8Z'
const dots = rc(corners([[12, 5, 3, 3], [19, 5, 3, 3], [5, 12, 3, 3], [5, 19, 3, 3]]))
const card = [
  { d: body, color: 'bg-assistant-message' },
  { d: dots, color: HEX },
]
// user bubble: same body, a short dotted corner pair top-left and bottom-right in the assistant colour
const tag = [
  { d: body, color: 'bg-user-message' },
  { d: rc([[10, 5, 3, 3], [17, 5, 3, 3], [5, 10, 3, 3], [76, 88, 3, 3], [83, 88, 3, 3], [88, 83, 3, 3]]), color: 'bg-assistant-message' },
]

const NAMES = { 'bg-user-message': '#ffc58a', 'bg-assistant-message': '#fff6ea' }
const paths = (list) => list.map((p) => `<path d="${p.d}" fill="${NAMES[p.color] ?? p.color}"/>`).join('')

export default {
  id: 'arcade-b',
  theme: 'arcade',
  title: '픽셀 도시 밤',
  concept: '멀리 별 아래 스카이라인, 가운데 창문이 하나씩 켜지는 빌딩, 가장자리엔 옥상 안테나와 물탱크가 겹쳐 서서 아주 천천히 어긋나는 밤 도시 (라이트는 노을 진 도시)',
  mood: ['3겹 도트 도시', '켜지는 창문', '점선 도트 말풍선', '노을과 밤'],
  mouse: '클릭하면 가까운 창문 하나가 켜지며 작은 불빛이 퐁 하고 번져요',
  colors: {
    label: 'Pixel City',
    roles: { accent: '#ffc857', danger: '#ff6b6b', success: '#6bd68a', warning: '#ff9a3c', pro: '#b79cf2' },
    light: {
      roles: { accent: '#b4530a', danger: '#c23a3a', success: '#2e8a4f', warning: '#a55a0a', pro: '#6a4fa3' },
      gray: { anchors: { 'surface-0': '#f6dccb', 'surface-1': '#fbe8da', 'surface-2': '#fff4ea', 'surface-3': '#fff4ea', 'text-primary': '#3a1f2e', 'text-secondary': '#5a3a48', 'text-muted': '#6f4f5c' } },
    },
    dark: {
      gray: { anchors: { 'surface-0': '#070a1a', 'surface-1': '#0e1330', 'surface-2': '#141a3c', 'surface-3': '#181f46', 'text-primary': '#fff3d6', 'text-secondary': '#dccfae', 'text-muted': '#b0a584' } },
    },
  },
  messageColors: {
    light: { 'bg-user-message': '#ffc58a', 'bg-assistant-message': '#fff6ea', 'text-user-message': '#3a1f2e', 'text-assistant-message': '#3a1f2e' },
    dark: { 'bg-user-message': '#6a4414', 'bg-assistant-message': '#10183a', 'text-user-message': '#fff3d6', 'text-assistant-message': '#fff3d6' },
  },
  style: {
    Text: { fontFamily: ['mono'], fontSize: 14, lineHeight: 21 },
    Heading: { fontWeight: 'bold', fontSize: 16, lineHeight: 22, color: 'text-assistant-message' },
    UserMessage: {
      color: 'text-user-message', backgroundColor: 'bg-user-message', paddingTop: 10, paddingBottom: 10, paddingLeft: 16, paddingRight: 16,
      fill: { vector: { viewBox: 96, slice: 24, paths: tag } },
    },
    AssistantMessage: {
      color: 'text-assistant-message', backgroundColor: 'bg-assistant-message', paddingTop: 16, paddingBottom: 16, paddingLeft: 20, paddingRight: 20,
      fill: { vector: { viewBox: 96, slice: 24, paths: card } },
    },
    ToolUse: { color: 'text-primary', fontFamily: ['mono'], backgroundColor: 'surface-1', radius: 0, paddingX: 10 },
  },
  scene,
  assets: [
    { name: '점선 도트 말풍선', kind: 'decoration', svg: assetSvg(96, 96, paths(card)) },
    { name: '픽셀 태그 말풍선', kind: 'decoration', svg: assetSvg(96, 96, paths(tag)) },
    { name: '픽셀 도시 밤 (배경)', kind: 'scene', svg: scene },
    { name: '픽셀 달', kind: 'scene', svg: assetSvg(56, 56, `<g transform="translate(-580 -24)"><path fill="#fff3c4" d="${moon}"/></g>`) },
    { name: '불 켜진 건물', kind: 'scene', svg: assetSvg(48, 96, `<rect x="4" y="8" width="40" height="88" fill="#1a1f50"/>${[0, 1, 2, 3, 4, 5].flatMap((r) => [0, 1, 2, 3].map((c) => `<rect x="${9 + c * 9}" y="${16 + r * 13}" width="4" height="6" fill="${(r + c) % 2 ? '#ffd36b' : '#3a4080'}"/>`)).join('')}`) },
  ],
}
