import type { Hook, Register, ThemeSetArgs, ThemeStyle } from 'claude-code'

import { makeColors } from './make-colors.js'
// The five confirmed designs (spec §9). Each exports colors, messageColors, style and scene.
import christmas from '../themes/christmas.js'
import lab from '../themes/lab.js'
import aquarium from '../themes/aquarium.js'
import arcade from '../themes/arcade.js'
import starry from '../themes/starry.js'

type Draft = {
  title: string
  colors: Parameters<typeof makeColors>[0]
  messageColors?: { light?: Record<string, string>; dark?: Record<string, string> }
  style?: ThemeStyle
  scene?: string
}

const THEMES = { christmas, lab, aquarium, arcade, starry } as Record<string, Draft>
const IDS = Object.keys(THEMES)
const STORE_KEY = 'current'

function look(id: string): ThemeSetArgs {
  const d = THEMES[id] as Draft
  const { theme } = makeColors(d.colors)
  // Message colours are not makeColors inputs; they go into each mode after it (look.md, Style).
  const inputs = { ...theme.inputs }
  for (const mode of ['light', 'dark'] as const) {
    const extra = d.messageColors?.[mode]
    if (extra) inputs[mode] = { ...inputs[mode], ...extra } as typeof theme.inputs.light
  }
  return {
    colors: { ...theme, inputs },
    // backdrop.scene is a name; the Backdrop hook below draws that theme's SVG.
    // A flat tint (user's pick): panels and the footer stay readable, the scene still shows through. No blur: a backdrop blur over a moving scene cost 17-20 CPU points in every theme (perf-report), a flat tint costs about nothing.
    ...(d.scene ? { backdrop: { scene: id, glass: { blur: 0, opacity: 0.45 } } } : {}),
    ...(d.style ? { style: d.style } : {}),
  }
}

type Engine = Parameters<Hook<'session.start'>>[0]

async function apply($: Engine, id: string | undefined): Promise<string | undefined> {
  if (id === undefined) return undefined
  try {
    const set = await $.theme.set(look(id))
    return set.isDrawn ? undefined : set.reason
  } catch (error) {
    return String(error)
  }
}

function list(current: string | undefined): string {
  const names = IDS.map((id) => (id === current ? `${id} (current)` : id))
  return `/cc-theme [${names.join(' | ')} | off]`
}

export const register: Register = (on) => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'cc-theme',
      description: 'Switch the app theme: christmas, lab, aquarium, arcade, starry, or off',
      argumentHint: '[christmas | lab | aquarium | arcade | starry | off]',
    })
    // Nothing is applied on install: only a theme the person chose earlier comes back.
    const saved = (await $.store.get(STORE_KEY)) as string | undefined
    if (saved !== undefined && Object.hasOwn(THEMES, saved)) await apply($, saved)
    return next(e)
  })

  on('command.run', { command: 'cc-theme' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    const current = (await $.store.get(STORE_KEY)) as string | undefined
    if (arg === '') return { text: list(current), isTextDisplayOnly: true }
    if (arg === 'off') {
      await $.store.delete(STORE_KEY)
      await $.theme.clear()
      return { text: 'theme off', isTextDisplayOnly: true }
    }
    if (!Object.hasOwn(THEMES, arg)) return { text: `unknown theme "${arg}". ${list(current)}`, isTextDisplayOnly: true }
    const problem = await apply($, arg)
    if (problem) return { text: `could not apply ${arg}: ${problem}`, isTextDisplayOnly: true }
    await $.store.set(STORE_KEY, arg)
    return { text: `theme changed to ${arg}`, isTextDisplayOnly: true }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    const name = (e.props as { scene?: string }).scene
    const scene = name !== undefined && Object.hasOwn(THEMES, name) ? (THEMES[name] as Draft).scene : undefined
    if (!scene) return next(e)
    const { Svg } = $.ui.resolve(e)
    return <Svg source={scene} alt="cc-theme background" isInteractive />
  })
}
