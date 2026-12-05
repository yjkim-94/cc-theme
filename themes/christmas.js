// christmas-b: a white snowfield with a slow bulb string on the top edge and holly on the bubble corners. Light = bright snow day with red accents, dark = snowfield at night with softly glowing snow. Everything is baked gradients plus a few static grain filters; only the flakes and the bulb glow move.
let seed = 7
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647

const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mixc = (a, b, t) => '#' + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * t).toString(16).padStart(2, '0')).join('')
const f1 = (n) => +n.toFixed(1)
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

// One falling layer in a w x 1000 field: the flakes plus a copy 1000 above, so the loop has no seam; the plain markup is the resting scatter.
const layer = (cls, n, rMin, rMax, w) => {
  const pts = Array.from({ length: n }, () => { const r = rMin + rnd() * (rMax - rMin); return [r + rnd() * (w - 2 * r), rnd() * 1000, r] }) // x kept r..w-r so no flake is cut at the strip edge
  const one = (dy) => pts.map(([x, y, r]) => `<circle class="fk" cx="${x.toFixed(0)}" cy="${(y + dy).toFixed(0)}" r="${r.toFixed(1)}"/>`).join('')
  return `<g class="${cls}">${one(0)}${one(-1000)}</g>`
}
// Flakes fall mostly in the two side margins (18% strips); a few tiny ones cross the middle.
const margin = () => `${layer('l1', 9, 1.4, 2, 180)}${layer('l2', 5, 2.2, 3, 180)}${layer('l3', 2, 3, 3.5, 180)}`

// Static sparkle: thresholded noise, kept only where the shape is (white specks, or blue-grey specks for texture in the light mode).
const grainF = (id, freq, sd, thr, rgb) => `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="${sd}"/><feColorMatrix type="matrix" values="0 0 0 0 ${rgb[0]} 0 0 0 0 ${rgb[1]} 0 0 0 0 ${rgb[2]} 0 0 0 16 ${-16 * thr}"/><feComposite in2="SourceAlpha" operator="in"/></filter>`

// Bulb string (from christmas-c): each bulb's glow fades in and out over 7-9 s with its own delay, so they never blink together. Glass = pear shape with a lit core, rim shade, a specular streak and a dot; metal socket with rings; the wire is a dark strand with a light dashed strand over it, which reads as twisted.
const BULB = ['#ff5a5f', '#ffc24b', '#56d68a', '#58a6ff', '#ff8fd1']
const bulbGrads = BULB.map((c, i) => `<radialGradient id="g${i}"><stop offset="0" stop-color="${c}" stop-opacity="0.95"/><stop offset="0.35" stop-color="${c}" stop-opacity="0.4"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`
  + `<radialGradient id="b${i}" cx="0.4" cy="0.34" r="0.78"><stop offset="0" stop-color="${mixc(c, '#ffffff', 0.72)}"/><stop offset="0.42" stop-color="${c}"/><stop offset="1" stop-color="${mixc(c, '#000000', 0.5)}"/></radialGradient>`).join('')
  + '<linearGradient id="mt" x1="0" y1="0" x2="1" y2="0"><stop class="m0" offset="0"/><stop class="m1" offset="0.45"/><stop class="m2" offset="1"/></linearGradient>'
const bulb = (x, y, i) => {
  const rest = [0.95, 0.3, 0.7, 0.45, 0.85][i % 5]
  const c = i % 5
  const glass = `M${x - 3.2} ${y + 5}C${x - 8.2} ${y + 9} ${x - 7} ${y + 22} ${x} ${y + 23}C${x + 7} ${y + 22} ${x + 8.2} ${y + 9} ${x + 3.2} ${y + 5}Z`
  return `<g><circle cx="${x}" cy="${y + 14}" r="13" fill="url(#g${c})" opacity="0.22"/>`
    + `<rect x="${x - 3}" y="${y - 1}" width="6" height="7" rx="1" fill="url(#mt)"/><path class="ring" d="M${x - 3} ${y + 1.2}h6M${x - 3} ${y + 3.2}h6"/>`
    + `<path class="glass" d="${glass}" fill="url(#b${c})"/>`
    + `<g class="glow" opacity="${rest}" style="animation-duration:${7 + (i % 3)}s;animation-delay:-${(i * 1.3).toFixed(1)}s"><circle class="bhalo" cx="${x}" cy="${y + 14}" r="26" fill="url(#g${c})"/><ellipse cx="${x}" cy="${y + 14}" rx="3.6" ry="5.6" fill="#fffbe8" fill-opacity="0.85"/></g>`
    + `<path d="M${x + 4.6} ${y + 12}Q${x + 5} ${y + 18} ${x + 1.5} ${y + 21.2}" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="0.9" stroke-linecap="round"/>`
    + `<ellipse cx="${x - 3}" cy="${y + 11}" rx="1.3" ry="3.4" transform="rotate(14 ${x - 3} ${y + 11})" fill="#fff" fill-opacity="0.9"/><circle cx="${x - 1.2}" cy="${y + 17.5}" r="0.8" fill="#fff" fill-opacity="0.75"/></g>`
}
// n bulbs, gap apart from x0, on a string that sags between them; width w closes the wire at both ends.
const stringOf = (n, gap, x0, w) => {
  const xs = Array.from({ length: n }, (_, i) => x0 + i * gap)
  const wire = 'M-4 3' + xs.map((x, i) => (i === 0 ? `L${x} 6` : `Q${x - gap / 2} 13 ${x} 6`)).join('') + `L${w + 4} 3`
  return `<path class="wire" d="${wire}"/><path class="twist" d="${wire}"/>${xs.map((x, i) => bulb(x, 6, i)).join('')}`
}
const bulbString = stringOf(9, 39.5, 22, 360)
const bulbStrip = stringOf(15, 46, 34, 720)
const bulbCss = '.wire{fill:none;stroke:#2f6a45;stroke-width:2.2}.twist{fill:none;stroke:#8fcf9f;stroke-width:0.9;stroke-dasharray:2.4 1.8 1 2.6 3 1.5;stroke-opacity:0.85}.ring{fill:none;stroke:#4d4a3a;stroke-width:0.6;stroke-opacity:0.7}.glass{stroke:#3b4a3d;stroke-width:0.6;stroke-opacity:0.7;fill-opacity:0.92}.m0{stop-color:#a9a58e}.m1{stop-color:#ece7cc}.m2{stop-color:#6c6853}.bhalo{opacity:0.5}.glow{animation:fade 8s ease-in-out infinite}@keyframes fade{0%,100%{opacity:0.15}35%,65%{opacity:1}}'
const bulbDark = '.wire{stroke:#1e5a36}.twist{stroke:#3f9a63;stroke-opacity:0.6}.ring{stroke:#0a0a08}.glass{stroke:none;fill-opacity:0.6}.m0{stop-color:#3b3b30}.m1{stop-color:#77775f}.m2{stop-color:#1a1a14}.bhalo{opacity:1}'

// Fir: four drooping tiers (three for the small ones), each with a side-lit gradient, a shaded top where the tier above overhangs, bough lines, and a snow clump with a blue underside and sparkle grain. Local box: x -3..55, y 0..100.
const FIR = [[0, 30, 15], [14, 52, 21], [30, 74, 26], [48, 94, 29]]
const FIR_S = [[0, 36, 17], [20, 64, 24], [44, 94, 29]]
// Needle-serrated hem: tips and notches alternate along the lower edge, each jittered, so no two boughs match.
const tierD = (y0, y1, hw) => {
  const L = 26 - hw, n = 9, step = (2 * hw) / n
  let d = `M26 ${y0}Q${f1(26 - hw * 0.45)} ${f1(y0 + (y1 - y0) * 0.55)} ${f1(L)} ${y1 - 3}`
  for (let i = 1; i <= n; i++) {
    const x = L + i * step
    d += `L${f1(x - step / 2 + (rnd() - 0.5) * step * 0.5)} ${f1(y1 + 2 + rnd() * 3.2)}L${f1(x)} ${i === n ? y1 - 3 : f1(y1 - 2.6 + rnd() * 1.6)}`
  }
  return d + `Q${f1(26 + hw * 0.45)} ${f1(y0 + (y1 - y0) * 0.55)} 26 ${y0}Z`
}
const sub = (P0, P1, P2, t) => { const A = lerp(P0, P1, t), B = lerp(P1, P2, t); return [A, lerp(A, B, t)] }
// Snow lying on the tier: a different reach on each side and four lumps of uneven depth along its lower edge.
const capD = (y0, y1, hw) => {
  const P0 = [26, y0], P1 = [26 - hw * 0.45, y0 + (y1 - y0) * 0.55], P2 = [26 - hw, y1 - 3]
  const [AL, ML] = sub(P0, P1, P2, 0.52 + rnd() * 0.12), [AR, MR] = sub(P0, P1, P2, 0.56 + rnd() * 0.2)
  const rx = 52 - MR[0], seg = (rx - ML[0]) / 4
  let d = `M26 ${y0}Q${f1(AL[0])} ${f1(AL[1])} ${f1(ML[0])} ${f1(ML[1])}`
  for (let i = 0; i < 4; i++) d += `Q${f1(ML[0] + seg * (i + 0.5))} ${f1(ML[1] + 3 + rnd() * 4.5)} ${f1(ML[0] + seg * (i + 1))} ${f1(i === 3 ? MR[1] : ML[1] + (rnd() - 0.4) * 3)}`
  return d + `Q${f1(52 - AR[0])} ${f1(AR[1])} 26 ${y0}Z`
}
// A clump of snow that has slid past the hem.
const clump = (x, y) => { const r = 2 + rnd() * 1.6, d = `M${f1(x - r - 1)} ${f1(y + 1.2)}Q${f1(x - r - 1.2)} ${f1(y - 2.6)} ${f1(x - 0.5)} ${f1(y - 2.2)}Q${f1(x + r)} ${f1(y - 3.2)} ${f1(x + r + 1)} ${f1(y + 1)}Q${f1(x)} ${f1(y + 2.6)} ${f1(x - r - 1)} ${f1(y + 1.2)}Z`; return `<path class="ssh" d="${d}" transform="translate(0 1.2)"/><path d="${d}" fill="url(#sn)"/>` }
const pine = (x, y, s, rich = true) => {
  const tiers = rich ? FIR : FIR_S
  let g = `<ellipse cx="26" cy="99.5" rx="33" ry="4.4" fill="url(#cs)"/><path d="M23 86H29L29.7 100H22.3Z" fill="url(#tk)"/><path class="bark" d="M24.6 90V99M27.2 89V98.5"/>`
  for (let k = tiers.length - 1; k >= 0; k--) {
    const [y0, y1, w0] = tiers[k]
    const hw = w0 * (0.93 + rnd() * 0.14), tilt = (rnd() - 0.5) * 5
    const d = tierD(y0, y1, hw)
    const cap = capD(y0, y1, hw)
    g += `<g transform="rotate(${f1(tilt)} 26 ${f1((y0 + y1) / 2)})"><path class="pt" d="${d}" fill="url(#fg)"/><path d="${d}" fill="url(#fv)"/>`
    if (rich) {
      // short curved needle clusters that end inside the tier
      let nd = ''
      for (let j = -2; j <= 2; j++) { const sx = 26 + j * hw * 0.2, ym = y0 + (y1 - y0) * (0.5 + rnd() * 0.1), ex = sx + j * hw * 0.07; nd += `M${f1(sx)} ${f1(ym)}Q${f1(sx + j * 1.5)} ${f1(ym + (y1 - 4 - ym) * 0.6)} ${f1(ex)} ${f1(y1 - 4.5 - rnd() * 2)}` }
      g += `<path class="bo" d="${nd}"/>`
      for (let c = 0; c < 3; c++) g += clump(26 + (rnd() - 0.5) * 1.5 * hw, y1 - 1.5 + rnd())
    }
    g += `<path class="ssh" d="${cap}" transform="translate(0 1.6)"/><path d="${cap}" fill="url(#sn)"/>`
    if (rich) g += `<path d="${cap}" fill="#fff" filter="url(#gr)"/>`
    g += '</g>'
  }
  if (rich) g += '<path class="gl" d="M20 12V16M18 14H22M33 40V45M30.5 42.5H35.5M14 64V67M12.5 65.5H15.5"/>'
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`
}
const pineDefs = '<linearGradient id="fg" x1="0" y1="0" x2="1" y2="0"><stop class="p0" offset="0"/><stop class="p1" offset="0.3"/><stop class="p2" offset="0.56"/><stop class="p3" offset="1"/></linearGradient>'
  + '<linearGradient id="fv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.34"/><stop offset="0.45" stop-color="#000" stop-opacity="0"/></linearGradient>'
  + '<linearGradient id="sn" x1="0" y1="0" x2="0" y2="1"><stop class="s0" offset="0"/><stop class="s1" offset="1"/></linearGradient>'
  + '<linearGradient id="tk" x1="0" y1="0" x2="1" y2="0"><stop class="t0" offset="0"/><stop class="t1" offset="1"/></linearGradient>'
  + '<radialGradient id="cs"><stop class="cs0" offset="0"/><stop class="cs1" offset="1"/></radialGradient>'
  + grainF('gr', 0.7, 3, 0.7, [1, 1, 1])
const pineCss = '.p0{stop-color:#5fae88}.p1{stop-color:#3f7d62}.p2{stop-color:#1f4636}.p3{stop-color:#2f6650}.s0{stop-color:#ffffff}.s1{stop-color:#d9e6f5}.ssh{fill:#8fb0d4;fill-opacity:0.75}.t0{stop-color:#a07a52}.t1{stop-color:#5e4329}.bark{fill:none;stroke:#3d2a17;stroke-opacity:0.5;stroke-width:0.6}.bo{fill:none;stroke:#1d4634;stroke-opacity:0.45;stroke-width:0.7;stroke-linecap:round}.gl{fill:none;stroke:#fff;stroke-width:0.7;stroke-linecap:round}.cs0{stop-color:#5d82b0;stop-opacity:0.5}.cs1{stop-color:#5d82b0;stop-opacity:0}.pt{stroke:none}'
const pineDark = '.p0{stop-color:#1f4350}.p1{stop-color:#0e2433}.p2{stop-color:#040a15}.p3{stop-color:#0a1c2a}.s0{stop-color:#eef4ff}.s1{stop-color:#8ba5d1}.ssh{fill:#2c4678;fill-opacity:0.85}.t0{stop-color:#2a2a38}.t1{stop-color:#0b0b13}.bark{stroke:#000;stroke-opacity:0.5}.bo{stroke:#02070f;stroke-opacity:0.6}.cs0{stop-color:#02060f;stop-opacity:0.55}.cs1{stop-color:#02060f;stop-opacity:0}.pt{stroke:#8fb0e6;stroke-opacity:0.38;stroke-width:0.5}'

// Far firs on the horizon: one flat haze colour, only in the side margins.
const far = (x, y, h) => `<path class="far" d="M${x} ${y - h}L${f1(x - h * 0.2)} ${f1(y - h * 0.55)}H${f1(x - h * 0.11)}L${f1(x - h * 0.28)} ${y}H${f1(x + h * 0.28)}L${f1(x + h * 0.11)} ${f1(y - h * 0.55)}H${f1(x + h * 0.2)}Z"/>`
const GROUND = 'M-6 30L0 30Q120 16 250 44T500 58T750 44T1000 24L1006 24V118H-6Z'
const DRIFT = 'M-6 22L0 22Q120 4 270 30T520 40T770 26T1000 8L1006 8V118H-6Z'

// No viewBox on the root: its percentages then mean the real window, so each pinned svg below keeps to its edge; only the sky is cropped (slice).
const scene = `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
<style>
.skyTop{stop-color:#cfe2f5}
.sk1{stop-color:#dcebf8}
.sk2{stop-color:#eef5fc}
.skyBot{stop-color:#fdf4ec}
.vg{stop-color:#6f8fb5;stop-opacity:0.2}
.hz{stop-color:#ffffff;stop-opacity:0.8}
.gr0{stop-color:#ffffff}
.gr1{stop-color:#f7fafe}
.gr2{stop-color:#eaf2fa}
.dr0{stop-color:#dce8f5}
.dr1{stop-color:#eef4fb}
.drm{fill:none;stroke:#e6eff8;stroke-width:1.2}
.ground{stroke:#d6e4f1;stroke-width:1.5}
.far{fill:#c3d5e8}
.hl{fill:#e2ecf7}
.cl0{stop-color:#ffffff;stop-opacity:0.7}
.cl1{stop-color:#ffffff;stop-opacity:0.28}
.dsh{stop-color:#9fbfe0;stop-opacity:0.42}
.spb{opacity:0.35}
.spw{opacity:0.9}
.spd{opacity:0.9}
.moon{opacity:0.25}
.mria{display:none}
.mo0{stop-color:#ffffff}
.mo1{stop-color:#eaf0f9}
.mo2{stop-color:#bccadf}
.mh0{stop-color:#9db9e8;stop-opacity:0}
.mh1{stop-color:#9db9e8;stop-opacity:0}
.fk{fill:#ffffff;stroke:#7fa6cf;stroke-width:0.6}
${pineCss}
${bulbCss}
.l1{animation:drift 70s linear infinite}
.l2{animation:drift 48s linear infinite}
.l3{animation:drift 34s linear infinite}
@keyframes drift{from{transform:translateY(0)}to{transform:translateY(1000px)}}
@media (prefers-color-scheme: dark){
.skyTop{stop-color:#091328}
.sk1{stop-color:#0d1b38}
.sk2{stop-color:#152a50}
.skyBot{stop-color:#1a2d52}
.vg{stop-color:#000000;stop-opacity:0.5}
.hz{stop-color:#2b4a82;stop-opacity:0.25}
.gr0{stop-color:#2c4170}
.gr1{stop-color:#2c4170}
.gr2{stop-color:#233861}
.dr0{stop-color:#1c3158}
.dr1{stop-color:#1d3459}
.drm{stroke:#9db9e8;stroke-opacity:0}
.ground{stroke:#a9bde2;stroke-width:2}
.far{fill:#243b69}
.hl{fill:#1b3058}
.cl0{stop-color:#5b7cb8;stop-opacity:0.3}
.cl1{stop-color:#5b7cb8;stop-opacity:0.12}
.dsh{stop-color:#0a1530;stop-opacity:0.5}
.spb{opacity:0}
.spw{opacity:0.08}
.spd{opacity:0}
.moon{opacity:1}
.mria{display:inline}
.mo0{stop-color:#fff8e2}
.mo1{stop-color:#e4e9f3}
.mo2{stop-color:#a9b8d4}
.mh0{stop-color:#9db9e8;stop-opacity:0.55}
.mh1{stop-color:#9db9e8;stop-opacity:0.16}
.fk{fill:#eef4ff;stroke:none}
${pineDark}
${bulbDark}
}
</style>
<defs>${bulbGrads}${pineDefs}<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop class="skyTop" offset="0"/><stop class="sk1" offset="0.35"/><stop class="sk2" offset="0.72"/><stop class="skyBot" offset="1"/></linearGradient>
<radialGradient id="vg" cx="0.5" cy="0.5" r="0.75"><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop class="vg" offset="1"/></radialGradient>
<linearGradient id="hz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop class="hz" offset="1"/></linearGradient>
<linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop class="gr0" offset="0"/><stop class="gr1" offset="0.35"/><stop class="gr2" offset="1"/></linearGradient>
<linearGradient id="df" x1="0" y1="0" x2="0" y2="1"><stop class="dr0" offset="0"/><stop class="dr1" offset="1"/></linearGradient>
<linearGradient id="ds" x1="0" y1="0" x2="0" y2="1"><stop class="dsh" offset="0"/><stop offset="1" stop-color="#9fbfe0" stop-opacity="0"/></linearGradient>
<radialGradient id="mb" cx="0.38" cy="0.34" r="0.8"><stop class="mo0" offset="0"/><stop class="mo1" offset="0.55"/><stop class="mo2" offset="1"/></radialGradient>
<radialGradient id="mh"><stop class="mh0" offset="0.25"/><stop class="mh1" offset="0.55"/><stop offset="1" stop-color="#9db9e8" stop-opacity="0"/></radialGradient>
<filter id="mr" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="0.7"/></filter><radialGradient id="cg"><stop class="cl0" offset="0"/><stop class="cl1" offset="0.55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>${grainF('gw', 0.55, 5, 0.72, [1, 1, 1])}${grainF('gb', 0.9, 9, 0.75, [0.45, 0.62, 0.8])}</defs>
<svg x="0" y="0" width="100%" height="100%" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice"><rect width="360" height="640" fill="url(#sky)"/><rect y="470" width="360" height="170" fill="url(#hz)"/><rect width="360" height="640" fill="url(#vg)"/></svg>
<svg x="0" y="10%" width="18%" height="30%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" class="moon"><circle cx="50" cy="50" r="48" fill="url(#mh)"/><circle cx="50" cy="50" r="13" fill="url(#mb)"/><g class="mria" filter="url(#mr)" fill="#8794b0" fill-opacity="0.2"><path d="M42 44Q43.5 40.5 48 41Q51.5 40 52 43.5Q50.5 46.5 47 47.5Q44 48.5 42 44Z"/><path d="M52.5 45Q56 42.5 58 47Q57.5 51 54 51.5Q51 49.5 52.5 45Z"/><path d="M43.5 53Q48 51.5 52 55Q50.5 59 46 58.5Q42.5 57.5 43.5 53Z"/><circle cx="56" cy="53" r="1.2"/><circle cx="46" cy="59.5" r="0.9"/></g></svg>
<svg x="0" y="0" width="18%" height="100%" viewBox="0 0 180 1000" preserveAspectRatio="xMidYMid slice"><g fill="url(#cg)"><ellipse cx="10" cy="420" rx="170" ry="24"/><ellipse cx="60" cy="458" rx="115" ry="14"/><ellipse cx="0" cy="690" rx="170" ry="28"/></g></svg>
<svg x="82%" y="0" width="18%" height="100%" viewBox="0 0 180 1000" preserveAspectRatio="xMidYMid slice"><g fill="url(#cg)"><ellipse cx="170" cy="330" rx="170" ry="24"/><ellipse cx="120" cy="368" rx="115" ry="14"/><ellipse cx="180" cy="640" rx="170" ry="28"/></g></svg>
<svg x="0" y="0" width="100%" height="100%" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">${layer('l1', 5, 1.2, 1.6, 1000)}${layer('l2', 3, 1.6, 2, 1000)}</svg>
<svg x="0" y="0" width="18%" height="100%" viewBox="0 0 180 1000" preserveAspectRatio="xMidYMid slice">${margin()}</svg>
<svg x="82%" y="0" width="18%" height="100%" viewBox="0 0 180 1000" preserveAspectRatio="xMidYMid slice">${margin()}</svg>
<svg x="0" y="0" width="100%" height="100%" viewBox="0 0 1000 110" preserveAspectRatio="xMidYMax meet"><path class="hl" d="M-6 16Q90 -2 210 8T470 6T740 10T1006 -2V70H-6Z"/>${[8, 26, 44, 62, 80, 98, 116, 134, 152, 170, 188].map((x, i) => far(x + (i % 3) * 3, 14 - (i % 4), 16 + (i * 7) % 11)).join('')}${[812, 830, 848, 866, 884, 902, 920, 938, 956, 974, 992].map((x, i) => far(x + (i % 3) * 3, 12 - (i % 4), 17 + (i * 5) % 12)).join('')}<path d="${DRIFT}" fill="url(#df)"/><path class="drm" d="M0 22Q120 4 270 30T520 40T770 26T1000 8"/><path d="${DRIFT}" fill="#fff" filter="url(#gw)" class="spd"/><path d="${GROUND}" class="ground" fill="url(#gf)"/><path d="M0 52Q130 38 270 60Q130 70 0 52Z" fill="url(#ds)"/><path d="M730 46Q870 32 1000 40Q870 62 730 46Z" fill="url(#ds)"/><path d="M360 66Q500 60 650 66Q500 76 360 66Z" fill="url(#ds)" opacity="0.5"/><path d="${GROUND}" fill="#fff" filter="url(#gw)" class="spw"/><path d="${GROUND}" fill="#8aa9c9" filter="url(#gb)" class="spb"/></svg>
<svg x="0" y="0" width="100%" height="100%" viewBox="0 0 400 400" preserveAspectRatio="xMinYMax meet">${pine(15, 298, 0.86)}${pine(64, 324, 0.56, false)}</svg>
<svg x="0" y="0" width="100%" height="100%" viewBox="0 0 400 400" preserveAspectRatio="xMaxYMax meet">${pine(330, 308, 0.72)}${pine(298, 333, 0.5, false)}${pine(372, 340, 0.4, false)}</svg>
<svg x="0" y="30" width="100%" height="100%" viewBox="0 -6 720 62" preserveAspectRatio="xMidYMin meet">${bulbStrip}</svg>
</svg>`

// Snow pile on the top edge: drawn in the two top corners plus a flat middle strip. dy shifts the copy used as an edge shadow.
const capL = (dy) => `M0 ${24 + dy}V${15 + dy}Q2 ${8 + dy} 10 ${9 + dy}Q13 ${3 + dy} 21 ${5 + dy}Q27 ${1 + dy} 32 ${6 + dy}Q38 ${7 + dy} 40 ${9 + dy}V${21 + dy}Q36 ${26 + dy} 31 ${22 + dy}Q27 ${27 + dy} 22 ${22 + dy}Q17 ${26 + dy} 12 ${22 + dy}Q7 ${26 + dy} 0 ${22 + dy}Z`
const capR = (dy) => `M96 ${24 + dy}V${15 + dy}Q94 ${8 + dy} 86 ${9 + dy}Q83 ${3 + dy} 75 ${5 + dy}Q69 ${1 + dy} 64 ${6 + dy}Q58 ${7 + dy} 56 ${9 + dy}V${21 + dy}Q60 ${26 + dy} 65 ${22 + dy}Q69 ${27 + dy} 74 ${22 + dy}Q79 ${26 + dy} 84 ${22 + dy}Q89 ${26 + dy} 96 ${22 + dy}Z`
const midBar = (dy) => `M40 ${9 + dy}H56V${21 + dy}H40Z`
const SNOW = '#dce8ff70' // blue-white veil over the 'surface-2' cap: white in light mode, lifts the navy cap to moonlit snow in dark mode
const snowCap = (dy, color) => [{ d: capL(dy), color }, { d: capR(dy), color }, { d: midBar(dy), color }]

// Holly (christmas-c's leaf shape) sits in a bottom corner inside the padding, away from the snow cap on top.
const leaf = (cx, cy, L, W, deg) => {
  const up = [[0.2, 0.45], [0.3, 0.3], [0.38, 0.6], [0.52, 0.4], [0.62, 0.55], [0.8, 0.22]]
  const pts = [[0, 0], ...up.map(([a, b]) => [a * L, -b * W]), [L, 0], ...[...up].reverse().map(([a, b]) => [a * L, b * W])]
  const t = (deg * Math.PI) / 180
  return 'M' + pts.map(([x, y]) => `${(cx + x * Math.cos(t) - y * Math.sin(t)).toFixed(1)} ${(cy + x * Math.sin(t) + y * Math.cos(t)).toFixed(1)}`).join('L') + 'Z'
}
const berry = (cx, cy, r) => ({ d: `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, color: '#d9434d' })
const LEAF = '#2f8a5a'
const hollyA = [{ d: leaf(88, 87, 14, 6, -168), color: LEAF }, { d: leaf(88, 87, 14, 6, -100), color: LEAF }, berry(84, 86, 2.6), berry(89, 83, 2.6)]
const hollyU = [{ d: leaf(8, 89, 11, 4.5, -8), color: LEAF }, { d: leaf(8, 89, 11, 4.5, -85), color: LEAF }, berry(7, 88, 2.1), berry(11, 86, 2.1)]
const icy = [
  { d: 'M0 22Q0 16 6 16H90Q96 16 96 22V90Q96 96 90 96H6Q0 96 0 90Z', color: 'bg-assistant-message' },
  ...snowCap(0, 'surface-2'),
  ...snowCap(0, SNOW),
  ...hollyA,
]
const userBody = [
  { d: 'M0 32Q0 10 22 10H74Q96 10 96 32V74Q96 96 74 96H22Q0 96 0 74Z', color: 'bg-user-message' },
  { d: 'M0 18V12Q2 6 9 7Q12 2 18 4Q22 4 24 7V19Q21 23 17 20Q13 24 9 20Q4 24 0 21Z', color: 'bg-assistant-message' },
  { d: 'M96 18V12Q94 6 87 7Q84 2 78 4Q74 4 72 7V19Q75 23 79 20Q83 24 87 20Q92 24 96 21Z', color: 'bg-assistant-message' },
  { d: 'M24 7H72V17H24Z', color: 'bg-assistant-message' },
  { d: 'M0 16V10Q2 4 9 5Q12 0 18 2Q22 2 24 5V14Q21 18 17 15Q13 19 9 15Q4 19 0 16Z', color: 'surface-2' },
  { d: 'M96 16V10Q94 4 87 5Q84 0 78 2Q74 2 72 5V14Q75 18 79 15Q83 19 87 15Q92 19 96 16Z', color: 'surface-2' },
  { d: 'M24 5H72V14H24Z', color: 'surface-2' },
  { d: 'M0 16V10Q2 4 9 5Q12 0 18 2Q22 2 24 5V14Q21 18 17 15Q13 19 9 15Q4 19 0 16Z', color: SNOW },
  { d: 'M96 16V10Q94 4 87 5Q84 0 78 2Q74 2 72 5V14Q75 18 79 15Q83 19 87 15Q92 19 96 16Z', color: SNOW },
  { d: 'M24 5H72V14H24Z', color: SNOW },
  ...hollyU,
]

const assetSvg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${body}</svg>`
// asset previews use the light-mode values of the named colors
const NAMES = { 'bg-user-message': '#ec7f86', 'bg-assistant-message': '#cfe2f5', 'surface-2': '#fafcff' }
const paths = (list) => list.map((p) => `<path d="${p.d}" fill="${NAMES[p.color] ?? p.color}"/>`).join('')
const flake = `<g stroke="#7fa6cf" stroke-width="3" stroke-linecap="round" fill="none"><path d="M32 6V58M9.5 19L54.5 45M9.5 45L54.5 19"/><path d="M26 10L32 16L38 10M26 54L32 48L38 54"/></g>`

export default {
  id: 'christmas-b',
  theme: 'christmas',
  title: '하얀 눈밭',
  concept: '눈송이가 천천히 내리는 하얀 눈밭, 말풍선 윗면에 눈이 소복이 쌓이고 위쪽엔 전구 줄, 아래 모서리엔 호랑가시나무',
  mood: ['눈밭', '새하얀', '고요한 겨울', '전구 줄', '호랑가시나무'],
  mouse: '커서가 지나간 자리에 눈이 살짝 쌓이고, 클릭하면 눈송이가 퐁 흩어져요',
  colors: {
    label: 'Snowfield Christmas',
    roles: { accent: '#7fb0ff', danger: '#ff6a74', success: '#5fcf8f', warning: '#f0b04a', pro: '#b79cf2' },
    light: {
      roles: { accent: '#c0303b', danger: '#c0303b', success: '#2e8a55', warning: '#9a6410', pro: '#6a4fa3' },
      gray: { anchors: { 'surface-0': '#eef4fb', 'surface-1': '#f4f8fd', 'surface-2': '#fafcff', 'surface-3': '#fafcff', 'text-primary': '#15243a', 'text-secondary': '#3d4f68', 'text-muted': '#56677f' } },
    },
    dark: {
      gray: { anchors: { 'surface-0': '#0b1429', 'surface-1': '#111c38', 'surface-2': '#25386a', 'surface-3': '#2a3f72', 'text-primary': '#eef3ff', 'text-secondary': '#c3cfe8', 'text-muted': '#9fb0d2' } },
    },
  },
  messageColors: {
    light: { 'bg-user-message': '#ec7f86', 'bg-assistant-message': '#cfe2f5', 'text-user-message': '#3a0d12', 'text-assistant-message': '#10213a' },
    dark: { 'bg-user-message': '#8f2f45', 'bg-assistant-message': '#14224a', 'text-user-message': '#fdeef0', 'text-assistant-message': '#eef3ff' },
  },
  style: {
    Text: { fontFamily: ['sans'], fontSize: 14, lineHeight: 21 },
    Heading: { fontWeight: 'bold', fontSize: 16, lineHeight: 22 },
    UserMessage: {
      color: 'text-user-message', backgroundColor: 'bg-user-message', paddingTop: 22, paddingBottom: 12, paddingX: 18,
      shadow: { x: 0, y: 2, blur: 6, color: '#00000033' },
      fill: { vector: { viewBox: 96, slice: 24, paths: userBody } },
    },
    AssistantMessage: {
      color: 'text-assistant-message', backgroundColor: 'bg-assistant-message', paddingTop: 30, paddingBottom: 22, paddingLeft: 18, paddingRight: 24,
      shadow: { x: 0, y: 2, blur: 8, color: '#00000033' },
      fill: { vector: { viewBox: 96, slice: 40, paths: icy } },
    },
    ToolUse: { color: 'text-primary', fontFamily: ['mono'], backgroundColor: 'surface-1', radius: 6, paddingX: 10 },
  },
  scene,
  assets: [
    { name: '눈송이', kind: 'decoration', svg: assetSvg(64, 64, flake) },
    { name: '쌓인 눈 말풍선 윗면', kind: 'decoration', svg: assetSvg(96, 36, paths([...snowCap(0, 'surface-2')])) },
    { name: '호랑가시나무', kind: 'decoration', svg: assetSvg(40, 30, `<defs><linearGradient id="hl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4bb67f"/><stop offset="1" stop-color="#1f6a42"/></linearGradient><radialGradient id="hb" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#ff8a90"/><stop offset="0.5" stop-color="#d9434d"/><stop offset="1" stop-color="#8e1f2c"/></radialGradient></defs><g transform="translate(-56 -64)"><path d="${leaf(88, 87, 14, 6, -168)}" fill="url(#hl)"/><path d="${leaf(88, 87, 14, 6, -100)}" fill="url(#hl)"/><path d="M88 87L74 85M88 87L88 73" stroke="#17512f" stroke-width="0.6" fill="none"/><circle cx="84" cy="86" r="2.6" fill="url(#hb)"/><circle cx="89" cy="83" r="2.6" fill="url(#hb)"/><circle cx="83.2" cy="85.2" r="0.7" fill="#fff"/><circle cx="88.2" cy="82.2" r="0.7" fill="#fff"/></g>`) },
    { name: '전구 줄 (배경)', kind: 'scene', svg: assetSvg(360, 40, `<style>${bulbCss}</style><defs>${bulbGrads}</defs>${bulbString}`) },
    { name: '눈 쌓인 전나무 (배경)', kind: 'scene', svg: assetSvg(60, 100, `<style>${pineCss}</style><defs>${pineDefs}</defs>${pine(2, 0, 1)}`) },
    { name: '눈 내리는 눈밭 (배경)', kind: 'scene', svg: scene },
  ],
}
