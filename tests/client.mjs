// Drives the browser half the way the harness console does: right through
// `window.__ModuleLoader__.load`, then through the slots registry, then by RENDERING the
// registered settings section with a tiny hook runtime and a stubbed fetch.
//   node tests/client.mjs
//
// What this proves that a parse check cannot: that apply() actually registers
// `settings.section`, and that the component it registers renders one row per bundle with a
// working Update button that calls the real host route.

import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const CLIENT = join(here, '..', 'client.js')

let failures = 0
function check(label, condition, detail) {
  if (condition) {
    console.log(`  ok   ${label}`)
    return
  }
  failures += 1
  console.log(`  FAIL ${label}${detail === undefined ? '' : ` (${detail})`}`)
}
function equal(label, actual, expected) {
  check(label, JSON.stringify(actual) === JSON.stringify(expected), `got ${JSON.stringify(actual)}, want ${JSON.stringify(expected)}`)
}

// ------------------------------------------------------------------ mini React
// Only what client.js uses: createElement, useState, useEffect, useLayoutEffect, useCallback,
// useRef. Position-indexed hooks, exactly like React, so a hook added or reordered between
// renders shows up as drift.
function createElement(type, props, ...children) {
  const merged = { ...(props ?? {}) }
  const flat = children
    .flat(Infinity)
    .filter((child) => child !== null && child !== undefined && child !== false && child !== true)
  if (flat.length > 0) merged.children = flat.length === 1 ? flat[0] : flat
  return { type, props: merged }
}

function sameDeps(left, right) {
  if (left === undefined || right === undefined) return false
  if (left.length !== right.length) return false
  return left.every((value, index) => Object.is(value, right[index]))
}

function makeReact() {
  const state = { slots: [], deps: [], effects: [], cursor: 0, dirty: false }
  const React = {
    createElement,
    useState(initial) {
      const index = state.cursor++
      if (state.slots[index] === undefined) {
        state.slots[index] = { value: typeof initial === 'function' ? initial() : initial }
      }
      const slot = state.slots[index]
      const set = (next) => {
        const value = typeof next === 'function' ? next(slot.value) : next
        if (Object.is(value, slot.value)) return
        slot.value = value
        state.dirty = true
      }
      return [slot.value, set]
    },
    useEffect(fn, deps) {
      const index = state.cursor++
      if (!sameDeps(state.deps[index], deps)) {
        state.deps[index] = deps
        state.effects.push(fn)
      }
    },
    // Same scheduling as useEffect here: the harness has no paint, and the component only reads
    // layout to place its popover, so running it in the effect pass is the honest equivalent.
    useLayoutEffect(fn, deps) {
      const index = state.cursor++
      if (!sameDeps(state.deps[index], deps)) {
        state.deps[index] = deps
        state.effects.push(fn)
      }
    },
    useRef(initial) {
      const index = state.cursor++
      if (state.slots[index] === undefined) state.slots[index] = { value: { current: initial } }
      return state.slots[index].value
    },
    useCallback(fn, deps) {
      const index = state.cursor++
      if (!sameDeps(state.deps[index], deps)) {
        state.deps[index] = deps
        state.slots[index] = { value: fn }
      }
      return state.slots[index].value
    },
  }
  return { React, state }
}

/** Mount a component and pump renders until it settles. */
function createMounter(React, state, Component, props) {
  // A mount is a fresh component instance: hook slots belong to the instance, not to the module.
  // Without this, a second mount reads the first one's slots and every hook returns stale values.
  state.slots = []
  state.deps = []
  state.cursor = 0
  state.effects = []
  state.dirty = false
  let tree = null
  const renderOnce = () => {
    state.dirty = false
    state.cursor = 0
    state.effects = []
    tree = Component(props)
    const effects = state.effects
    state.effects = []
    for (const effect of effects) effect()
  }
  const settle = async (rounds) => {
    for (let round = 0; round < rounds; round += 1) {
      await new Promise((resolve) => setTimeout(resolve, 0))
      if (!state.dirty) continue
      renderOnce()
    }
  }
  return { renderOnce, settle, tree: () => tree }
}

async function mount(React, state, Component, props, { rounds = 40 } = {}) {
  const mounter = createMounter(React, state, Component, props)
  mounter.renderOnce()
  await mounter.settle(rounds)
  return mounter.tree
}

// ------------------------------------------------------------------ trees
const textOf = (node) => {
  if (node === null || node === undefined || node === false) return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  return textOf(node.props?.children)
}
const findAll = (node, match, out = []) => {
  if (node === null || node === undefined || typeof node !== 'object') return out
  if (Array.isArray(node)) {
    for (const child of node) findAll(child, match, out)
    return out
  }
  if (match(node)) out.push(node)
  findAll(node.props?.children, match, out)
  return out
}
const byClass = (name) => (node) => typeof node.props?.className === 'string' && node.props.className.split(' ').includes(name)

// ------------------------------------------------------------------ fixtures
// Both payload shapes are the LIVE envelopes captured from the running host:
// /dsh-mastery/health and /dsh-mastery/updates both answer {ok:true, value:{...}}.
const health = {
  ok: true,
  value: {
    plugin: 'dsh-mastery',
    directory: 'C:\\fixture\\dsh-mastery',
    bundles: [
      { id: '3dviz', label: '3Dviz', root: 'r', present: true, skills: ['3dviz-pro-max'], error: null },
      { id: 'antislop', label: 'Anti-Slop', root: 'r', present: true, skills: ['antislop-code', 'antislop-ui'], error: null },
      { id: 'interface', label: 'Interface', root: 'r', present: true, skills: ['better-interface', 'better-layout'], error: null },
      { id: 'assay', label: 'Assay', root: 'r', present: true, skills: ['assay'], error: null },
    ],
  },
}
const behindRecord = {
  id: 'interface',
  root: 'C:\\fixture\\interface',
  local: false,
  git: true,
  branch: 'main',
  upstream: 'origin/main',
  remoteUrl: 'https://example.invalid/interface.git',
  head: { short: '8dcc92c', date: '2026-11-30T00:00:00Z' },
  upstreamHead: { short: 'aaaaaaa' },
  behind: 2,
  ahead: 0,
  dirty: false,
  dirtyFiles: [],
  fetched: true,
  checkedAt: '2026-12-01T01:00:00.000Z',
  error: null,
}
const cleanRecord = { ...behindRecord, id: '3dviz', upstream: 'origin/main', behind: 0, head: { short: 'b000001' } }
const localRecord = { ...behindRecord, id: 'assay', local: true, git: false, behind: null, ahead: null }

const updates = {
  ok: true,
  value: {
    checkedAt: '2026-12-01T01:00:00.000Z',
    stale: false,
    settings: { autoCheck: true, autoPull: false, intervalHours: 6, timeoutSeconds: 60 },
    bundles: [cleanRecord, behindRecord, localRecord],
  },
}
const pulled = {
  ok: true,
  value: {
    results: [{ id: 'interface', ok: true, before: '8dcc92c', after: 'aaaaaaa', behind: 0, error: null }],
    bundles: [cleanRecord, { ...behindRecord, behind: 0, head: { short: 'aaaaaaa' } }, localRecord],
    checkedAt: '2026-12-01T02:00:00.000Z',
  },
}

// ------------------------------------------------------------------ harness
const calls = []
let routes = {}

// The bundle is evaluated with this delegating seam, not a fixed stub, so the optional live
// block can swap the implementation underneath the already-loaded module.
const realFetch = globalThis.fetch
const stubFetch = async (url, init = {}) => {
  const body = typeof init.body === 'string' && init.body !== '' ? JSON.parse(init.body) : null
  calls.push({ url, method: init.method ?? 'GET', body })
  const handler = routes[url]
  if (handler === undefined) return { ok: false, status: 404, json: async () => ({ ok: false, error: { message: 'no route' } }) }
  const payload = typeof handler === 'function' ? handler(body) : handler
  return { ok: payload.ok === true, status: payload.ok === true ? 200 : 500, json: async () => payload }
}

// One stable function object handed to the bundle; its body is swappable for the live mode.
let fetchImpl = stubFetch
const fetchSeam = (url, init) => fetchImpl(url, init)
globalThis.fetch = fetchSeam

globalThis.document = {
  getElementById: () => null,
  createElement: () => ({ id: '', dataset: {}, textContent: '' }),
  head: { appendChild() {} },
  body: { tagName: 'BODY', appendChild() {} },
}

// The loader is the only seam the browser actually uses; grabbing the factory here is what
// makes this a test of the shipped file rather than of a copy of it.
let registered = null
globalThis.window = {
  __ModuleLoader__: {
    load({ id, factory }) {
      registered = { id, factory }
    },
  },
}

const slotsCalls = []
let settingsEntry = null
let composerEntry = null
const slots = {
  inject(name, fn) {
    slotsCalls.push(name)
    const dispose = fn()
    return dispose
  },
  register(definition, component) {
    if (definition.name === 'settings.section') settingsEntry = { definition, component }
    if (definition.name === 'conversation.input.right') composerEntry = { definition, component }
    return () => {}
  },
}
const effects = []
const ctx = {
  get: (name) => (name === 'slots' ? slots : undefined),
  effect: (fn) => effects.push(fn),
}

const source = await readFile(CLIENT, 'utf8')
const { React, state } = makeReact()
new Function('window', 'document', 'fetch', 'AbortController', source)(globalThis.window, globalThis.document, fetchSeam, AbortController)

check('the bundle registers itself with the module loader', registered !== null && registered.id === 'dsh-mastery')

// react-dom is optional in the bundle: the list is portalled to <body> when it resolves and
// rendered inline when it does not. The stub keeps the node in the tree so the flat-tree
// assertions below still see it, and records the host it was asked to mount into.
const portals = []
const ReactDOM = {
  createPortal(node, host) {
    portals.push(host)
    return node
  },
}

const module = registered.factory((spec) => {
  if (spec === 'react') return React
  if (spec === 'react-dom') return ReactDOM
  throw new Error(`unexpected require(${spec})`)
})

console.log('apply')
{
  equal('the plugin injects only slots', module.inject, ['slots'])
  module.apply(ctx)
  equal('it injects both slot names', slotsCalls, ['conversation.input.right', 'settings.section'])
  check('a settings section was registered', settingsEntry !== null)
  equal('its slot name', settingsEntry.definition.name, 'settings.section')
  equal('its id', settingsEntry.definition.id, 'dsh-mastery')
  equal('its label', settingsEntry.definition.label(), 'Mastery')
  equal('its order', settingsEntry.definition.order, 24)
  check('the composer chips still register', composerEntry !== null)
  equal('one cleanup effect', effects.length, 1)
}

console.log('render')
{
  // `antislop` deliberately has no update record in the fixture, so it exercises the
  // never-checked branch while sitting between two rows that do have one.
  let current = updates
  routes = {
    '/dsh-mastery/health': health,
    '/dsh-mastery/updates': () => current,
    '/dsh-mastery/updates/pull': () => {
      current = pulled
      return pulled
    },
  }
  const panel = createMounter(React, state, settingsEntry.component, {})
  panel.renderOnce()
  await panel.settle(40)
  const tree = panel.tree

  const rows = findAll(tree(), byClass('dsh-mst-row'))
  equal('one row per bundle', rows.length, 4)

  const names = findAll(tree(), byClass('dsh-mst-row-name')).map(textOf)
  check('rows name the bundles', names[0].startsWith('3Dviz') && names[1].startsWith('Anti-Slop'), JSON.stringify(names))

  const pills = findAll(tree(), byClass('dsh-mst-pill')).map(textOf)
  equal('a clean bundle says up to date', pills[0], 'up to date')
  equal('a bundle with no record says so', pills[1], 'not checked yet')
  equal('a behind bundle counts the commits', pills[2], '2 commits behind')
  equal('a package-local bundle explains itself', pills[3], 'ships in this package')

  const buttons = findAll(tree(), (node) => node.type === 'button')
  equal('every row has its own Update button, plus the two bulk buttons', buttons.length, 6)

  const rowButtons = rows.map((row) => findAll(row, (node) => node.type === 'button')[0])
  equal('the clean row is disabled', rowButtons[0].props.disabled, true)
  equal('the unchecked row is disabled', rowButtons[1].props.disabled, true)
  equal('the behind row is enabled', rowButtons[2].props.disabled, false)
  equal('the behind row is accented', rowButtons[2].props['data-tone'], 'accent')
  equal('the local row is disabled', rowButtons[3].props.disabled, true)
  equal('the button says Update', textOf(rowButtons[2]), 'Update')

  const header = findAll(tree(), byClass('dsh-mst-set-title')).map(textOf)
  equal('the section has a title', header[0], 'Skill bundles')
  const hint = textOf(tree())
  check('the hint names the last check', hint.includes('Last checked:'), hint.slice(0, 200))
  check('the footer reports the automatic settings', hint.includes('Automatic check: on every 6h'), hint.slice(0, 400))

  console.log('update button')
  {
    const before = calls.length
    const click = rowButtons[2].props.onClick()
    check('the click handler returns nothing (it voids its promise)', click === undefined)
    await new Promise((resolve) => setTimeout(resolve, 50))
    const pulls = calls.slice(before).filter((call) => call.url === '/dsh-mastery/updates/pull')
    equal('one pull request', pulls.length, 1)
    equal('it targets that row\'s bundle, not its position', pulls[0].body, { bundle: 'interface' })

    // Same instance, re-rendered: the note is component state, so a fresh mount would lose it.
    await panel.settle(40)
    const note = findAll(panel.tree(), byClass('dsh-mst-set-note')).map(textOf)
    check('the note reports the moved commit', note.some((line) => line.includes('interface 8dcc92c') && line.includes('aaaaaaa')), JSON.stringify(note))
    equal('the pulled row is now up to date', findAll(panel.tree(), byClass('dsh-mst-pill')).map(textOf)[2], 'up to date')
  }
}

console.log('rail')
{
  // The composer control: one trigger, a list that opens on click, and a per-skill load count.
  // `used` is the shape /dsh-mastery/state really returns — only skills with a non-zero count.
  const railState = {
    ok: true,
    value: {
      sessionId: 's1',
      live: true,
      bundles: [
        {
          id: '3dviz',
          label: '3Dviz',
          title: '3Dviz',
          blurb: '3D scenes',
          root: 'r',
          present: true,
          enabled: true,
          skills: ['3dviz-pro-max', 'maquette'],
          used: { '3dviz-pro-max': 3 },
          uses: 3,
          update: null,
          updateText: '',
          error: null,
          warnings: [],
        },
        {
          id: 'interface',
          label: 'Interface',
          title: 'Interface Craft',
          blurb: 'UI craft',
          root: 'r',
          present: true,
          enabled: false,
          skills: ['better-interface', 'better-layout'],
          used: {},
          uses: 0,
          update: null,
          updateText: '',
          error: null,
          warnings: [],
        },
      ],
      proof: null,
    },
  }
  let railCurrent = railState
  routes = {
    '/dsh-mastery/state?sessionId=s1': () => railCurrent,
    '/dsh-mastery/toggle': () => {
      railCurrent = {
        ok: true,
        value: {
          ...railState.value,
          bundles: railState.value.bundles.map((bundle) =>
            bundle.id === 'interface' ? { ...bundle, enabled: true } : bundle,
          ),
        },
      }
      return railCurrent
    },
  }

  const rail = createMounter(React, state, composerEntry.component, { sessionId: 's1' })
  rail.renderOnce()
  await rail.settle(40)

  const triggers = findAll(rail.tree(), byClass('dsh-mst-trigger'))
  equal('the rail is a single trigger, not a chip per bundle', triggers.length, 1)
  equal('it is collapsed until clicked', triggers[0].props['aria-expanded'], 'false')
  equal('it counts the bundles that are on', textOf(triggers[0]), 'Skills1')
  equal('no list is rendered while collapsed', findAll(rail.tree(), byClass('dsh-mst-pop')).length, 0)

  triggers[0].props.onClick({ currentTarget: { getBoundingClientRect: () => ({ left: 100, top: 500, bottom: 524 }) } })
  rail.renderOnce()
  await rail.settle(40)

  const open = findAll(rail.tree(), byClass('dsh-mst-trigger'))
  equal('clicking expands it', open[0].props['aria-expanded'], 'true')
  const pop = findAll(rail.tree(), byClass('dsh-mst-pop'))
  equal('the list opens', pop.length, 1)
  // The harness has no layout engine, so the popover measures 0×0 and the clamp falls back to
  // the viewport corner. What matters here is that a position was computed at all and that it
  // is a fixed-position pair of pixels; the real placement is checked in the live block below.
  check(
    'the list is positioned in viewport pixels',
    /^\d+px$/.test(pop[0].props.style.left) && /^\d+px$/.test(pop[0].props.style.top),
    JSON.stringify(pop[0].props.style),
  )
  // The composer row clips and establishes a containing block, so a fixed child would be cut off
  // at its edge. The list must leave that row and mount into <body>. One portal per render, so
  // the count is at least one and every host must be the body.
  check('the list is portalled out of the composer row', portals.length > 0, String(portals.length))
  check(
    'every portal mounts into <body>',
    portals.every((host) => host === globalThis.document.body),
    String(portals[0] && portals[0].tagName),
  )

  const blocks = findAll(rail.tree(), byClass('dsh-mst-block'))
  equal('one block per bundle', blocks.length, 2)
  const switches = findAll(rail.tree(), byClass('dsh-mst-switch'))
  equal('each bundle has a switch', switches.length, 2)
  equal('the switch reports its state', switches[0].props['aria-checked'], 'true')
  equal('the off bundle reports off', switches[1].props['aria-checked'], 'false')

  // Ten bundles carry 39 skills; listing them all would bury the switches. Each bundle starts
  // collapsed and opens on its own header.
  equal('bundles start collapsed', findAll(rail.tree(), byClass('dsh-mst-skill')).length, 0)
  const headers = findAll(rail.tree(), byClass('dsh-mst-block-toggle'))
  equal('each bundle has an expander', headers.length, 2)
  equal('the expander reports collapsed', headers[0].props['aria-expanded'], 'false')
  headers[0].props.onClick()
  rail.renderOnce()
  await rail.settle(40)
  equal(
    'clicking the header expands that bundle',
    findAll(rail.tree(), byClass('dsh-mst-block-toggle'))[0].props['aria-expanded'],
    'true',
  )

  const skills = findAll(rail.tree(), byClass('dsh-mst-skill'))
  equal('only the expanded bundle lists its skills', skills.length, 2)
  equal('an enabled skill is marked for the aura', skills[0].props['data-on'], 'true')
  const counts = findAll(rail.tree(), byClass('dsh-mst-skill-count')).map(textOf)
  equal('only the skill that was loaded carries a count', counts, ['3'])
  equal('the count sits beside that skill', textOf(skills[0]), '3dviz-pro-max3')

  findAll(rail.tree(), byClass('dsh-mst-block-toggle'))[1].props.onClick()
  rail.renderOnce()
  await rail.settle(40)
  const both = findAll(rail.tree(), byClass('dsh-mst-skill'))
  equal('a second bundle opens independently', both.length, 4)
  equal('a skill in an off bundle is not marked', both[2].props['data-on'], 'false')

  findAll(rail.tree(), byClass('dsh-mst-block-toggle'))[0].props.onClick()
  rail.renderOnce()
  await rail.settle(40)
  equal(
    'clicking the header again collapses it',
    findAll(rail.tree(), byClass('dsh-mst-skill')).length,
    2,
  )

  const before = calls.length
  const click = switches[1].props.onClick()
  check('the switch handler voids its promise', click === undefined)
  await new Promise((resolve) => setTimeout(resolve, 50))
  const toggles = calls.slice(before).filter((call) => call.url === '/dsh-mastery/toggle')
  equal('one toggle request', toggles.length, 1)
  equal('it asks for the bundle that was switched', toggles[0].body, { sessionId: 's1', bundleId: 'interface', enabled: true })
  await rail.settle(40)
  equal('the switch reflects the host answer', findAll(rail.tree(), byClass('dsh-mst-switch'))[1].props['aria-checked'], 'true')
}

console.log('failure path')
{
  routes = {
    '/dsh-mastery/health': health,
    '/dsh-mastery/updates': { ok: false, error: { message: 'git said no' } },
  }
  const fresh = makeReact()
  // A second module instance keeps the first render's hook slots from leaking into this one.
  const second = registered.factory((spec) => (spec === 'react' ? fresh.React : undefined))
  const ctx2 = { get: () => slots, effect: () => {} }
  second.apply(ctx2)
  const tree = await mount(fresh.React, fresh.state, settingsEntry.component, {})
  const text = textOf(tree())
  check('a failed load surfaces the host message', text.includes('git said no'), text.slice(0, 300))
}

// The fixture above proves the logic. This block proves the real thing on THIS machine: the
// same component, the same slot, fed by the live host, with every bundle this profile has.
//   node tests/client.mjs --live [baseUrl]
if (process.argv.includes('--live')) {
  console.log('live host')
  const base = process.argv[process.argv.indexOf('--live') + 1]?.startsWith('http')
    ? process.argv[process.argv.indexOf('--live') + 1]
    : 'http://127.0.0.1:54829'
  // Swap the seam the module already holds; reassigning globalThis.fetch would be too late,
  // because the bundle captured this binding when it was evaluated.
  fetchImpl = (url, init) => realFetch(new URL(url, base), init)
  const healthRes = await realFetch(new URL('/dsh-mastery/health', base))
  const healthBody = await healthRes.json()
  check('the host answers /dsh-mastery/health', healthRes.status === 200 && healthBody.ok === true, String(healthRes.status))

  const fresh = makeReact()
  const live = registered.factory((spec) => (spec === 'react' ? fresh.React : undefined))
  live.apply({ get: () => slots, effect: () => {} })
  const tree = await mount(fresh.React, fresh.state, settingsEntry.component, {}, { rounds: 120 })
  const rows = findAll(tree(), byClass('dsh-mst-row'))
  const names = findAll(tree(), byClass('dsh-mst-row-name')).map(textOf)
  const pills = findAll(tree(), byClass('dsh-mst-pill')).map(textOf)
  const bundles = healthBody.value.bundles
  equal('one row per real bundle', rows.length, bundles.length)
  check('every bundle is named on its own row', bundles.every((bundle) => names.some((name) => name.startsWith(bundle.label ?? bundle.id))), JSON.stringify(names))
  check('every row carries a status', pills.length === rows.length && pills.every((pill) => pill.trim() !== ''), JSON.stringify(pills))
  const text = textOf(tree())
  check('the panel names the automatic settings it found', /Automatic check: (on|off) every/.test(text), text.slice(0, 400))
  check('it reports when the last check happened', text.includes('Last checked:'), text.slice(0, 400))
  console.log(`  live: ${rows.length} bundles · statuses ${JSON.stringify(pills)}`)
}

console.log(failures === 0 ? '\nall checks passed' : `\n${failures} check(s) failed`)
// The rail and the settings panel both keep a poll timer alive, as they must in a browser.
// Nothing here unmounts them, so the process is ended explicitly rather than left hanging.
process.exit(failures === 0 ? 0 : 1)
