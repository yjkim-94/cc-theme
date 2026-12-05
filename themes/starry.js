// starry-a: the Milky Way. Dark = indigo night with a coloured, dusty band and slowly twinkling stars, light = a deeper blue-hour night with the same band and stars.
let seed = 7
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
// Stars are tiny in these units: a wide window scales the 360x640 scene up to about 5x and crops to its middle strip.
// 90 over the whole sky, plus 130 packed into the side margins (x < 70 and x > 290) where the chat column leaves the sky open.
// 8 twinkle groups (one animated element each, own period and delay); per-star brightness stays static opacity.
const star = (x, y) => {
  const r = rnd() < 0.12 ? 1 : 0.42 + rnd() * 0.45
  return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(2)}" fill-opacity="${(0.4 + rnd() * 0.5).toFixed(2)}"/>`
}
const PERIODS = [3.1, 4.3, 5.2, 6.1, 7, 7.7, 3.7, 4.8]
const groups = PERIODS.map(() => [])
for (let i = 0; i < 220; i++) groups[i % 8].push(i < 90 ? star(rnd() * 360, rnd() * 640) : star((rnd() < 0.5 ? 0 : 290) + rnd() * 70, rnd() * 640))
// the brightest stars: soft halo (baked radial gradient) + a bigger core; sp = diffraction spikes (4 of them), cool = blue-white, else warm
const spikes = (x, y, len) => `<path d="M${x - len} ${y}L${x} ${+(y - 0.55).toFixed(2)}L${x + len} ${y}L${x} ${+(y + 0.55).toFixed(2)}ZM${x} ${y - len}L${+(x + 0.55).toFixed(2)} ${y}L${x} ${y + len}L${+(x - 0.55).toFixed(2)} ${y}Z" fill="url(#sp)"/>`
// no nested group/opacity inside a twinkle group (absolute coordinates, fill-opacity): the compositor then needs no offscreen surface per frame for each animated opacity group
const bright = (x, y, r, cool, sp, i) => groups[i % 8].push(`<circle cx="${x}" cy="${y}" r="${(r * 5).toFixed(1)}" fill="url(#${cool ? 'hc' : 'hw'})" fill-opacity="0.55"/>${sp ? spikes(x, y, sp) : ''}<circle cx="${x}" cy="${y}" r="${r}" class="${cool ? 'bc' : 'bw'}"/>`)
;[[50, 262, 1.7, 1, 15], [312, 318, 1.9, 0, 17], [48, 398, 1.5, 1, 13], [309, 232, 1.6, 0, 12], [40, 330, 1.3, 1, 0], [320, 392, 1.3, 0, 0], [58, 214, 1.2, 1, 0],
  [300, 276, 1.2, 1, 0], [18, 112, 1.5, 0, 0], [326, 82, 1.4, 1, 0], [52, 528, 1.4, 1, 0], [310, 566, 1.5, 0, 0], [170, 40, 1.2, 1, 0], [196, 604, 1.2, 0, 0], [86, 60, 1.1, 1, 0], [262, 500, 1.1, 0, 0]]
  .forEach((b, i) => bright(b[0], b[1], b[2], b[3], b[4], i))
const stars = groups.map((g, i) => `<g class="st" style="animation-duration:${PERIODS[i]}s;animation-delay:-${(i * 1.3 % PERIODS[i]).toFixed(1)}s">${g.join('')}</g>`).join('')
// faint star field inside the band, in band coordinates (the band group is rotated about the middle of the sky): one path of round dots per size
const dots = (n, w) => `<path d="${Array.from({ length: n }, () => `M${((rnd() * 2 - 1) * 330).toFixed(1)} ${((rnd() + rnd() + rnd() - 1.5) * 90).toFixed(1)}h0`).join('')}" stroke-width="${w}" stroke-linecap="round" class="dd"/>`
const dust = `<g opacity="0.55">${dots(260, 0.3)}</g><g opacity="0.75">${dots(130, 0.45)}</g>${dots(45, 0.65)}`
// one shooting star: head leads to the left and down, tail trails up and right; scale(-1 1) mirrors it for the left margin
const shooter = (x, y, flip, dur, delay) => `<g transform="translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}"><g class="shoot" style="animation-duration:${dur}s;animation-delay:-${delay}s"><path d="M-0.3 -1.1L20 -5.6L0.3 1.1Z" fill="url(#tail)" opacity="0.35" transform="scale(1 1.9)"/><path d="M-0.3 -1L20 -5.6L0.3 1Z" fill="url(#tail)"/><circle r="3.4" fill="url(#hw)"/><circle class="head" r="1.15"/></g></g>`
// pines along the bottom: a tiered silhouette per tree, back row hazier than the front row
const pines = (y0, hmin, hmax, step) => {
  let d = `M-10 640V${y0}`
  for (let x = -6; x < 372; x += step * (0.7 + rnd() * 0.6)) {
    const h = hmin + rnd() * (hmax - hmin), w = h * 0.34
    d += `L${(x - w).toFixed(0)} ${y0}L${(x - w * 0.55).toFixed(0)} ${(y0 - h * 0.35).toFixed(0)}L${(x - w * 0.8).toFixed(0)} ${(y0 - h * 0.36).toFixed(0)}L${(x - w * 0.3).toFixed(0)} ${(y0 - h * 0.7).toFixed(0)}L${(x - w * 0.5).toFixed(0)} ${(y0 - h * 0.7).toFixed(0)}L${x.toFixed(0)} ${(y0 - h).toFixed(0)}L${(x + w * 0.5).toFixed(0)} ${(y0 - h * 0.7).toFixed(0)}L${(x + w * 0.3).toFixed(0)} ${(y0 - h * 0.7).toFixed(0)}L${(x + w * 0.8).toFixed(0)} ${(y0 - h * 0.36).toFixed(0)}L${(x + w * 0.55).toFixed(0)} ${(y0 - h * 0.35).toFixed(0)}L${(x + w).toFixed(0)} ${y0}`
  }
  return `${d}L370 ${y0}V640Z`
}
const treesBack = pines(612, 22, 38, 16)
const treesFront = pines(628, 20, 40, 20)

const scene = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice">
<style>
.skyA{stop-color:#1b2a78}
.skyB{stop-color:#3556b4}
.skyC{stop-color:#7ea0e0}
.bandEdge{stop-color:#ffffff;stop-opacity:0}
.bandMid{stop-color:#e4ecff;stop-opacity:0.36}
.coreMid{stop-color:#ffffff;stop-opacity:0.26}
.nv1{stop-color:#a9a4ff}
.nv2{stop-color:#8fe6ee}
.nv3{stop-color:#ffd6a8}
.nebula{opacity:0.62}
.lane{fill:#0a1650;opacity:0.5}
.bl1{stop-color:#a49aff;stop-opacity:0.5}
.bl2{stop-color:#7fe0e8;stop-opacity:0.42}
.bl3{stop-color:#ffc99a;stop-opacity:0.4}
.hl{stop-color:#b8cbf4;stop-opacity:0.45}
.hm{stop-color:#b8cbf4;stop-opacity:0.15}
.hz1{stop-color:#ffb98f;stop-opacity:0.34}
.hz2{stop-color:#7f9cf0;stop-opacity:0.2}
.vg{stop-color:#2a3a8a;stop-opacity:0.1}
.tb{fill:#bccaf0}
.tf{fill:#a2b6e8}
.st{fill:#ffffff;animation:tw 6s ease-in-out infinite}
.dd{stroke:#ffffff}
.bc{fill:#ffffff}
.bw{fill:#ffffff}
.band{animation:drift 22s ease-in-out infinite}
.head{fill:#ffffff}
.shoot{opacity:0;animation:shoot 15s ease-in-out infinite}
@keyframes tw{0%,100%{opacity:0.3}50%{opacity:1}}
@keyframes drift{0%,100%{transform:translate(-40px,-26px)}50%{transform:translate(40px,26px)}}
@keyframes shoot{0%{opacity:0;transform:translate(0,0)}3%{opacity:1}9%{opacity:0;transform:translate(-28px,8px)}100%{opacity:0;transform:translate(-28px,8px)}}
@media (prefers-color-scheme: dark){
.skyA{stop-color:#050820}
.skyB{stop-color:#120e3e}
.skyC{stop-color:#241a58}
.bandEdge{stop-color:#b9b2ff;stop-opacity:0}
.bandMid{stop-color:#b9b2ff;stop-opacity:0.26}
.coreMid{stop-color:#e6dcff;stop-opacity:0.2}
.nv1{stop-color:#8466ff}
.nv2{stop-color:#2fbfc2}
.nv3{stop-color:#ff9f72}
.nebula{opacity:0.7}
.lane{fill:#02031a;opacity:0.78}
.bl1{stop-color:#8a6bff;stop-opacity:0.4}
.bl2{stop-color:#38c8c4;stop-opacity:0.3}
.bl3{stop-color:#ff9468;stop-opacity:0.3}
.hl{stop-opacity:0}
.hm{stop-opacity:0}
.hz1{stop-color:#ff8a6a;stop-opacity:0.2}
.hz2{stop-color:#4a5fd0;stop-opacity:0.22}
.vg{stop-color:#000000;stop-opacity:0.5}
.tb{fill:#171850}
.tf{fill:#03041a}
.st{fill:#f4f1ff}
.dd{stroke:#e9e4ff}
.bc{fill:#eaf0ff}
.bw{fill:#fff3df}
}
</style>
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop class="skyA" offset="0"/><stop class="skyB" offset="0.55"/><stop class="skyC" offset="1"/></linearGradient>
<linearGradient id="bd" x1="0" y1="0" x2="0" y2="1"><stop class="bandEdge" offset="0"/><stop class="bandMid" offset="0.5"/><stop class="bandEdge" offset="1"/></linearGradient>
<linearGradient id="core" x1="0" y1="0" x2="0" y2="1"><stop class="bandEdge" offset="0"/><stop class="coreMid" offset="0.5"/><stop class="bandEdge" offset="1"/></linearGradient>
<linearGradient id="tail" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="20" y2="-5.6"><stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="0.35" stop-color="#cfe0ff" stop-opacity="0.5"/><stop offset="1" stop-color="#9fb8ff" stop-opacity="0"/></linearGradient>
<radialGradient id="hw"><stop offset="0" stop-color="#fff0d8" stop-opacity="0.9"/><stop offset="0.35" stop-color="#ffe0b0" stop-opacity="0.3"/><stop offset="1" stop-color="#ffe0b0" stop-opacity="0"/></radialGradient>
<radialGradient id="hc"><stop offset="0" stop-color="#e2edff" stop-opacity="0.9"/><stop offset="0.35" stop-color="#a8c4ff" stop-opacity="0.3"/><stop offset="1" stop-color="#a8c4ff" stop-opacity="0"/></radialGradient>
<radialGradient id="sp"><stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
<radialGradient id="bl1"><stop class="bl1" offset="0"/><stop class="bl1" offset="1" style="stop-opacity:0"/></radialGradient>
<radialGradient id="bl2"><stop class="bl2" offset="0"/><stop class="bl2" offset="1" style="stop-opacity:0"/></radialGradient>
<radialGradient id="bl3"><stop class="bl3" offset="0"/><stop class="bl3" offset="1" style="stop-opacity:0"/></radialGradient>
<linearGradient id="hue" x1="0" y1="0" x2="1" y2="0"><stop class="nv1" offset="0"/><stop class="nv2" offset="0.3"/><stop class="nv3" offset="0.48"/><stop class="nv1" offset="0.66"/><stop class="nv2" offset="0.86"/><stop class="nv3" offset="1"/></linearGradient>
<linearGradient id="hl" x1="0" y1="0" x2="0" y2="1"><stop class="hl" offset="0.11" style="stop-opacity:0"/><stop class="hl" offset="0.45"/><stop class="hm" offset="0.8"/><stop class="hm" offset="1"/></linearGradient>
<linearGradient id="hz" x1="0" y1="0" x2="0" y2="1"><stop class="hz2" offset="0" style="stop-opacity:0"/><stop class="hz2" offset="0.45"/><stop class="hz1" offset="1"/></linearGradient>
<radialGradient id="vg" cx="0.5" cy="0.5" r="0.75"><stop class="vg" offset="0.55" style="stop-opacity:0"/><stop class="vg" offset="1"/></radialGradient>
<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="mN" maskUnits="userSpaceOnUse" x="-400" y="-110" width="800" height="220"><rect x="-400" y="-110" width="800" height="220" fill="url(#fade)"/></mask>
<mask id="mL" maskUnits="userSpaceOnUse" x="-400" y="-30" width="800" height="60"><rect x="-400" y="-30" width="800" height="60" fill="url(#fade)"/></mask>
<filter id="fN" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.011 0.03" numOctaves="4" seed="4"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.4 0 0 0 -0.82"/><feComposite in="SourceGraphic" operator="in"/></filter>
<filter id="fL" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.02 0.07" numOctaves="3" seed="11"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3.2 0 0 0 -1.3"/><feComposite in="SourceGraphic" operator="in"/></filter>
</defs>
<rect width="360" height="640" fill="url(#sky)"/>
<g transform="translate(180 305) rotate(145)">
<g mask="url(#mN)"><rect class="nebula" x="-400" y="-110" width="800" height="220" fill="url(#hue)" filter="url(#fN)"/></g>
<g class="band"><rect x="-600" y="-115" width="1200" height="230" fill="url(#bd)"/><rect x="-600" y="-45" width="1200" height="90" fill="url(#core)"/>
<ellipse cx="-230" cy="-6" rx="170" ry="62" fill="url(#bl1)"/><ellipse cx="-40" cy="8" rx="150" ry="50" fill="url(#bl2)"/><ellipse cx="120" cy="-8" rx="100" ry="38" fill="url(#bl3)"/><ellipse cx="270" cy="4" rx="160" ry="58" fill="url(#bl1)"/>
${dust}</g>
<g transform="translate(0 8)"><g mask="url(#mL)"><rect class="lane" x="-400" y="-30" width="800" height="60" filter="url(#fL)"/></g></g>
</g>
${stars}
${shooter(314, 215, false, 20, 14)}${shooter(46, 395, true, 26, 14)}${shooter(314, 400, false, 31, 13)}${shooter(46, 235, true, 37, 12)}
<rect y="290" width="360" height="350" fill="url(#hl)"/>
<rect y="430" width="360" height="210" fill="url(#hz)"/>
<path class="tb" d="${treesBack}"/><path class="tf" d="${treesFront}"/>
<rect width="360" height="640" fill="url(#vg)"/>
</svg>`

const star4 = (cx, cy, r) => `M${cx} ${cy - r}L${cx + r * 0.25} ${cy - r * 0.25}L${cx + r} ${cy}L${cx + r * 0.25} ${cy + r * 0.25}L${cx} ${cy + r}L${cx - r * 0.25} ${cy + r * 0.25}L${cx - r} ${cy}L${cx - r * 0.25} ${cy - r * 0.25}Z`
const body = (r) => `M0 ${r}Q0 0 ${r} 0H${96 - r}Q96 0 96 ${r}V${96 - r}Q96 96 ${96 - r} 96H${r}Q0 96 0 ${96 - r}Z`
// Assistant: a glass-like card with a sheen across the top-left corner and a small star bottom-right.
const glass = [
  { d: body(14), color: 'bg-assistant-message' },
  { d: 'M0 36L36 0H22L0 22Z', color: 'surface-3' },
  { d: 'M0 40L40 0H37L0 37Z', color: 'bg-user-message' },
  { d: star4(85, 85, 7), color: 'bg-user-message' },
]
const pill = [
  { d: body(20), color: 'bg-user-message' },
  { d: star4(85, 11, 5), color: 'bg-assistant-message' },
]

const assetSvg = (w, h, b) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">${b}</svg>`
// asset previews use the light-mode values of the named colors
const NAMES = { 'bg-user-message': '#a9c0f2', 'bg-assistant-message': '#f6f9ff', 'surface-3': '#eaf0fc' }
const paths = (list) => list.map((p) => `<path d="${p.d}" fill="${NAMES[p.color] ?? p.color}"/>`).join('')

export default {
  id: 'starry-a',
  theme: 'starry',
  title: '은하수',
  concept: '깊은 남보라 밤하늘에 은하수 띠가 비스듬히 흐르고, 작은 별이 천천히 깜빡이며 가끔 별똥별이 지나가요. 라이트는 더 밝은 푸른 박명의 밤이에요',
  mood: ['은하수', '남보라 밤', '느린 반짝임', '푸른 박명 밤'],
  mouse: '커서 주변 별이 천천히 밝아지고, 클릭하면 위쪽으로 별똥별이 하나 지나가요',
  colors: {
    label: 'Milky Way',
    roles: { accent: '#a99cff', danger: '#ff6b7a', success: '#5fd6a0', warning: '#f2b04a', pro: '#c79bff' },
    light: {
      roles: { accent: '#3f4fc4', danger: '#b3283a', success: '#1f7a52', warning: '#9a6410', pro: '#7a45b8' },
      gray: { anchors: { 'surface-0': '#b4c6ee', 'surface-1': '#d0dcf6', 'surface-2': '#eaf0fc', 'surface-3': '#eaf0fc', 'text-primary': '#141a40', 'text-secondary': '#2f3a6e', 'text-muted': '#3a4580' } },
    },
    dark: {
      gray: { anchors: { 'surface-0': '#0b0e2e', 'surface-1': '#141850', 'surface-2': '#1a1f60', 'surface-3': '#1f2568', 'text-primary': '#eceaff', 'text-secondary': '#c6c4ec', 'text-muted': '#a09fd0' } },
    },
  },
  messageColors: {
    light: { 'bg-user-message': '#a9c0f2', 'bg-assistant-message': '#f6f9ff', 'text-user-message': '#10183e', 'text-assistant-message': '#141a40' },
    dark: { 'bg-user-message': '#4d43a0', 'bg-assistant-message': '#171b48', 'text-user-message': '#ffffff', 'text-assistant-message': '#eceaff' },
  },
  style: {
    Text: { fontFamily: ['sans'], fontSize: 14, lineHeight: 22 },
    Heading: { fontWeight: 'bold', fontSize: 16, lineHeight: 22, color: 'text-assistant-message' },
    UserMessage: {
      color: 'text-user-message', backgroundColor: 'bg-user-message', paddingTop: 9, paddingBottom: 9, paddingLeft: 18, paddingRight: 18,
      fill: { vector: { viewBox: 96, slice: 20, paths: pill } },
    },
    AssistantMessage: {
      color: 'text-assistant-message', backgroundColor: 'bg-assistant-message', paddingTop: 22, paddingBottom: 22, paddingLeft: 22, paddingRight: 22,
      shadow: { x: 0, y: 2, blur: 10, color: '#00000040' },
      fill: { vector: { viewBox: 96, slice: 40, paths: glass } },
    },
    ToolUse: { color: 'text-primary', fontFamily: ['mono'], backgroundColor: 'surface-1', radius: 6, paddingX: 10 },
  },
  scene,
  assets: [
    { name: '반짝임 유리 말풍선', kind: 'decoration', svg: assetSvg(96, 96, paths(glass)) },
    { name: '별 달린 알약 말풍선', kind: 'decoration', svg: assetSvg(96, 48, `<g transform="scale(1 0.5)">${paths(pill)}</g>`) },
    { name: '은하수 (배경)', kind: 'scene', svg: scene },
    { name: '네 갈래 별', kind: 'scene', svg: assetSvg(24, 24, `<path d="${star4(12, 12, 10)}" fill="#a99cff"/>`) },
    { name: '별똥별', kind: 'scene', svg: assetSvg(60, 20, '<defs><linearGradient id="t" gradientUnits="userSpaceOnUse" x1="8" y1="14" x2="52" y2="3"><stop offset="0" stop-color="#a99cff" stop-opacity="0.95"/><stop offset="1" stop-color="#a99cff" stop-opacity="0"/></linearGradient></defs><path d="M8 14L52 3" stroke="url(#t)" stroke-width="2" stroke-linecap="round" fill="none"/><circle cx="8" cy="14" r="2.4" fill="#a99cff"/>') },
  ],
}
