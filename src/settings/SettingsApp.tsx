import { useEffect, useState } from 'react'
import { BookOpen, Briefcase, MoonStars, SidebarSimple } from '@phosphor-icons/react'
import { RAIL_TX as RAIL } from '../txlogs/rail'
import { ALL_ITEMS, NAV, type PageId, type Store, STORE_DEFAULTS } from './data'
import { AccountMenu } from './AccountMenu'
import { Toast } from './Toast'
import { TOAST_MS } from './toastConfig'
import { ApiKeyPage, EnvironmentsPage, PartnersPage, PlaceholderPage, ProductsPage, ProfilePage, WorkspacePage } from './pages'

/* ──────────────────────────────────────────────────────────────
   Settings — Profile page from preprod plus the items moving out
   of Connectors › APIwiz Integration (per the mapping sheet).
   ────────────────────────────────────────────────────────────── */

const initialPage = (): PageId => {
  const h = window.location.hash.slice(1) as PageId
  return ALL_ITEMS.some((i) => i.id === h) ? h : 'workspace'
}

export function SettingsApp() {
  const [page, setPage] = useState<PageId>(initialPage)
  const [store, setStore] = useState<Store>(STORE_DEFAULTS)
  const [toast, setToast] = useState<string | null>(null)
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), TOAST_MS); return () => clearTimeout(t) }, [toast])
  useEffect(() => { window.history.replaceState(null, '', `#${page}`) }, [page])
  useEffect(() => {
    const onHash = () => { const h = window.location.hash.slice(1); if (ALL_ITEMS.some((i) => i.id === h)) setPage(h as PageId) }
    window.addEventListener('hashchange', onHash); return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const save = <K extends keyof Store>(k: K, v: Store[K], msg = 'Changes saved') => { setStore((s) => ({ ...s, [k]: v })); setToast(msg) }
  const item = ALL_ITEMS.find((i) => i.id === page)!

  const body = (() => {
    switch (page) {
      case 'profile': return <ProfilePage />
      case 'workspace': return <WorkspacePage key="ws" saved={store.workspace} cleanup={store.cleanup} onSave={(v, msg) => save('workspace', v, msg)} onSaveCleanup={(r, msg) => save('cleanup', r, msg)} />
      case 'environments': return <EnvironmentsPage envs={store.envs} onSaveEnvs={(v, msg) => save('envs', v, msg)} ips={store.ips} onSaveIps={(v, msg) => save('ips', v, msg)} />
      case 'partners': return <PartnersPage saved={store.partners} onSave={(v, msg) => save('partners', v, msg)} />
      case 'products': return <ProductsPage saved={store.products} onSave={(v, msg) => save('products', v, msg)} />
      case 'apikey': return <ApiKeyPage />
      default: return <PlaceholderPage label={item.label} />
    }
  })()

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
          <AccountMenu active />
        </span>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* left rail */}
        <nav className="flex w-10 shrink-0 flex-col justify-between border-r border-stroke-section bg-surface-default-ground">
          <div className="no-scrollbar min-h-0 overflow-y-auto">
            {RAIL.map(({ icon: RIcon, label }) => {
              const icon = <span className="grid h-[30px] w-[30px] place-items-center rounded-md text-icon-default hover:bg-surface-hover-l1-hover"><RIcon size={20} weight="duotone" /></span>
              /* Connectors lives on the same dev server, so the rail can jump straight to it */
              return label === 'Connectors'
                ? <a key={label} href="connectors.html" title={label} aria-label={label} className="flex h-9 items-center px-1 py-[3px]">{icon}</a>
                : <div key={label} title={label} className="flex h-9 items-center px-1 py-[3px]">{icon}</div>
            })}
          </div>
          <div title="Change Theme" className="flex h-9 items-center px-1 py-[3px]">
            <span className="grid h-[30px] w-[30px] place-items-center text-icon-default"><MoonStars size={20} /></span>
          </div>
        </nav>

        {/* settings nav */}
        <aside className="flex w-[248px] shrink-0 flex-col border-r border-stroke-section bg-surface-default-l1">
          <div className="flex h-12 shrink-0 items-center gap-2 border-b border-stroke-section px-3">
            <SidebarSimple size={18} className="text-icon-default" />
            <h1 className="text-interface-titles-l-heavy text-text-default-regular">Settings</h1>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto py-2">
            {NAV.map((g) => (
              <div key={g.group} className="mb-2">
                <div className="px-4 pb-1 pt-2 text-interface-labels-xxs-normal uppercase tracking-wide text-text-default-subdued">{g.group}</div>
                {g.items.map((it) => {
                  const on = it.id === page
                  const NIcon = it.icon
                  return (
                    <button key={it.id} onClick={() => { setPage(it.id) }} aria-current={on ? 'page' : undefined}
                      className={`relative flex h-9 w-full items-center gap-2.5 pl-4 pr-3 text-left text-interface-body-m-normal ${on
                        ? 'bg-surface-color-blue-default-subtle text-text-default-regular'
                        : 'text-text-default-subtle hover:bg-surface-hover-l1-hover'}`}>
                      {on && <span className="absolute inset-y-0 left-0 w-[3px] bg-surface-default-action" />}
                      <NIcon size={18} weight={on ? 'bold' : 'regular'} className={on ? 'text-text-color-blue' : 'text-icon-default'} />
                      <span className="flex-1 truncate">{it.label}</span>
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
        </aside>

        {/* page */}
        <div className="flex min-w-0 flex-1">
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex h-12 shrink-0 items-center justify-between gap-4 border-b border-stroke-section bg-surface-default-l1 px-4">
              <div className="min-w-0">
                <h2 className="truncate text-interface-titles-l-normal text-text-default-regular">{item.label}</h2>
                {item.desc && <p className="truncate text-interface-body-s-light text-text-default-subdued">{item.desc}</p>}
              </div>
              {/* pages portal their Discard / Save changes here */}
              <div id="page-actions" className="flex shrink-0 items-center" />
            </div>
            {/* pages with tabs portal their tab strip here */}
            <div id="page-tabs" className="shrink-0" />
            <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-surface-default-ground">
              <div className="mx-auto max-w-[840px] px-6 pt-6">
                {body}
                <div className="h-10" />
              </div>
            </main>
          </div>
        </div>
      </div>

      {toast && <Toast tone="positive" message={toast} onDismiss={() => setToast(null)} />}
    </div>
  )
}
