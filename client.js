// dsh-mastery — browser half.
//
// One control in the composer tool row, immediately left of the model selector
// (`conversation.input.right` sits between `input.plan` and `input.model`). Clicking it opens a
// list of every bundle and every skill inside it. A bundle is a per-chat switch: turning it on
// asks the Host to register that bundle's skills into THIS session's agent layer, which changes
// the `<available_skills>` catalog the model receives on its next step. Nothing is global and
// nothing is hidden — the number beside a skill is how many times the model actually pulled that
// skill's body in this chat, and the arrow beside a bundle is how many commits its git source is
// behind upstream (the Host checks that; this file only displays it).

window.__ModuleLoader__.load({
  id: 'dsh-mastery',
  factory: (require) => {
    const React = require('react')
    const h = React.createElement

    // The composer row is inside a stacking context that also clips (it carries a transform and a
    // backdrop filter), so a `position: fixed` child is positioned against that row instead of the
    // viewport and gets cut off at its edge. The list is therefore rendered into <body> through a
    // portal when react-dom is reachable, and falls back to an inline node when it is not.
    let createPortal = null
    try {
      const ReactDOM = require('react-dom')
      if (ReactDOM !== null && ReactDOM !== undefined && typeof ReactDOM.createPortal === 'function') {
        createPortal = ReactDOM.createPortal
      }
    } catch {
      createPortal = null
    }

    const ROUTE = '/dsh-mastery'
    const STYLE_ID = 'dsh-mastery-style'
    const POP_WIDTH = 340

    const CSS = `
.dsh-mst { position: relative; display: inline-flex; align-items: center; }
.dsh-mst-trigger { display: inline-flex; align-items: center; gap: 6px; height: 24px; padding: 0 9px;
  border-radius: 999px; border: 1px solid var(--dsw-alias-border-l2); background: transparent;
  color: var(--dsw-alias-label-secondary); font: inherit; font-size: 11px; line-height: 1;
  cursor: pointer; white-space: nowrap; transition: background 120ms ease, color 120ms ease, border-color 120ms ease; }
.dsh-mst-trigger:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.dsh-mst-trigger:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.dsh-mst-trigger[aria-expanded="true"] { background: var(--dsw-alias-bg-layer-2);
  border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-label-primary); }
.dsh-mst-trigger-count { font-variant-numeric: tabular-nums; color: var(--dsw-alias-brand-primary); }
.dsh-mst-caret { width: 0; height: 0; border-left: 3px solid transparent; border-right: 3px solid transparent;
  border-top: 4px solid currentColor; opacity: 0.7; transition: transform 140ms ease; }
.dsh-mst-trigger[aria-expanded="true"] .dsh-mst-caret { transform: rotate(180deg); }

.dsh-mst-pop { position: fixed; z-index: 120; width: ${POP_WIDTH}px; max-height: min(60vh, 460px);
  overflow: auto; box-sizing: border-box; padding: 8px; border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28); }
.dsh-mst-pop-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px;
  padding: 2px 6px 8px; color: var(--dsw-alias-label-secondary); font-size: 11px; }
.dsh-mst-pop-title { color: var(--dsw-alias-label-primary); font-size: 12px; font-weight: 600; }
.dsh-mst-block { padding: 2px; border-radius: 8px; }
.dsh-mst-block:hover { background: var(--dsw-alias-bg-layer-2); }
.dsh-mst-block-head { display: flex; align-items: center; gap: 8px; }
.dsh-mst-block-toggle { flex: 1; min-width: 0; display: flex; align-items: center; gap: 6px;
  padding: 4px 6px; border: 0; border-radius: 6px; background: transparent; color: inherit;
  font: inherit; text-align: left; cursor: pointer; }
.dsh-mst-block-toggle:disabled { cursor: default; }
.dsh-mst-block-toggle:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -1px; }
.dsh-mst-chevron { flex: none; width: 0; height: 0; border-top: 4px solid transparent;
  border-bottom: 4px solid transparent; border-left: 5px solid currentColor; opacity: 0.55;
  transition: transform 140ms ease; }
.dsh-mst-block[data-open="true"] .dsh-mst-chevron { transform: rotate(90deg); }
.dsh-mst-block-name { flex: none; color: var(--dsw-alias-label-primary); font-size: 12px; font-weight: 600; }
.dsh-mst-block-sub { flex: 1; min-width: 0; color: var(--dsw-alias-label-secondary); font-size: 10px;
  font-weight: 400; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-mst-behind { font-variant-numeric: tabular-nums; font-size: 10px;
  color: var(--dsw-alias-state-warning-primary, #c98100); }
.dsh-mst-switch { position: relative; flex: none; width: 28px; height: 16px; padding: 0; border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l2); background: transparent; cursor: pointer;
  transition: background 140ms ease, border-color 140ms ease; }
.dsh-mst-switch::after { content: ""; position: absolute; top: 2px; left: 2px; width: 10px; height: 10px;
  border-radius: 50%; background: var(--dsw-alias-state-idle-primary);
  transition: transform 140ms ease, background 140ms ease; }
.dsh-mst-switch[aria-checked="true"] { background: var(--dsw-alias-brand-primary);
  border-color: var(--dsw-alias-brand-primary); }
.dsh-mst-switch[aria-checked="true"]::after { transform: translateX(12px); background: #fff; }
.dsh-mst-switch:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.dsh-mst-switch:disabled { opacity: 0.45; cursor: default; }
.dsh-mst-skills { display: flex; flex-direction: column; gap: 2px; margin: 2px 0 4px 17px; padding: 0;
  list-style: none; }
.dsh-mst-skill { position: relative; display: flex; align-items: center; gap: 8px; padding: 3px 7px;
  border-radius: 6px; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.5; }
.dsh-mst-skill[data-on="true"] { color: var(--dsw-alias-label-primary); }
.dsh-mst-skill[data-on="true"]::after { content: ""; position: absolute; inset: 0; border-radius: inherit;
  border: 1px solid var(--dsw-alias-brand-primary); pointer-events: none;
  animation: dsh-mst-aura 2.6s ease-in-out infinite; }
@keyframes dsh-mst-aura {
  0%, 100% { opacity: 0.22; box-shadow: 0 0 0 0 transparent; }
  50% { opacity: 0.85; box-shadow: 0 0 9px 1px var(--dsw-alias-brand-primary); }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-mst-skill[data-on="true"]::after { animation: none; opacity: 0.6; }
}
.dsh-mst-skill-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-mst-skill-count { flex: none; font-variant-numeric: tabular-nums; font-size: 10px; padding: 0 5px;
  border-radius: 999px; border: 1px solid currentColor; color: var(--dsw-alias-brand-primary); }
.dsh-mst-empty { padding: 4px 7px; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.5; }
.dsh-mst-empty[data-tone="error"] { color: var(--dsw-alias-state-error-primary); }
.dsh-mst-warn { display: inline-flex; align-items: center; gap: 5px; height: 24px; padding: 0 9px;
  border-radius: 999px; border: 1px solid var(--dsw-alias-state-error-primary);
  color: var(--dsw-alias-state-error-primary); font-size: 11px; cursor: help; }

/* Settings page: one row per bundle, each with its own Update button. */
.dsh-mst-set { display: flex; flex-direction: column; gap: 10px; }
.dsh-mst-set-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.dsh-mst-set-title { color: var(--dsw-alias-label-primary); font-size: 14px; font-weight: 600; margin: 0; }
.dsh-mst-set-hint { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.5; margin: 4px 0 0; }
.dsh-mst-set-actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.dsh-mst-btn { display: inline-flex; align-items: center; gap: 5px; height: 26px; padding: 0 10px;
  border-radius: 6px; border: 1px solid var(--dsw-alias-border-l2); background: transparent;
  color: var(--dsw-alias-label-secondary); font: inherit; font-size: 11px; line-height: 1;
  cursor: pointer; white-space: nowrap; transition: background 120ms ease, color 120ms ease, border-color 120ms ease; }
.dsh-mst-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.dsh-mst-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.dsh-mst-btn:disabled { opacity: 0.5; cursor: default; }
.dsh-mst-btn[data-tone="accent"] { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }
.dsh-mst-btn[data-tone="accent"]:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-brand-primary); }
.dsh-mst-list { display: flex; flex-direction: column; gap: 6px; }
.dsh-mst-row { display: flex; align-items: center; gap: 10px; padding: 8px 10px;
  border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); }
.dsh-mst-row-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.dsh-mst-row-name { display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
  color: var(--dsw-alias-label-primary); font-size: 13px; font-weight: 600; }
.dsh-mst-row-sub { color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.4;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-mst-pill { font-size: 10px; line-height: 1.6; padding: 0 7px; border-radius: 999px;
  border: 1px solid currentColor; font-weight: 500; white-space: nowrap; }
.dsh-mst-pill[data-tone="ok"] { color: var(--dsw-alias-state-success-primary, #2e9e5b); }
.dsh-mst-pill[data-tone="warn"] { color: var(--dsw-alias-state-warning-primary, #c98100); }
.dsh-mst-pill[data-tone="error"] { color: var(--dsw-alias-state-error-primary, #d64545); }
.dsh-mst-pill[data-tone="muted"] { color: var(--dsw-alias-label-secondary); border-color: var(--dsw-alias-border-l2); }
.dsh-mst-set-note { font-size: 11px; line-height: 1.5; margin: 0; }
.dsh-mst-set-note[data-tone="ok"] { color: var(--dsw-alias-state-success-primary, #2e9e5b); }
.dsh-mst-set-note[data-tone="error"] { color: var(--dsw-alias-state-error-primary, #d64545); }
`

    /** One call to the Host route; throws the Host's own message on failure. */
    async function request(path, init) {
      const response = await fetch(ROUTE + path, init)
      let payload = null
      try {
        payload = await response.json()
      } catch {
        payload = null
      }
      if (!response.ok || payload === null || payload.ok !== true) {
        const message =
          payload !== null && payload.error !== undefined && typeof payload.error.message === 'string'
            ? payload.error.message
            : `mastery request failed (${response.status})`
        throw new Error(message)
      }
      return payload.value
    }

    function behindOf(bundle) {
      const update = bundle.update
      if (update === null || update === undefined) return 0
      return typeof update.behind === 'number' && update.behind > 0 ? update.behind : 0
    }

    function bundleTitle(bundle) {
      const parts = []
      if (bundle.blurb !== '') parts.push(bundle.blurb)
      if (bundle.skills.length > 0) parts.push(`skills: ${bundle.skills.join(', ')}`)
      if (bundle.error !== undefined && bundle.error !== null) parts.push(bundle.error)
      if (typeof bundle.updateText === 'string' && bundle.updateText !== '') parts.push(`source: ${bundle.updateText}`)
      if (bundle.uses > 0) parts.push(`loaded ${bundle.uses}\u00d7 in this chat`)
      else if (bundle.enabled) parts.push('enabled, not loaded yet')
      parts.push(bundle.enabled ? 'Switch off to remove from this chat' : 'Switch on to add to this chat')
      return parts.join('\n')
    }

    /**
     * One bundle: a header that expands its skill list, and its switch. Collapsed by default —
     * ten bundles carry 39 skills, and listing them all turns the menu into a wall of text.
     * A plain render helper rather than a component: it holds no state, so the list stays one
     * flat tree.
     */
    function renderBundle({ bundle, pending, onToggle, expanded, onExpand }) {
      const unavailable = bundle.present === false || bundle.skills.length === 0
      const behind = behindOf(bundle)
      const used = bundle.used !== null && bundle.used !== undefined ? bundle.used : {}
      const count = bundle.skills.length
      const shown = expanded === true && count > 0
      return h(
        'div',
        { className: 'dsh-mst-block', key: bundle.id, 'data-bundle': bundle.id, 'data-open': shown ? 'true' : 'false' },
        h(
          'div',
          { className: 'dsh-mst-block-head' },
          h(
            'button',
            {
              type: 'button',
              className: 'dsh-mst-block-toggle',
              'aria-expanded': shown ? 'true' : 'false',
              'aria-label': `${bundle.label}: ${shown ? 'hide' : 'show'} its ${count} skill${count === 1 ? '' : 's'}`,
              title: bundleTitle(bundle),
              disabled: count === 0,
              onClick: () => onExpand(bundle.id),
            },
            h('span', { className: 'dsh-mst-chevron', 'aria-hidden': 'true' }),
            h('span', { className: 'dsh-mst-block-name' }, bundle.label),
            behind > 0 ? h('span', { className: 'dsh-mst-behind' }, `\u2191${behind}`) : null,
            h('span', { className: 'dsh-mst-block-sub' }, `${count} skill${count === 1 ? '' : 's'}`),
          ),
          h('button', {
            type: 'button',
            className: 'dsh-mst-switch',
            role: 'switch',
            'aria-checked': bundle.enabled ? 'true' : 'false',
            'aria-label': `${bundle.title}: ${bundle.enabled ? 'on' : 'off'} for this chat`,
            title: bundleTitle(bundle),
            disabled: pending || unavailable,
            onClick: () => void onToggle(bundle),
          }),
        ),
        count === 0
          ? h(
              'div',
              { className: 'dsh-mst-empty', 'data-tone': 'error' },
              bundle.error !== null && bundle.error !== undefined ? bundle.error : 'no skills found in this bundle',
            )
          : shown
            ? h(
                'ul',
                { className: 'dsh-mst-skills' },
                bundle.skills.map((name) => {
                  const loads = typeof used[name] === 'number' ? used[name] : 0
                  return h(
                    'li',
                    { key: name, className: 'dsh-mst-skill', 'data-on': bundle.enabled ? 'true' : 'false' },
                    h('span', { className: 'dsh-mst-skill-name' }, name),
                    loads > 0
                      ? h(
                          'span',
                          { className: 'dsh-mst-skill-count', title: `loaded ${loads}\u00d7 in this chat` },
                          String(loads),
                        )
                      : null,
                  )
                }),
              )
            : null,
      )
    }

    /**
     * The composer control. A single trigger, and a list that opens on click: the rail used to be
     * one chip per bundle, which stopped working at ten bundles and never showed which skills a
     * bundle actually carries.
     */
    function Rail(props) {
      const sessionId = props !== null && props !== undefined ? props.sessionId : undefined
      const [state, setState] = React.useState(null)
      const [error, setError] = React.useState('')
      const [pending, setPending] = React.useState('')
      const [open, setOpen] = React.useState(false)
      const [expanded, setExpanded] = React.useState({})
      const [anchor, setAnchor] = React.useState(null)
      const [position, setPosition] = React.useState(null)
      const popRef = React.useRef(null)
      const triggerRef = React.useRef(null)

      const refresh = React.useCallback(
        async (signal) => {
          if (sessionId === undefined || sessionId === null) return
          try {
            const value = await request(`/state?sessionId=${encodeURIComponent(String(sessionId))}`, { signal })
            setState(value)
            setError('')
          } catch (failure) {
            if (failure !== null && failure !== undefined && failure.name === 'AbortError') return
            setError(failure !== null && failure !== undefined && failure.message ? failure.message : String(failure))
          }
        },
        [sessionId],
      )

      React.useEffect(() => {
        const controller = new AbortController()
        void refresh(controller.signal)
        return () => controller.abort()
      }, [refresh])

      // The count is evidence, so it must catch up while the turn runs.
      React.useEffect(() => {
        if (sessionId === undefined || sessionId === null) return undefined
        const timer = setInterval(() => {
          if (typeof document !== 'undefined' && document.hidden) return
          void refresh()
        }, 5000)
        return () => clearInterval(timer)
      }, [refresh, sessionId])

      // Place the list above the trigger, then clamp it into the window. Measured after paint so
      // the real height is used; `position` only changes when the numbers do, or this would loop.
      React.useLayoutEffect(() => {
        if (!open || anchor === null) return
        const element = popRef.current
        const rect =
          element !== null && element !== undefined && typeof element.getBoundingClientRect === 'function'
            ? element.getBoundingClientRect()
            : null
        const width = rect !== null && rect.width > 0 ? rect.width : POP_WIDTH
        const height = rect !== null && rect.height > 0 ? rect.height : 0
        const viewportWidth = typeof window !== 'undefined' && window.innerWidth > 0 ? window.innerWidth : 1280
        const viewportHeight = typeof window !== 'undefined' && window.innerHeight > 0 ? window.innerHeight : 800
        const left = Math.max(8, Math.min(anchor.left, viewportWidth - width - 8))
        let top = anchor.top - height - 8
        if (top < 8) top = anchor.bottom + 8
        top = Math.max(8, Math.min(top, viewportHeight - height - 8))
        setPosition((previous) =>
          previous !== null && previous.left === left && previous.top === top ? previous : { left, top },
        )
      }, [open, anchor, state])

      React.useEffect(() => {
        if (!open) return undefined
        if (typeof document === 'undefined' || typeof document.addEventListener !== 'function') return undefined
        const onPointerDown = (event) => {
          const element = popRef.current
          if (element !== null && element !== undefined && typeof element.contains === 'function' && element.contains(event.target)) return
          // The trigger is outside the portalled list, so it needs its own exemption or the
          // pointerdown would close the list and the click would immediately reopen it.
          const button = triggerRef.current
          if (button !== null && button !== undefined && typeof button.contains === 'function' && button.contains(event.target)) return
          setOpen(false)
        }
        const onKeyDown = (event) => {
          if (event.key === 'Escape') setOpen(false)
        }
        document.addEventListener('pointerdown', onPointerDown, true)
        document.addEventListener('keydown', onKeyDown, true)
        return () => {
          document.removeEventListener('pointerdown', onPointerDown, true)
          document.removeEventListener('keydown', onKeyDown, true)
        }
      }, [open])

      const toggle = React.useCallback(
        async (bundle) => {
          if (sessionId === undefined || sessionId === null || pending !== '') return
          setPending(bundle.id)
          try {
            const value = await request('/toggle', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ sessionId: String(sessionId), bundleId: bundle.id, enabled: !bundle.enabled }),
            })
            setState(value)
            setError('')
          } catch (failure) {
            setError(failure !== null && failure !== undefined && failure.message ? failure.message : String(failure))
          } finally {
            setPending('')
          }
        },
        [pending, sessionId],
      )

      const onExpand = React.useCallback((id) => {
        setExpanded((previous) => {
          const next = { ...previous }
          if (next[id] === true) delete next[id]
          else next[id] = true
          return next
        })
      }, [])

      const onTrigger = React.useCallback(
        (event) => {
          if (open) {
            setOpen(false)
            return
          }
          const element = event !== null && event !== undefined ? event.currentTarget : null
          const rect =
            element !== null && element !== undefined && typeof element.getBoundingClientRect === 'function'
              ? element.getBoundingClientRect()
              : { left: 8, top: 0, bottom: 0 }
          setAnchor({ left: rect.left, top: rect.top, bottom: rect.bottom })
          setPosition(null)
          setOpen(true)
        },
        [open],
      )

      if (sessionId === undefined || sessionId === null) return null

      const bundles = state !== null && Array.isArray(state.bundles) ? state.bundles : []
      if (bundles.length === 0 && error !== '') {
        return h('span', { className: 'dsh-mst' }, h('span', { className: 'dsh-mst-warn', title: error }, 'skills!'))
      }

      const on = bundles.filter((bundle) => bundle.enabled === true).length
      const trigger = h(
        'button',
        {
          ref: triggerRef,
          type: 'button',
          className: 'dsh-mst-trigger',
          'aria-expanded': open ? 'true' : 'false',
          'aria-haspopup': 'dialog',
          'aria-label': `Skills: ${on} of ${bundles.length} bundles on for this chat`,
          title: 'Skill bundles for this chat',
          onClick: onTrigger,
        },
        h('span', null, 'Skills'),
        on > 0 ? h('span', { className: 'dsh-mst-trigger-count' }, String(on)) : null,
        h('span', { className: 'dsh-mst-caret', 'aria-hidden': 'true' }),
      )

      if (!open) return h('div', { className: 'dsh-mst' }, trigger)

      const list = h(
        'div',
        {
          ref: popRef,
          className: 'dsh-mst-pop',
          role: 'dialog',
          'aria-label': 'Skills for this chat',
          style:
            position === null
              ? { left: '8px', top: '8px', visibility: 'hidden' }
              : { left: `${position.left}px`, top: `${position.top}px` },
        },
        h(
          'div',
          { className: 'dsh-mst-pop-head' },
          h('span', { className: 'dsh-mst-pop-title' }, 'Skills'),
          h('span', null, `${on} of ${bundles.length} bundles on`),
        ),
        error === '' ? null : h('div', { className: 'dsh-mst-empty', 'data-tone': 'error' }, error),
        bundles.length === 0
          ? h('div', { className: 'dsh-mst-empty' }, 'Loading skill bundles\u2026')
          : bundles.map((bundle) =>
              renderBundle({
                bundle,
                pending: pending === bundle.id,
                onToggle: toggle,
                expanded: expanded[bundle.id] === true,
                onExpand,
              }),
            ),
      )

      const host = typeof document !== 'undefined' && document !== null ? document.body : null
      const mounted = createPortal !== null && host !== null && host !== undefined ? createPortal(list, host) : list
      return h('div', { className: 'dsh-mst' }, trigger, mounted)
    }

    /** "3 behind" / "up to date" / "not checked yet" — the one phrase a settings row needs. */
    function statusOf(bundle) {
      if (bundle === null || bundle === undefined) return { text: 'not checked yet', tone: 'muted' }
      if (bundle.local === true) return { text: 'ships in this package', tone: 'muted' }
      if (bundle.git !== true) return { text: 'not a git checkout', tone: 'error' }
      if (bundle.error !== null && bundle.error !== undefined && typeof bundle.error === 'string') {
        return { text: `check failed`, tone: 'error' }
      }
      if (typeof bundle.behind !== 'number') return { text: 'status unknown', tone: 'muted' }
      if (bundle.behind > 0) {
        return { text: `${bundle.behind} commit${bundle.behind === 1 ? '' : 's'} behind`, tone: 'warn' }
      }
      if (typeof bundle.ahead === 'number' && bundle.ahead > 0) {
        return { text: `up to date (${bundle.ahead} local not pushed)`, tone: 'ok' }
      }
      return { text: 'up to date', tone: 'ok' }
    }

    /** Where the text came from: upstream URL plus the commit the checkout is sitting on. */
    function sourceOf(bundle) {
      if (bundle === null || bundle === undefined) return ''
      if (bundle.local === true) return 'authored in this package'
      const remote =
        typeof bundle.upstream === 'string' && bundle.upstream !== ''
          ? bundle.upstream
          : typeof bundle.remoteUrl === 'string' && bundle.remoteUrl !== ''
            ? bundle.remoteUrl
            : ''
      const head =
        bundle.head !== null && bundle.head !== undefined && typeof bundle.head.short === 'string'
          ? bundle.head.short
          : ''
      return [remote, head === '' ? '' : `@ ${head}`].filter((part) => part !== '').join(' ')
    }

    function needsUpdate(bundle) {
      return (
        bundle !== null &&
        bundle !== undefined &&
        bundle.local !== true &&
        typeof bundle.behind === 'number' &&
        bundle.behind > 0
      )
    }

    /**
     * The Settings → Mastery section. Every bundle on one row with its own Update button, so a
     * source refresh never needs the chat (or the model) again.
     */
    function SettingsPanel() {
      const [catalog, setCatalog] = React.useState(null)
      const [records, setRecords] = React.useState(null)
      const [checkedAt, setCheckedAt] = React.useState(null)
      const [settings, setSettings] = React.useState(null)
      const [stale, setStale] = React.useState(false)
      const [busy, setBusy] = React.useState('')
      const [note, setNote] = React.useState(null)
      const [error, setError] = React.useState('')

      const load = React.useCallback(async (signal) => {
        try {
          const meta = await request('/health', { signal })
          const updates = await request('/updates', { signal })
          // Records carry their own id, so match on it rather than on list position: the two
          // payloads are built from the same catalog but nothing guarantees the same order.
          const byId = new Map()
          const list = Array.isArray(updates.bundles) ? updates.bundles : []
          for (const record of list) {
            if (record !== null && record !== undefined && typeof record.id === 'string') byId.set(record.id, record)
          }
          const metaList = Array.isArray(meta.bundles) ? meta.bundles : []
          setCatalog(metaList)
          setRecords(byId)
          setCheckedAt(typeof updates.checkedAt === 'string' ? updates.checkedAt : null)
          setSettings(updates.settings !== undefined ? updates.settings : null)
          setStale(updates.stale === true)
          setError('')
        } catch (failure) {
          if (failure !== null && failure !== undefined && failure.name === 'AbortError') return
          setError(failure !== null && failure !== undefined && failure.message ? failure.message : String(failure))
        }
      }, [])

      React.useEffect(() => {
        const controller = new AbortController()
        void load(controller.signal)
        return () => controller.abort()
      }, [load])

      const run = React.useCallback(
        async (kind, bundleId) => {
          if (busy !== '') return
          setBusy(kind === 'pull' ? `pull:${bundleId}` : kind)
          setNote(null)
          try {
            if (kind === 'check') {
              await request('/updates/check', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })
              await load()
              setNote({ tone: 'ok', text: 'Checked every bundle against its upstream.' })
            } else {
              const body = JSON.stringify(bundleId === '' ? {} : { bundle: bundleId })
              const value = await request('/updates/pull', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body,
              })
              const results = Array.isArray(value.results) ? value.results : []
              const failed = results.filter((result) => result.ok !== true)
              await load()
              if (failed.length === 0) {
                const moved = results.filter((result) => result.before !== result.after)
                setNote({
                  tone: 'ok',
                  text:
                    moved.length === 0
                      ? 'Already up to date — nothing to pull.'
                      : `Updated ${moved.map((result) => `${result.id} ${result.before}\u2192${result.after}`).join(', ')}. New text is already live in chats that have the bundle on.`,
                })
              } else {
                setNote({
                  tone: 'error',
                  text: failed
                    .map((result) => `${result.id}: ${result.error === null || result.error === undefined ? 'failed' : result.error}`)
                    .join('; '),
                })
              }
            }
          } catch (failure) {
            setNote({
              tone: 'error',
              text: failure !== null && failure !== undefined && failure.message ? failure.message : String(failure),
            })
          } finally {
            setBusy('')
          }
        },
        [busy, load],
      )

      if (catalog === null) {
        if (error !== '') return h('p', { className: 'dsh-mst-set-note', 'data-tone': 'error' }, error)
        return h('p', { className: 'dsh-mst-set-hint' }, 'Loading skill bundles\u2026')
      }

      const rows = catalog.map((entry) => {
        const record = records !== null ? records.get(entry.id) : undefined
        const status = statusOf(record)
        const update = needsUpdate(record)
        const pulling = busy === `pull:${entry.id}`
        const skills = Array.isArray(entry.skills) ? entry.skills : []
        return h(
          'div',
          { className: 'dsh-mst-row', key: entry.id },
          h(
            'div',
            { className: 'dsh-mst-row-main' },
            h(
              'div',
              { className: 'dsh-mst-row-name' },
              h('span', null, entry.label !== undefined && entry.label !== '' ? entry.label : entry.id),
              h('span', { className: 'dsh-mst-pill', 'data-tone': status.tone }, status.text),
            ),
            h(
              'div',
              { className: 'dsh-mst-row-sub', title: `${sourceOf(record)}\n${skills.join(', ')}` },
              sourceOf(record) === ''
                ? `${skills.length} skill${skills.length === 1 ? '' : 's'}`
                : `${sourceOf(record)} \u00b7 ${skills.length} skill${skills.length === 1 ? '' : 's'}`,
            ),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'dsh-mst-btn',
              'data-tone': update ? 'accent' : undefined,
              disabled: busy !== '' || update === false,
              title: update ? 'Fast-forward this bundle from its upstream' : status.text,
              onClick: () => void run('pull', entry.id),
            },
            pulling ? 'Updating\u2026' : 'Update',
          ),
        )
      })

      const anyUpdate = catalog.some((entry) => needsUpdate(records !== null ? records.get(entry.id) : undefined))
      const checked = checkedAt === null ? 'never' : new Date(checkedAt).toLocaleString()

      return h(
        'div',
        { className: 'dsh-mst-set' },
        h(
          'div',
          { className: 'dsh-mst-set-head' },
          h(
            'div',
            null,
            h('h3', { className: 'dsh-mst-set-title' }, 'Skill bundles'),
            h(
              'p',
              { className: 'dsh-mst-set-hint' },
              `Sources refresh with one click here; the skills list beside the composer still decides which bundles this chat sees. Last checked: ${checked}${
                stale ? ' (stale \u2014 check again)' : ''
              }.`,
            ),
          ),
          h(
            'div',
            { className: 'dsh-mst-set-actions' },
            h(
              'button',
              {
                type: 'button',
                className: 'dsh-mst-btn',
                disabled: busy !== '',
                onClick: () => void run('check', ''),
              },
              busy === 'check' ? 'Checking\u2026' : 'Check for updates',
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'dsh-mst-btn',
                'data-tone': anyUpdate ? 'accent' : undefined,
                disabled: busy !== '' || anyUpdate === false,
                onClick: () => void run('pull', ''),
              },
              busy === 'pull:' ? 'Updating all\u2026' : 'Update all',
            ),
          ),
        ),
        note === null
          ? null
          : h('p', { className: 'dsh-mst-set-note', 'data-tone': note.tone }, note.text),
        error === '' ? null : h('p', { className: 'dsh-mst-set-note', 'data-tone': 'error' }, error),
        h('div', { className: 'dsh-mst-list' }, rows),
        settings === null || settings.autoCheck === undefined
          ? null
          : h(
              'p',
              { className: 'dsh-mst-set-hint' },
              `Automatic check: ${settings.autoCheck === true ? 'on' : 'off'} every ${
                settings.intervalHours === undefined ? '?' : settings.intervalHours
              }h \u00b7 automatic pull: ${settings.autoPull === true ? 'on' : 'off'}.`,
            ),
      )
    }

    function installStyles() {
      if (typeof document === 'undefined') return
      if (document.getElementById(STYLE_ID) !== null) return
      const style = document.createElement('style')
      style.id = STYLE_ID
      style.dataset.plugin = 'dsh-mastery'
      style.textContent = CSS
      document.head.appendChild(style)
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        installStyles()
        const slots = ctx.get('slots')
        const disposers = []
        disposers.push(
          slots.inject('conversation.input.right', () =>
            slots.register(
              {
                name: 'conversation.input.right',
                id: 'dsh-mastery',
                order: 10,
                label: () => 'Mastery',
              },
              Rail,
            ),
          ),
        )
        // Settings → Mastery: every bundle with its own Update button, so refreshing a source
        // never needs the model or a chat command again.
        disposers.push(
          slots.inject('settings.section', () =>
            slots.register(
              {
                name: 'settings.section',
                id: 'dsh-mastery',
                order: 24,
                label: () => 'Mastery',
              },
              SettingsPanel,
            ),
          ),
        )

        ctx.effect(
          () => () => {
            for (const dispose of disposers.splice(0)) dispose()
          },
          'dsh-mastery: slots',
        )
      },
    }
  },
})
