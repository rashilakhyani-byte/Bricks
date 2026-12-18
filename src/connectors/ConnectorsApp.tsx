import { type ReactNode, useEffect, useRef, useState } from 'react'
import { BookOpen, Briefcase, CheckCircle, MagnifyingGlass, MoonStars, PlugsConnected, Sparkle, X } from '@phosphor-icons/react'
import { RAIL_TX as RAIL } from '../txlogs/rail'
import { CATEGORIES, CONNECTORS, type CategoryId, type Connector, LLM_PROVIDERS, type LlmProviderId, TONE } from './data'
import { BRAND_LOGOS } from './brandLogos'
import { type LlmConn, LlmPanel } from './LlmPanel'
import { IdentityPanel, Logo } from './IdentityPanel'
import { SSO_DEFAULTS, type SsoConnection, type SsoSettings, providerName } from './identity'
import { btnClass } from '../settings/button'
import { AccountMenu } from '../settings/AccountMenu'
import { Toast } from '../settings/Toast'
import { TOAST_MS, type ToastTone } from '../settings/toastConfig'

/* ──────────────────────────────────────────────────────────────
   Connectors — local copy of preprod-observability /connectors,
   regrouped per the mapping sheet. The old APIwiz Integration
   cards now live in Settings; OpenAI is under the LLM tab.
   ────────────────────────────────────────────────────────────── */

const ACTIVE_RAIL = 'Connectors'

export function ConnectorsApp() {
  /* connectors.html#llm opens a tab directly (Settings links here) */
  const [cat, setCat] = useState<CategoryId>(() => {
    const h = window.location.hash.slice(1)
    return (CATEGORIES.some((c) => c.id === h) ? h : 'source') as CategoryId
  })
  const [query, setQuery] = useState('')
  const [panel, setPanel] = useState<LlmProviderId | 'sso' | null>(null)
  const panelOpen = panel !== null
  const [llm, setLlm] = useState<Partial<Record<LlmProviderId, LlmConn>>>({})
  const [sso, setSso] = useState<SsoConnection>(null)
  const [ssoSettings, setSsoSettings] = useState<SsoSettings>(SSO_DEFAULTS)
  const [toast, setToast] = useState<string | null>(null)
  const [toastTone, setToastTone] = useState<ToastTone>('positive')
  const notify = (msg: string, tone: ToastTone = 'positive') => { setToastTone(tone); setToast(msg) }

  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), TOAST_MS); return () => clearTimeout(t) }, [toast])

  /* every category is one long page; the nav highlights the section in view (scroll-spy) */
  const q = query.trim().toLowerCase()
  const match = (c: Connector) => !q || c.name.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q)
  const sections = CATEGORIES.map((c) => ({ ...c, cards: CONNECTORS[c.id].filter(match) })).filter((c) => c.cards.length)
  const scroller = useRef<HTMLElement>(null)
  const jumping = useRef(false)

  const spy = () => {
    const box = scroller.current
    if (!box || jumping.current) return
    const els = [...box.querySelectorAll<HTMLElement>('[data-cat]')]
    if (!els.length) return
    const top = box.getBoundingClientRect().top + 24
    // at the very bottom the last section can't reach the top, so pick it outright
    let id = box.scrollTop + box.clientHeight >= box.scrollHeight - 2 ? els[els.length - 1].dataset.cat! : els[0].dataset.cat!
    if (box.scrollTop + box.clientHeight < box.scrollHeight - 2) for (const el of els) if (el.getBoundingClientRect().top <= top) id = el.dataset.cat!
    if (id !== cat) { setCat(id as CategoryId); window.history.replaceState(null, '', `#${id}`) }
  }
  const jump = (id: CategoryId, smooth = true) => {
    const el = scroller.current?.querySelector<HTMLElement>(`[data-cat="${id}"]`)
    if (!el || !scroller.current) return
    setCat(id); window.history.replaceState(null, '', `#${id}`)
    jumping.current = true
    scroller.current.scrollTo({ top: el.offsetTop - 20, behavior: smooth ? 'smooth' : 'auto' })
    window.setTimeout(() => { jumping.current = false }, smooth ? 600 : 50)
  }
  /* open on the category named in the link */
  useEffect(() => { jump(cat, false) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  /* searching can hide sections; re-check which one is in view */
  useEffect(() => { spy() }, [query]) // eslint-disable-line react-hooks/exhaustive-deps

  const isLlm = (id: string): id is LlmProviderId => id in LLM_PROVIDERS
  const open = (c: Connector) => { if (isLlm(c.id) || c.id === 'sso') setPanel(c.id as LlmProviderId | 'sso') }

  return (
    <div className="flex h-screen w-full flex-col bg-surface-default-ground font-sans text-text-default-regular">
      {/* workspace bar */}
      <header className="flex h-8 shrink-0 items-center justify-between border-b border-stroke-section bg-surface-default-ground pl-3 pr-1.5">
        <span className="flex items-center">
          <Briefcase size={16} className="text-icon-default" />
          <span className="ml-1.5 p-2 text-interface-body-m-normal text-text-default-regular">preprod-observability</span>
        </span>
        <span className="flex items-center gap-2.5">
          <span className="grid h-6 w-6 place-items-center rounded-[3px] hover:bg-surface-hover-l1-hover"><BookOpen size={16} className="text-icon-subtle" /></span>
          <AccountMenu />
        </span>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* left rail */}
        <nav className="flex w-10 shrink-0 flex-col justify-between border-r border-stroke-section bg-surface-default-ground">
          <div className="no-scrollbar min-h-0 overflow-y-auto">
            {RAIL.map(({ icon: Icon, label }) => (
              <div key={label} title={label} className="flex h-9 items-center px-1 py-[3px]">
                <span className={`grid h-[30px] w-[30px] place-items-center rounded-md ${label === ACTIVE_RAIL ? 'bg-surface-default-action text-text-default-static' : 'text-icon-default hover:bg-surface-hover-l1-hover'}`}>
                  <Icon size={20} weight="duotone" />
                </span>
              </div>
            ))}
          </div>
          <div title="Change Theme" className="flex h-9 items-center px-1 py-[3px]">
            <span className="grid h-[30px] w-[30px] place-items-center text-icon-default"><MoonStars size={20} /></span>
          </div>
        </nav>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* page header */}
          <div className="flex shrink-0 items-center justify-between gap-6 border-b border-stroke-section bg-surface-default-ground px-4 py-2.5">
            <div className="min-w-0">
              <h1 className="text-interface-titles-l-heavy text-text-default-regular">Connectors</h1>
              <p className="mt-0.5 text-interface-body-s-light text-text-default-subdued">Connect the tools you already use.</p>
            </div>
            <label className="flex h-8 w-[480px] max-w-[45%] shrink items-center gap-2 rounded-[4px] bg-surface-default-underground px-2.5 focus-within:outline focus-within:outline-1 focus-within:outline-stroke-active">
              <MagnifyingGlass size={16} className="shrink-0 text-icon-subtle" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search Connectors"
                className="min-w-0 flex-1 bg-transparent text-interface-body-m-normal text-text-default-regular outline-none placeholder:text-text-default-disabled" />
              {query && <button onClick={() => setQuery('')} aria-label="Clear search" className="grid h-5 w-5 place-items-center rounded-[3px] text-icon-subtle hover:bg-surface-hover-l1-hover"><X size={14} /></button>}
            </label>
          </div>

          <div className="flex min-h-0 flex-1">
            <CategoryNav value={cat} query={query} onChange={(v) => jump(v)} />

            {/* content */}
            <main ref={scroller} onScroll={spy} className="relative min-w-0 flex-1 overflow-y-auto bg-surface-default-ground">
              <div className="space-y-10 px-6 pb-10 pt-5">
                {sections.map((sec) => (
                  <section key={sec.id} data-cat={sec.id} aria-labelledby={`h-${sec.id}`}>
                    <h2 id={`h-${sec.id}`} className="text-interface-titles-xl-heavy text-text-default-regular">{sec.label}</h2>
                    <p className="mt-1 text-interface-body-m-normal font-normal text-text-default-subtle">{sec.desc}</p>
                    <div className={`mt-4 grid gap-4 ${panelOpen ? 'grid-cols-[repeat(auto-fill,minmax(240px,1fr))]' : 'grid-cols-[repeat(auto-fill,minmax(260px,1fr))]'}`}>
                      {sec.cards.map((c) => (
                        <ConnectorCard key={c.id} c={c} active={panel === c.id} connected={(isLlm(c.id) && !!llm[c.id]) || (c.id === 'sso' && !!sso)}
                          subtitle={c.id === 'sso' && sso ? <span className="flex items-center gap-1.5"><Logo id={sso.provider} size={14} />{providerName(sso.provider)}</span> : undefined} onAction={() => open(c)} />
                      ))}
                    </div>
                  </section>
                ))}
                {!sections.length && <div className="mt-10 text-center text-interface-body-m-normal text-text-default-subdued">No connectors match “{query}”.</div>}
              </div>
            </main>

            {panel === 'sso' && (
              <IdentityPanel conn={sso} settings={ssoSettings} onClose={() => setPanel(null)}
                onSaveConn={(c, msg) => { setSso(c); notify(msg) }} onSaveSettings={(v, msg) => { setSsoSettings(v); notify(msg) }}
                onBlocked={(msg) => notify(msg, 'negative')} />
            )}
            {panel && panel !== 'sso' && (
              <LlmPanel key={panel} provider={panel} saved={llm[panel] ?? null} onClose={() => setPanel(null)}
                onSave={(c, msg) => { setLlm((x) => ({ ...x, [panel]: c })); notify(msg) }} />
            )}
          </div>
        </div>
      </div>

      {toast && <Toast tone={toastTone} message={toast} onDismiss={() => setToast(null)} />}
    </div>
  )
}

/* category side navigation — same pattern as the Settings sidebar: 36px rows, active row in blue-subtle
   with a 3px action bar on the left; the count shows how many connectors (or search matches) each holds */
function CategoryNav({ value, query, onChange }: { value: CategoryId; query: string; onChange: (v: CategoryId) => void }) {
  const q = query.trim().toLowerCase()
  const count = (id: CategoryId) => CONNECTORS[id].filter((c) => !q || c.name.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q)).length
  return (
    <nav aria-label="Connector categories" className="no-scrollbar w-[272px] shrink-0 overflow-y-auto border-r border-stroke-section bg-surface-default-ground py-2">
      {CATEGORIES.map((c) => {
        const on = c.id === value
        const n = count(c.id)
        return (
          <button key={c.id} onClick={() => onChange(c.id)} aria-current={on ? 'page' : undefined} title={c.label}
            className={`relative flex min-h-9 w-full items-center gap-2 py-2 pl-4 pr-3 text-left text-interface-body-m-normal ${on
              ? 'bg-surface-color-blue-default-subtle text-text-default-regular'
              : 'text-text-default-subtle hover:bg-surface-hover-l1-hover'}`}>
            {on && <span className="absolute inset-y-0 left-0 w-[3px] bg-surface-default-action" />}
            <span className="min-w-0 flex-1 truncate whitespace-nowrap leading-5">{c.label}</span>
            <span className={`shrink-0 text-interface-body-s-normal ${on ? 'text-text-color-blue' : 'text-text-default-subdued'} ${q && !n ? 'opacity-50' : ''}`}>{n}</span>
          </button>
        )
      })}
    </nav>
  )
}

function ConnectorCard({ c, active, connected, subtitle, onAction }: { c: Connector; active: boolean; connected?: boolean; subtitle?: ReactNode; onAction: () => void }) {
  const Icon = c.icon
  const label = connected ? 'Configure' : c.cta
  const plug = label !== 'View Details'
  return (
    <div className={`flex flex-col rounded-[4px] border bg-surface-default-l1 ${active ? 'border-stroke-active outline outline-1 outline-stroke-active' : 'border-stroke-section'}`}>
      <div className="flex-1 px-4 pb-5 pt-4">
        <div className="flex items-start">
          <span className="grid h-10 w-10 place-items-center rounded-[4px] border border-stroke-subsection bg-surface-default-l1">
            {BRAND_LOGOS[c.id]
              ? <svg role="img" aria-label={`${c.name} logo`} width={24} height={24} viewBox={`0 0 ${BRAND_LOGOS[c.id].w} ${BRAND_LOGOS[c.id].h}`} dangerouslySetInnerHTML={{ __html: BRAND_LOGOS[c.id].body }} />
              : <Icon size={22} weight="duotone" className={TONE[c.tone]} />}
          </span>
          {connected && <span className="ml-auto inline-flex h-5 items-center gap-1 rounded-[3px] bg-surface-color-green-default-subtle px-1.5 text-interface-labels-xxs-normal text-text-color-success"><CheckCircle size={12} weight="fill" />Connected</span>}
        </div>
        {c.soon && <p className="mt-3 flex items-center gap-1 text-interface-body-s-normal text-text-color-amber"><Sparkle size={12} weight="fill" />Coming Soon</p>}
        <h3 className={`${c.soon ? 'mt-1' : 'mt-3'} text-interface-titles-l-normal text-text-default-regular`}>{c.name}</h3>
        <p className="mt-1 text-interface-body-s-light text-text-default-subdued">{c.desc}</p>
        {subtitle && <div className="mt-2 text-interface-body-s-normal text-text-default-regular">{subtitle}</div>}
        {c.uses && (
          <div className="mt-3">
            <p className="text-interface-labels-xxs-normal uppercase tracking-wide text-text-default-subdued">Used for</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {c.uses.map((u) => <span key={u} className="inline-flex h-5 items-center rounded-[3px] border border-stroke-subsection bg-surface-default-l2 px-1.5 text-interface-labels-xxs-normal text-text-default-subtle">{u}</span>)}
            </div>
          </div>
        )}
      </div>
      {!c.soon && <div className="border-t border-stroke-subsection px-4 py-3">
        <button onClick={onAction}
          className={btnClass('secondary')}>
          {plug && <PlugsConnected size={16} className="text-icon-default" />}
          {label}
        </button>
      </div>}
    </div>
  )
}
