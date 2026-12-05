// lab-b: beakers and bubbles. Dark = the night lab bench, light = a bright daytime bench.
const S = 1.25
const H = { cyl: 94, beaker: 50, erl: 64, round: 61 }
// each side group is inset from the window edge in the pins below
// x is the left edge, the glass stands on the bench at y 552
// per kind: [outer, liquid, ticks, inner wall, liquid surface, left streak, right streak, lip, shadow centre, shadow half width, liquid gradient]
const FL = {
  cyl: ['M0 0H16V90C16 93 14 94 12 94H4C2 94 0 93 0 90Z', 'M1.5 40H14.5V90C14.5 92 13 92.5 12 92.5H4C3 92.5 1.5 92 1.5 90Z', 'M0 10H8M0 16H4M0 22H8M0 28H4M0 34H8M0 40H4M0 46H8M0 52H4M0 58H8M0 64H4M0 70H8M0 76H4M0 82H8', 'M2.2 1V89C2.2 90.8 3 91.8 4.5 91.8H11.5C13 91.8 13.8 90.8 13.8 89V1', 'M1.8 40Q8 41.6 14.2 40', [[10.8,10,10.8,62,1.6]], [[12.9,72,12.9,84,1.1]], 'M0 0H16', 8, 13, 'A'],
  beaker: ['M-2 0H42M0 0V46C0 49 2 50 5 50H35C38 50 40 49 40 46V0', 'M1.5 22Q10 19 20 22T38.5 22V46C38.5 48 37 48.5 35 48.5H5C3 48.5 1.5 48 1.5 46Z', 'M0 12H8M0 24H6M0 36H8', 'M2.4 1V45.5C2.4 47 3.5 47.8 5 47.8H35C36.5 47.8 37.6 47 37.6 45.5V1', 'M1.5 22Q10 19 20 22T38.5 22', [[11.2,6,11.2,40,1.8]], [[35.8,8,35.8,38,1.3]], 'M-2 0H42', 20, 25, 'B'],
  erl: ['M14 0H30V22L44 56C46 61 43 64 39 64H5C1 64 -2 61 0 56L14 22Z', 'M8 42Q15 39 22 42T36 42L42 56C43 59 41 62 38 62H6C3 62 1 59 2 56Z', 'M12 0H32', 'M16.2 0V22.6L2.8 56.6C1.8 59.6 3.2 62 6 62H38C40.8 62 42.2 59.6 41.2 56.6L27.8 22.6V0', 'M8 42Q15 39 22 42T36 42', [[16.4,3,16.4,19,1.4],[12,30,4.2,52,1.6]], [[27.6,3,27.6,18,1],[31.4,29,40,50,1.2]], 'M14 0H30', 22, 25, 'C'],
  round: ['M15 0H29V14A24 24 0 1 1 15 14Z', 'M3 40Q12 36 22 40T41 40A22 22 0 0 1 22 59A22 22 0 0 1 3 40Z', 'M13 0H31', 'M17 0V16.2A21.6 21.6 0 1 0 27 16.2V0', 'M3 40Q12 36 22 40T41 40', [[7.3,28.5,5.4,41,1.8,1.2],[17.2,2,17.2,12,1.2]], [[37.8,30,38.2,44,1.3,-1]], 'M15 0H29', 22, 26, 'D'],
}
// tapered highlight: a thin lens (bend curves it along the wall), faded by a vertical gradient
const tap = (list) => list.map(([x1, y1, x2, y2, w, b = 0]) => {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, mx = (x1 + x2) / 2, my = (y1 + y2) / 2
  const c = (o) => `${(mx + nx * o).toFixed(2)} ${(my + ny * o).toFixed(2)}`
  return `M${x1} ${y1}Q${c(b + w)} ${x2} ${y2}Q${c(b - w)} ${x1} ${y1}Z`
}).join('')
const flask = (x, kind) => {
  const [outer, liq, ticks, inner, surf, hiL, hiR, lip, cx, hw, c] = FL[kind]
  const t = `translate(${x} ${552 - H[kind] * S}) scale(${S})`
  // contact shadow and a faint coloured light patch on the bench, then the vessel
  const sx = x + cx * S
  return `<ellipse class="cshadow" cx="${sx}" cy="555" rx="${hw * S * 0.62}" ry="4" filter="url(#fb)"/><ellipse class="caus c${c}" cx="${sx}" cy="557" rx="${hw * S * 0.5}" ry="2.6" filter="url(#fb)"/><g transform="${t}"><path class="halo" fill="url(#lq${c})" d="${liq}" filter="url(#fb)"/><path fill="url(#lq${c})" d="${liq}"/><path fill="url(#${kind === 'round' ? 'lshR' : 'lsh'})" d="${liq}"/><path class="surf" d="${surf}"/><path class="glass" d="${outer}"/><path class="inn" d="${inner}"/><path class="lip" d="${lip}"/><path class="tick" d="${ticks}"/><path class="hi" d="${tap(hiL)}"/><path class="hi2" d="${tap(hiR)}"/></g>`
}
// bubbles are [cx, cy, r, duration, delay]; each is a glassy sphere (group animates, circles inside); the right group is drawn 368 units to the right so it hugs the right edge
const arc = (x, y, R) => { const f = (a) => `${(x + R * Math.cos(a)).toFixed(2)} ${(y + R * Math.sin(a)).toFixed(2)}`; return `M${f(0.15)}A${R.toFixed(2)} ${R.toFixed(2)} 0 0 1 ${f(1.75)}` }
const bub = (list, dx = 0) => list.map(([cx, cy, r, d, delay]) => {
  const x = cx + dx
  return `<g class="bub" style="animation-duration:${d}s;animation-delay:-${delay}s"><circle class="bb" cx="${x}" cy="${cy}" r="${r}"/><path class="bs" d="${arc(x, cy, r * 0.74)}"/><circle class="bh" cx="${(x - r * 0.35).toFixed(2)}" cy="${(cy - r * 0.38).toFixed(2)}" r="${(r * 0.35).toFixed(2)}"/></g>`
}).join('')
const bubblesL = bub([[14, 500, 3, 9, 0], [48, 520, 4, 13, 8], [28, 470, 3.2, 15, 4], [62, 440, 3.2, 11, 10]])
const bubblesR = bub([
  [336, 514, 4, 14, 2.5], [340, 530, 3.2, 12, 7.5], [326, 526, 3, 16, 10],
  [322, 470, 3, 15, 4], [332, 468, 3.2, 11, 9], [344, 480, 3.5, 17, 1], [320, 440, 3.2, 13, 6], [338, 420, 3.2, 10, 12],
  [330, 500, 3.2, 14, 5], [348, 510, 3, 15, 11],
], 368)

// Pins: the root only holds the wall (loose art, may be cropped). Each pin is a nested svg whose viewBox is 728x640,
// scaled by min(width/728, height/640) so heroes keep a sane size; overflow is visible. The glass pins are 88% of the window high and the bench starts at 88%, so on every shape the glass stands above the message box (bottom ~10%).
const pin = (align, body, h = '100%') => `<svg x="0" y="0" width="100%" height="${h}" viewBox="0 0 728 640" preserveAspectRatio="${align} meet" overflow="visible">${body}</svg>`
// back wall tiles (62.5% to 88%) and the bench in window percentages (top at 88%), drawn to the bottom edge
const benchBody = '<rect x="0" y="62.5%" width="100%" height="25.5%" fill="url(#tiles)"/><rect class="coping" x="0" y="62.5%" width="100%" height="0.7%"/><rect x="0" y="63.2%" width="100%" height="1.6%" fill="url(#copeShade)"/>'
  + '<rect class="cab" x="0" y="90%" width="100%" height="10%"/><rect x="0" y="90%" width="100%" height="10%" fill="url(#doors)"/>'
  + '<rect x="0" y="88%" width="100%" height="2%" fill="url(#bn)"/><rect class="grain" x="0" y="88%" width="100%" height="2%"/><rect class="benchHi" x="0" y="88%" width="100%" height="0.25%"/><rect class="benchEdge" x="0" y="89.6%" width="100%" height="0.4%"/>'

// The root has no viewBox on purpose: with one, the 100% of the pins would be 360x640 units, cropped by the slice. Only the wall is sliced.
const scene = `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
<style>
.wallTop{stop-color:#f4faf7}
.wallBot{stop-color:#e0f0ec}
.ambC{stop-color:#ffffff;stop-opacity:0.75}
.ambE{stop-color:#ffffff;stop-opacity:0}
.vigC{stop-color:#4a7d78;stop-opacity:0}
.vigE{stop-color:#4a7d78;stop-opacity:0.22}
.grout{stroke:#9bc4bc;stroke-opacity:0.55;stroke-width:1.4;fill:none}
.gloss{fill:#ffffff;fill-opacity:0.2}
.coping{fill:#a9cbc6}
.cs0{stop-color:#5f8f89;stop-opacity:0.35}
.cs1{stop-color:#5f8f89;stop-opacity:0}
.bn0{stop-color:#d6e7e5}
.bn1{stop-color:#b6cecc}
.cab{fill:#d6e8e6}
.door{stroke:#7f9f9c;stroke-opacity:0.3;stroke-width:2;fill:none}
.benchHi{fill:#ffffff;fill-opacity:0.8}
.benchEdge{fill:#8aadaa}
.grain{fill:none;filter:url(#gnL);opacity:0.55}
.cshadow{fill:#1c3d3a;fill-opacity:0.38}
.caus{fill-opacity:0.35}
.cA{fill:#5fe3b0}
.cB{fill:#4cc6e0}
.cC{fill:#9be25a}
.cD{fill:#f6a548}
.lqA0{stop-color:#a6f7d6;stop-opacity:0.85}
.lqA1{stop-color:#23c08c;stop-opacity:0.9}
.lqB0{stop-color:#a4ebf5;stop-opacity:0.85}
.lqB1{stop-color:#2aa3c4;stop-opacity:0.9}
.lqC0{stop-color:#cbf59a;stop-opacity:0.85}
.lqC1{stop-color:#58b83c;stop-opacity:0.9}
.lqD0{stop-color:#ffdca3;stop-opacity:0.85}
.lqD1{stop-color:#ee8f2c;stop-opacity:0.9}
.halo{opacity:0.4}
.gbE{stop-color:#6cc9ae;stop-opacity:0.5}
.gbM{stop-color:#ffffff;stop-opacity:0.12}
.glass{fill:url(#gb);stroke:#1d9a6c;stroke-opacity:0.55;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.inn{fill:none;stroke:#1d9a6c;stroke-opacity:0.3;stroke-width:0.9;stroke-linecap:round;stroke-linejoin:round}
.lip{fill:none;stroke:#ffffff;stroke-opacity:0.7;stroke-width:1;stroke-linecap:round}
.surf{fill:none;stroke:#ffffff;stroke-opacity:0.85;stroke-width:1.3;stroke-linecap:round}
.tick{fill:none;stroke:#1d9a6c;stroke-opacity:0.7;stroke-width:1.6;stroke-linecap:round}
.hi{fill:url(#hiG)}
.hi2{fill:url(#hiG);opacity:0.65}
.hiS0{stop-color:#ffffff;stop-opacity:0.95}
.hiS1{stop-color:#ffffff;stop-opacity:0}
.lsE{stop-color:#0a5a40;stop-opacity:0.28}
.lsM{stop-color:#ffffff;stop-opacity:0.3}
.bbE{stop-color:#12785a;stop-opacity:0.55}
.bbM{stop-color:#ffffff;stop-opacity:0.15}
.bb{fill:url(#bbg);stroke:#1d9a6c;stroke-opacity:0.2;stroke-width:0.8}
.bs{fill:none;stroke:#12785a;stroke-opacity:0.4;stroke-width:1.1;stroke-linecap:round}
.bh{fill:#ffffff;fill-opacity:1}
.bub{animation:rise 12s linear infinite}
.pt{fill:#fd9033}
@keyframes rise{0%{transform:translate(0,0);opacity:0}12%{opacity:0.85}85%{opacity:0.7}100%{transform:translate(-6px,-380px);opacity:0}}
@media (prefers-color-scheme: dark){
.wallTop{stop-color:#0a1216}
.wallBot{stop-color:#0b0b13}
.ambC{stop-color:#6ff8b4;stop-opacity:0.1}
.ambE{stop-color:#6ff8b4;stop-opacity:0}
.vigC{stop-color:#000000;stop-opacity:0}
.vigE{stop-color:#000000;stop-opacity:0.5}
.grout{stroke:#6ff8b4;stroke-opacity:0.1}
.gloss{fill:#6ff8b4;fill-opacity:0.015}
.coping{fill:#2d4246}
.cs0{stop-color:#000000;stop-opacity:0.45}
.bn0{stop-color:#2a3d41}
.bn1{stop-color:#17252a}
.cab{fill:#0e161a}
.door{stroke:#000000;stroke-opacity:0.6}
.benchHi{fill:#6ff8b4;fill-opacity:0.35}
.benchEdge{fill:#0b1316}
.grain{filter:url(#gnD);opacity:0.5}
.cshadow{fill:#000000;fill-opacity:0.6}
.caus{fill-opacity:0.3}
.lqA0{stop-color:#6ff8b4;stop-opacity:0.55}
.lqA1{stop-color:#14946a;stop-opacity:0.7}
.lqB0{stop-color:#6fe0f5;stop-opacity:0.5}
.lqB1{stop-color:#187f9c;stop-opacity:0.7}
.lqC0{stop-color:#b4f57a;stop-opacity:0.5}
.lqC1{stop-color:#3d8f2b;stop-opacity:0.7}
.lqD0{stop-color:#ffbf70;stop-opacity:0.55}
.lqD1{stop-color:#c4651a;stop-opacity:0.7}
.halo{opacity:0.6}
.gbE{stop-color:#6ff8b4;stop-opacity:0.22}
.gbM{stop-color:#6ff8b4;stop-opacity:0.02}
.glass{stroke:#6ff8b4;stroke-opacity:0.45}
.inn{stroke:#6ff8b4;stroke-opacity:0.25}
.lip{stroke:#d8fff0;stroke-opacity:0.55}
.surf{stroke:#d8fff0;stroke-opacity:0.8}
.tick{stroke:#6ff8b4;stroke-opacity:0.55}
.hiS0{stop-color:#e6fff5;stop-opacity:0.8}
.hiS1{stop-color:#e6fff5;stop-opacity:0}
.lsE{stop-color:#000000;stop-opacity:0.4}
.lsM{stop-color:#ffffff;stop-opacity:0.07}
.bbE{stop-color:#3fcf94;stop-opacity:0.55}
.bbM{stop-color:#d8fff0;stop-opacity:0.3}
.bb{stroke:#6ff8b4;stroke-opacity:0.55}
.bs{stroke:#6ff8b4;stroke-opacity:0.3}
.bh{fill:#e6fff5;fill-opacity:0.85}
}
</style>
<defs>
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop class="wallTop" offset="0"/><stop class="wallBot" offset="1"/></linearGradient>
<radialGradient id="amb" cx="0.5" cy="0.35" r="0.6"><stop class="ambC" offset="0"/><stop class="ambE" offset="1"/></radialGradient>
<radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop class="vigC" offset="0.55"/><stop class="vigE" offset="1"/></radialGradient>
<pattern id="tiles" x="0" y="0" width="72" height="44" patternUnits="userSpaceOnUse"><rect class="gloss" width="72" height="22"/><path class="grout" d="M0 0H72M0 0V44"/></pattern>
<linearGradient id="copeShade" x1="0" y1="0" x2="0" y2="1"><stop class="cs0" offset="0"/><stop class="cs1" offset="1"/></linearGradient>
<linearGradient id="bn" x1="0" y1="0" x2="0" y2="1"><stop class="bn0" offset="0"/><stop class="bn1" offset="1"/></linearGradient>
<pattern id="doors" x="0" y="0" width="300" height="10" patternUnits="userSpaceOnUse"><path class="door" d="M0 0V10"/></pattern>
<linearGradient id="lqA" x1="0" y1="0" x2="0" y2="1"><stop class="lqA0" offset="0"/><stop class="lqA1" offset="1"/></linearGradient>
<linearGradient id="lqB" x1="0" y1="0" x2="0" y2="1"><stop class="lqB0" offset="0"/><stop class="lqB1" offset="1"/></linearGradient>
<linearGradient id="lqC" x1="0" y1="0" x2="0" y2="1"><stop class="lqC0" offset="0"/><stop class="lqC1" offset="1"/></linearGradient>
<linearGradient id="lqD" x1="0" y1="0" x2="0" y2="1"><stop class="lqD0" offset="0"/><stop class="lqD1" offset="1"/></linearGradient>
<linearGradient id="gb" x1="0" y1="0" x2="1" y2="0"><stop class="gbE" offset="0"/><stop class="gbM" offset="0.2"/><stop class="gbM" offset="0.65"/><stop class="gbE" offset="1"/></linearGradient>
<linearGradient id="hiG" x1="0" y1="0" x2="0" y2="1"><stop class="hiS0" offset="0"/><stop class="hiS1" offset="1"/></linearGradient>
<linearGradient id="lsh" x1="0" y1="0" x2="1" y2="0"><stop class="lsE" offset="0"/><stop class="lsM" offset="0.4"/><stop class="lsM" offset="0.6"/><stop class="lsE" offset="1"/></linearGradient>
<radialGradient id="lshR" cx="0.4" cy="0.3" r="0.75"><stop class="lsM" offset="0"/><stop class="lsE" offset="1"/></radialGradient>
<radialGradient id="bbg" cx="0.4" cy="0.36" r="0.8" fx="0.38" fy="0.34"><stop class="bbM" offset="0"/><stop class="bbM" offset="0.5"/><stop class="bbE" offset="1"/></radialGradient>
<filter id="fb" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="gnL" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.3" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 0.18 0 0 0 0 0.3 0 0 0 0 0.3 2.4 0 0 0 -1.05"/></filter>
<filter id="gnD" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.3" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 0.45 0 0 0 0 0.85 0 0 0 0 0.75 2.4 0 0 0 -1.15"/></filter>
</defs>
<svg x="0" y="0" width="100%" height="100%" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice"><rect width="360" height="640" fill="url(#wall)"/><rect width="360" height="640" fill="url(#amb)"/><rect width="360" height="640" fill="url(#vig)"/></svg>
${benchBody}
${pin('xMinYMax', `<g transform="translate(14 88)">${flask(4, 'cyl')}${flask(30, 'beaker')}${bubblesL}</g>`, '88%')}
${pin('xMaxYMax', `<g transform="translate(-8 88)">${flask(612, 'erl')}${flask(668, 'round')}${bubblesR}</g>`, '88%')}
${pin('xMaxYMin', '<circle class="pt" cx="714" cy="22" r="3"/>')}
</svg>`

// Flask-shoulder card: top-right corner is cut like a flask neck, a liquid line sits in the bottom-left corner.
const card = [
  { d: 'M0 8Q0 0 8 0H70L96 26V88Q96 96 88 96H8Q0 96 0 88Z', color: 'bg-assistant-message' },
  { d: 'M68 3L93 28L90 31L65 6Z', color: 'bg-user-message' },
  { d: 'M0 80Q10 74 20 80T40 80V88Q40 96 32 96H8Q0 96 0 88Z', color: 'bg-user-message' },
  { d: 'M12 84a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0ZM24 88a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0Z', color: 'bg-assistant-message' },
]
const pill = 'M24 0H72C85.3 0 96 10.7 96 24V72C96 85.3 85.3 96 72 96H24C10.7 96 0 85.3 0 72V24C0 10.7 10.7 0 24 0Z'
const capsule = [
  { d: pill, color: 'bg-user-message' },
  { d: 'M9 9a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0ZM17 15a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z', color: 'bg-assistant-message' },
]

const assetSvg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${body}</svg>`
// asset previews use the light-mode values of the named colors
const NAMES = { 'bg-user-message': '#bfe7ee', 'bg-assistant-message': '#fbfeff' }
const paths = (list) => list.map((p) => `<path d="${p.d}" fill="${NAMES[p.color] ?? p.color}"/>`).join('')
const ink = 'fill="none" stroke="#1d9a6c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"'

export default {
  id: 'lab-b',
  theme: 'lab',
  title: '비커와 거품',
  concept: '실험대 가장자리의 비커와 플라스크에서 거품이 천천히 올라오는 연구실',
  mood: ['유리 실험기구', '보글보글', '투명한 민트', '밤의 실험대'],
  mouse: '클릭하면 그 자리에서 거품이 퐁 하고 터지고, 커서 근처 거품은 살짝 비켜 올라가요',
  colors: {
    label: 'Beaker Bubbles',
    roles: { accent: '#6ff8b4', danger: '#ff6b5e', success: '#4fd28a', warning: '#fd9033', pro: '#b79cf2' },
    light: {
      roles: { accent: '#0b8a5b', danger: '#c23a2e', success: '#2e8a4f', warning: '#a86a12', pro: '#6a4fa3' },
      gray: { anchors: { 'surface-0': '#e3f0ed', 'surface-1': '#eef7f4', 'surface-2': '#f7fcfa', 'surface-3': '#f7fcfa', 'text-primary': '#12262a', 'text-secondary': '#35494d', 'text-muted': '#50656a' } },
    },
    dark: {
      gray: { anchors: { 'surface-0': '#0b0f14', 'surface-1': '#111a1f', 'surface-2': '#16222a', 'surface-3': '#1a2831', 'text-primary': '#fbedd3', 'text-secondary': '#d3c7b0', 'text-muted': '#a79d8a' } },
    },
  },
  messageColors: {
    light: { 'bg-user-message': '#bfe7ee', 'bg-assistant-message': '#fbfeff', 'text-user-message': '#0c2428', 'text-assistant-message': '#12262a' },
    dark: { 'bg-user-message': '#1f5a47', 'bg-assistant-message': '#14232a', 'text-user-message': '#fbedd3', 'text-assistant-message': '#fbedd3' },
  },
  style: {
    Text: { fontFamily: ['sans'], fontSize: 14, lineHeight: 21 },
    Heading: { fontWeight: 'bold', fontSize: 16, lineHeight: 22, color: 'text-assistant-message' },
    UserMessage: {
      color: 'text-user-message', backgroundColor: 'bg-user-message', paddingTop: 9, paddingBottom: 9, paddingLeft: 20, paddingRight: 16,
      fill: { vector: { viewBox: 96, slice: 24, paths: capsule } },
    },
    AssistantMessage: {
      color: 'text-assistant-message', backgroundColor: 'bg-assistant-message', paddingTop: 22, paddingBottom: 30, paddingLeft: 20, paddingRight: 22,
      shadow: { x: 0, y: 2, blur: 6, color: '#00000030' },
      fill: { vector: { viewBox: 96, slice: 40, paths: card } },
    },
    ToolUse: { color: 'text-primary', fontFamily: ['mono'], backgroundColor: 'surface-1', radius: 6, paddingX: 10 },
  },
  scene,
  assets: [
    { name: '플라스크 어깨 말풍선', kind: 'decoration', svg: assetSvg(96, 96, paths(card)) },
    { name: '캡슐 라벨 말풍선', kind: 'decoration', svg: assetSvg(96, 48, `<g transform="scale(1 0.5)">${paths(capsule)}</g>`) },
    { name: '비커와 거품 (배경)', kind: 'scene', svg: scene },
    { name: '삼각 플라스크', kind: 'scene', svg: assetSvg(52, 72, `<g transform="translate(4 4)"><path d="M14 0H30V22L44 56C46 61 43 64 39 64H5C1 64 -2 61 0 56L14 22Z" ${ink}/><path d="M8 42Q15 39 22 42T36 42L42 56C43 59 41 62 38 62H6C3 62 1 59 2 56Z" fill="#6ff8b4" fill-opacity="0.55"/></g>`) },
    { name: '눈금 실린더', kind: 'scene', svg: assetSvg(28, 104, `<g transform="translate(6 5)"><path d="M0 0H16V90C16 93 14 94 12 94H4C2 94 0 93 0 90Z" ${ink}/><path d="M1.5 40H14.5V90C14.5 92 13 92.5 12 92.5H4C3 92.5 1.5 92 1.5 90Z" fill="#6ff8b4" fill-opacity="0.55"/><path d="M0 14H6M0 28H8M0 56H8M0 70H6" ${ink.replace('2.2', '1.4')}/></g>`) },
  ],
}
