import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import {
  Broom, CalendarBlank, CaretDown, CaretRight, Check, CheckCircle, CircleNotch, FloppyDisk, DotsSixVertical, Info, MagnifyingGlass, Package, PencilSimple, Plus,
  PlugsConnected, Trash, Warning, X,
} from '@phosphor-icons/react'
import { MODULES, moduleLabel } from '../connectors/data'
import { Popover } from '../connectors/Popover'
import type { CleanupRule } from '../connectors/DataCleanupPanel'
import {
  type BlockedApi, CLIENT_ID, CLIENT_SECRET, CURRENT_USER, type Domain, type Env, type InternalIp, type PartnerGroup, type Product, type WorkspaceConfig,
} from './data'
import { Button, Card, CopyButton, NumberInput, PageTabs, PeriodSelect, PlainFields, Row, SaveBar, SecretInput, Slot, SubRows, Tag, TextInput, Toggle, useDraft } from './ui'

/* ── Profile (unchanged from preprod) ─────────────────────────── */
export function ProfilePage() {
  const rows = [['Login Id', 'rashilakhyani'], ['Email Id', 'rashi@example.com'], ['First Name', 'Rashi'], ['Last Name', 'Lakhyani']]
  return (
    <div className="mx-auto max-w-[800px] space-y-5">
      <div className="flex flex-col items-center gap-3">
        <span className="grid h-24 w-24 place-items-center rounded-full bg-mds-gray-500 text-interface-titles-xxl-normal text-text-default-static">R</span>
        <Button>Upload Photo</Button>
        <p className="text-center text-interface-body-s-light text-text-default-subdued">Ideal size : 80kb<br />Dimension : 80 x 80</p>
      </div>
      <Card title="General Information">
        {rows.map(([k, v]) => <Row key={k} label={k} required><span className="text-interface-body-m-normal text-text-default-regular">{v}</span></Row>)}
      </Card>
      <Card title="Change Password">
        {['Current Password', 'New Password', 'Confirm Password'].map((k) => (
          <Row key={k} label={k} required flush><SecretInput ariaLabel={k} value="" placeholder={`Enter ${k.split(' ')[0].toLowerCase()} password`} readOnly /></Row>
        ))}
      </Card>
    </div>
  )
}

function IconBtn({ label, children, onClick }: { label: string; children: ReactNode; onClick?: () => void }) {
  return <button aria-label={label} title={label} onClick={onClick} className="grid h-7 w-7 place-items-center rounded-[3px] text-icon-default hover:bg-surface-hover-l1-hover">{children}</button>
}

/* module cell in Data cleanup: shows the module like a Select; the list matches the current product —
   search on top, each module with its icon, name and a two-line description */
function ModuleSelect({ value, options, onChange }: { value: string; options: typeof MODULES; onChange: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const anchor = useRef<HTMLButtonElement>(null)
  const current = MODULES.find((m) => m.id === value)
  const list = options.filter((m) => moduleLabel(m).toLowerCase().includes(q.trim().toLowerCase()))
  const close = () => { setOpen(false); setQ('') }
  return (
    <>
      <button ref={anchor} type="button" onClick={() => (open ? close() : setOpen(true))} aria-haspopup="listbox" aria-expanded={open} aria-label="Module"
        className={`-ml-3 inline-flex h-8 max-w-[calc(100%+12px)] items-center gap-2 rounded-[4px] pl-3 pr-2.5 text-left hover:bg-surface-default-underground ${open ? 'outline outline-1 -outline-offset-1 outline-stroke-active' : ''}`}>
        <span className={`min-w-0 truncate text-interface-body-m-normal ${current ? 'text-text-default-regular' : 'text-text-default-disabled'}`}>{current ? moduleLabel(current) : 'Select a module'}</span>
        <CaretDown size={14} className={`shrink-0 text-icon-subtle transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <Popover anchor={anchor} width={340} onClose={close}>
          <div className="border-b border-stroke-subsection p-2">
            <label className="flex h-8 items-center gap-2 rounded-[4px] bg-surface-default-underground px-2.5">
              <MagnifyingGlass size={14} className="text-icon-subtle" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search modules" aria-label="Search modules"
                className="min-w-0 flex-1 bg-transparent text-interface-body-m-normal text-text-default-regular outline-none placeholder:text-text-default-disabled" />
            </label>
          </div>
          <ul role="listbox" aria-label="Modules" className="max-h-[400px] divide-y divide-stroke-subsection overflow-y-auto">
            {list.map((m) => {
              const Ico = m.icon
              return (
                <li key={m.id}>
                  <button type="button" role="option" aria-selected={m.id === value} onClick={() => { onChange(m.id); close(); anchor.current?.focus() }}
                    className={`flex w-full items-start gap-2.5 px-3 py-2 text-left hover:bg-surface-hover-l1-hover ${m.id === value ? 'bg-surface-hover-l1-hover' : ''}`}>
                    <Ico size={18} className="mt-px shrink-0 text-icon-default" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-interface-body-m-heavy text-text-default-regular">{moduleLabel(m)}</span>
                      <span className="block text-interface-body-s-light text-text-default-subdued">{m.desc}</span>
                    </span>
                  </button>
                </li>
              )
            })}
            {!list.length && <li className="px-3 py-4 text-center text-interface-body-s-normal text-text-default-subdued">No modules match “{q}”.</li>}
          </ul>
        </Popover>
      )}
    </>
  )
}

/* last cell of an editable table row, right-aligned so Remove always sits in the same spot:
   new row → Save; edited row → Save + Remove; saved row → Remove */
function RowAction({ unsaved, isNew, invalid, noun, onSave, onRemove, onInvalid }: { unsaved: boolean; isNew: boolean; invalid: boolean; noun: string; onSave: () => void; onRemove: () => void; onInvalid?: () => void }) {
  const cls = 'grid h-7 w-7 place-items-center rounded-[3px] hover:bg-surface-hover-l1-hover focus-visible:outline focus-visible:outline-1 focus-visible:outline-stroke-active'
  return (
    <div className="flex h-8 items-center justify-end gap-0.5 pr-2">
      {unsaved && (
        <button key="save" type="button" aria-label={`Save ${noun}`} title={invalid && !onInvalid ? `Complete the row to save it` : `Save ${noun}`} onClick={invalid ? onInvalid : onSave} disabled={invalid && !onInvalid}
          className={`${cls} text-text-color-blue disabled:cursor-not-allowed disabled:bg-transparent disabled:text-text-default-disabled`}><FloppyDisk size={16} /></button>
      )}
      {/* always there: on a new row it drops the row; the second click of a double-click on Save must not delete it */}
      {(
        <button key="remove" type="button" aria-label={`Remove ${noun}`} title={isNew ? `Discard this ${noun}` : `Remove ${noun}`} onClick={(e) => { if (e.detail <= 1) onRemove() }}
          className={`${cls} text-text-color-red`}><Trash size={15} /></button>
      )}
    </div>
  )
}
/* description of a rule that isn't saved yet: wraps onto as many lines as it needs, so it's all visible while it's written */
function DescArea({ value, onChange, error, autoFocus, onBlur }: { value: string; onChange: (v: string) => void; error: string | null; autoFocus?: boolean; onBlur?: () => void }) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const fit = () => { const t = ref.current; if (t) { t.style.height = 'auto'; t.style.height = `${t.scrollHeight}px` } }
  useEffect(fit, [value])
  /* refit when the column width settles or changes */
  useEffect(() => { const t = ref.current; if (!t) return; let w = 0; const ro = new ResizeObserver(([e]) => { if (e.contentRect.width !== w) { w = e.contentRect.width; fit() } }); ro.observe(t); return () => ro.disconnect() }, [])
  return (
    <div>
      <textarea ref={ref} rows={1} aria-label="Rule description" autoFocus={autoFocus} onBlur={onBlur} value={value} onChange={(e) => onChange(e.target.value)} placeholder="Description"
        className={`-ml-3 block w-[calc(100%+12px)] resize-none overflow-hidden rounded-[4px] bg-transparent px-3 py-1.5 text-interface-body-s-normal text-text-default-subdued outline-none placeholder:text-text-default-disabled hover:bg-surface-default-underground focus:bg-surface-default-underground focus:outline focus:outline-1 focus:-outline-offset-1 focus:outline-stroke-active ${error ? 'outline outline-1 -outline-offset-1 outline-stroke-red-regular' : ''}`} />
      {error && <p className="mt-1 pb-1.5 text-interface-body-s-light text-text-color-red">{error}</p>}
    </div>
  )
}
/* description that sits collapsed to one line; a More link beside it opens the rest when it doesn't fit.
   With onEdit, clicking the text starts editing it */
function CollapsibleText({ text, onEdit }: { text: string; onEdit?: () => void }) {
  const [open, setOpen] = useState(false)
  const [cut, setCut] = useState(false)
  const ref = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const check = () => setCut(el.scrollHeight > el.clientHeight + 1)
    check(); const ro = new ResizeObserver(check); ro.observe(el); return () => ro.disconnect()
  }, [text, open])
  const body = 'text-interface-body-s-normal text-text-default-subdued'
  return (
    <div className="flex items-start gap-1 pb-1.5">
      {onEdit ? (
        <button type="button" onClick={onEdit} title="Click to edit"
          className={`-ml-1.5 min-w-0 flex-1 cursor-text rounded-[4px] px-1.5 py-0.5 text-left hover:bg-surface-default-underground ${body}`}>
          <p ref={ref} className={open ? '' : 'line-clamp-1'}>{text}</p>
        </button>
      ) : (
        <p ref={ref} className={`min-w-0 flex-1 py-0.5 ${body} ${open ? '' : 'line-clamp-1'}`}>{text}</p>
      )}
      {(cut || open) && (
        /* a text link, not a caret, so it can't be mistaken for the dropdowns in the same table */
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? 'Show less' : 'Show full description'}
          className="shrink-0 rounded-[3px] px-1 py-0.5 text-interface-body-s-normal text-text-color-blue hover:underline focus-visible:outline focus-visible:outline-1 focus-visible:outline-stroke-active">
          {open ? 'Less' : 'More'}
        </button>
      )}
    </div>
  )
}
/* a saved rule's description: collapsed until clicked, then an editable field until you click away */
function RuleDesc({ value, onChange, error, fresh }: { value: string; onChange: (v: string) => void; error: string | null; fresh: boolean }) {
  const [editing, setEditing] = useState(false)
  if (fresh || editing || error) return <DescArea value={value} onChange={onChange} error={error} autoFocus={editing} onBlur={() => setEditing(false)} />
  return <CollapsibleText text={value} onEdit={() => setEditing(true)} />
}
/* Esc in an unsaved row drops its edits (or the row, if it's new), unless a dropdown is open */
const onEsc = (fn: () => void) => (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('[role=listbox]')) fn() }

/* plug icon that checks the connection; dark tooltip on the left like the rest of the product */
function TestConnection({ onTest, state }: { onTest: () => void; state: 'idle' | 'running' | 'ok' | 'fail' }) {
  return (
    <span className="flex items-center gap-2">
      {state === 'running' && <span className="flex items-center gap-1.5 text-interface-body-s-normal text-text-default-subdued"><CircleNotch size={14} className="animate-spin" />Testing…</span>}
      {state === 'ok' && <span className="flex items-center gap-1.5 text-interface-body-s-normal text-text-color-success"><CheckCircle size={14} weight="fill" />Connected</span>}
      {state === 'fail' && <span className="flex items-center gap-1.5 text-interface-body-s-normal text-text-color-red"><Warning size={14} weight="fill" />Couldn't connect. Check the fields.</span>}
      <span className="group relative inline-flex">
        <button type="button" aria-label="Test connection" onClick={onTest} disabled={state === 'running'}
          className="grid h-7 w-7 place-items-center rounded-[3px] text-icon-default hover:bg-surface-hover-l1-hover disabled:opacity-60 focus-visible:outline focus-visible:outline-1 focus-visible:outline-stroke-active">
          <PlugsConnected size={16} />
        </button>
        <span role="tooltip" className="pointer-events-none invisible absolute right-full top-1/2 z-30 mr-2 w-max -translate-y-1/2 rounded-[2px] bg-surface-tooltip px-3 py-2 text-interface-body-m-normal text-text-default-static opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
          Test connection
          <span aria-hidden className="absolute left-full top-1/2 h-0 w-0 -translate-y-1/2 border-y-[5px] border-l-[4px] border-y-transparent border-l-surface-tooltip" />
        </span>
      </span>
    </span>
  )
}

export function PlaceholderPage({ label }: { label: string }) {
  return (
    <div className="grid place-items-center rounded-[4px] border border-dashed border-stroke-section px-6 py-20 text-center">
      <p className="text-interface-titles-l-normal text-text-default-regular">{label}</p>
      <p className="mt-1 text-interface-body-m-normal text-text-default-subdued">Existing page — unchanged in this prototype.</p>
    </div>
  )
}


/* ── Workspace Config ─────────────────────────────────────────── */
const ANY_METHOD = 'ANY'
const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD']
const PERIOD_DAYS = [7, 14, 30, 60, 90]

const BLOCK_COLS = 'grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,0.85fr)_52px_minmax(0,1.05fr)_68px]'
/* several HTTP methods per rule, shown as 3px-radius tags; list drops below like Select */
function MethodPicker({ value, onChange, showError = true }: { value: string[]; onChange: (v: string[]) => void; showError?: boolean }) {
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLButtonElement>(null)
  /* "Any method" is its own choice: picking it clears the others, picking a method clears it */
  const any = value.includes(ANY_METHOD)
  const toggle = (m: string) => onChange(value.includes(m) ? value.filter((x) => x !== m) : HTTP_METHODS.filter((x) => x === m || value.includes(x)))
  const opts = [ANY_METHOD, ...HTTP_METHODS]
  const pick = (m: string) => m === ANY_METHOD ? onChange(any ? [] : [ANY_METHOD]) : any ? onChange([m]) : toggle(m)
  return (
    <div>
      <button ref={anchor} type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open} aria-label="Method"
        className={`-ml-3 flex min-h-8 w-[calc(100%+12px)] flex-wrap items-center gap-1 rounded-[4px] py-1 pl-3 pr-2 text-left hover:bg-surface-default-underground ${open ? 'outline outline-1 -outline-offset-1 outline-stroke-active' : showError && !value.length ? 'outline outline-1 -outline-offset-1 outline-stroke-red-regular' : ''}`}>
        {value.length ? value.map((m) => <Tag key={m}>{m === ANY_METHOD ? 'Any method' : m}</Tag>) : <span className="flex-1 text-interface-body-m-normal text-text-default-disabled">Select</span>}
        <CaretDown size={14} className="ml-auto shrink-0 text-icon-subtle" />
      </button>
      {showError && !value.length && <p className="mt-1 pb-1.5 pl-0 text-interface-body-s-light text-text-color-red">Pick at least one.</p>}
      {open && (
        <Popover anchor={anchor} width="anchor" minWidth={180} onClose={() => setOpen(false)}>
          <ul role="listbox" aria-multiselectable aria-label="Methods" className="p-1">
            {opts.map((m) => {
              const on = value.includes(m)
              return (
                <li key={m} className={m === ANY_METHOD ? 'mb-1 border-b border-stroke-subsection pb-1' : ''}>
                  <button type="button" role="option" aria-selected={on} onClick={() => pick(m)}
                    className="flex h-8 w-full items-center gap-2 rounded-[3px] px-2 text-left text-interface-body-m-normal text-text-default-regular hover:bg-surface-hover-l1-hover">
                    <span className={`grid h-4 w-4 place-items-center rounded-[3px] border ${on ? 'border-transparent bg-surface-default-action text-text-default-static' : 'border-stroke-field-border-default'}`}>{on && <Check size={11} weight="bold" />}</span>
                    {m === ANY_METHOD ? <span>Any method</span> : <span className="font-mono text-interface-body-s-normal">{m}</span>}
                  </button>
                </li>
              )
            })}
          </ul>
        </Popover>
      )}
    </div>
  )
}
const CLEAN_COLS = 'grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_68px]'
const fmtStamp = (iso: string) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
/* username on top, timestamp below; a dash until the rule has one */
function Stamp({ user, at }: { user?: string; at?: string }) {
  if (!user || !at) return <span className="flex h-8 items-center px-4 text-interface-body-s-light text-text-default-disabled">—</span>
  return (
    /* username sits on the field line; the date drops to the subtext line, level with the descriptions in the same row */
    <div className="min-w-0 px-4">
      <p className="flex h-8 items-center truncate text-interface-body-s-normal text-text-default-regular" title={user}>{user}</p>
      <p className="mt-0.5 truncate text-interface-body-s-light text-text-default-subdued">{fmtStamp(at)}</p>
    </div>
  )
}

type WsTab = 'general' | 'security' | 'auth' | 'data' | 'integrations'
const WS_TABS: { id: WsTab; label: string }[] = [
  { id: 'general', label: 'General' }, { id: 'security', label: 'Security' }, { id: 'auth', label: 'Auth configuration' },
  { id: 'data', label: 'Data & capture' }, { id: 'integrations', label: 'Integrations' },
]
const WS_TAB_FIELDS: Record<WsTab, (keyof WorkspaceConfig)[]> = {
  general: ['analyticsHeader', 'plusAddressing'],
  security: ['twoFactor', 'otpTimeLimit', 'otpLength', 'otpRetryCount', 'sessionTimeout'],
  auth: ['passwordExpiry', 'passwordExpiryAlert', 'passwordMaxRetries', 'multipleSessions'],
  data: ['blocked'],
  integrations: ['docuwizSync', 'docuwizUrl', 'docuwizWorkspace', 'docuwizToken'],
}

export function WorkspacePage({ saved, cleanup, onSave, onSaveCleanup }: {
  saved: WorkspaceConfig; cleanup: CleanupRule[]; onSave: (v: WorkspaceConfig, msg?: string) => void; onSaveCleanup: (r: CleanupRule[], msg?: string) => void
}) {
  const { draft, set, changed, setDraft } = useDraft(saved)
  /* both Data & capture tables save row by row. A cleanup row keeps its last saved version in `base` (null while it's new) */
  type CleanRow = { key: string; rule: CleanupRule; base: CleanupRule | null }
  const [cleanRows, setCleanRows] = useState<CleanRow[]>(() => cleanup.map((c) => ({ key: c.moduleId, rule: c, base: c })))
  const cleanUnsaved = (r: CleanRow) => !r.base || r.base.moduleId !== r.rule.moduleId || JSON.stringify(r.base.range) !== JSON.stringify(r.rule.range)
  const now = () => new Date().toISOString()
  const putCleanRows = (rows: CleanRow[], msg: string) => { setCleanRows(rows); onSaveCleanup(rows.flatMap((r) => r.base ?? []), msg) }
  const setRule = (key: string, patch: Partial<CleanupRule>) => setCleanRows((rs) => rs.map((r) => (r.key === key ? { ...r, rule: { ...r.rule, ...patch } } : r)))
  /* saving stamps who created the rule, or who changed it, and when */
  const saveRule = (row: CleanRow) => {
    const rule = { ...row.rule, ...(row.base ? { modifiedBy: CURRENT_USER, modifiedAt: now() } : { createdBy: CURRENT_USER, createdAt: now() }) }
    putCleanRows(cleanRows.map((r) => (r.key === row.key ? { ...r, rule, base: rule } : r)), 'Module saved')
  }
  const revertRule = (row: CleanRow) => setCleanRows((rs) => rs.flatMap((r) => (r.key !== row.key ? r : r.base ? { key: `m${Date.now()}`, rule: r.base, base: r.base } : [])))
  const moduleTaken = (id: string) => cleanRows.some((r) => r.rule.moduleId === id || r.base?.moduleId === id)
  const freeModules = MODULES.filter((m) => !moduleTaken(m.id))
  const headerErr = !draft.analyticsHeader.trim() ? 'Enter a header name.' : !/^[A-Za-z0-9-]+$/.test(draft.analyticsHeader) ? 'Use letters, numbers and hyphens only.' : null
  const pathErr = (p: string) => { if (!p.trim()) return 'Enter a path pattern.'; try { new RegExp(p); return null } catch { return 'Not a valid regular expression.' } }
  const ruleErr = (b: BlockedApi) => !b.name.trim() || !b.description.trim() || !!pathErr(b.pattern) || !b.methods.length
  const docuwizErr = draft.docuwizSync && !/^https?:\/\/.+/.test(draft.docuwizUrl) ? 'Enter a full URL, starting with https://' : null
  const dwWorkspaceErr = draft.docuwizSync && !draft.docuwizWorkspace.trim() ? 'Enter the workspace name.' : null
  const dwTokenErr = draft.docuwizSync && !draft.docuwizToken.trim() ? 'Enter a token.' : null
  const alertErr = draft.passwordExpiryAlert >= draft.passwordExpiry ? 'Alert must come before the password expires.' : null
  const setBlocked = (id: string, patch: Partial<BlockedApi>) => set('blocked', draft.blocked.map((b) => (b.id === id ? { ...b, ...patch } : b)))
  /* a new rule starts clean: its errors show only after Save is clicked; a saved rule shows them as soon as a field is emptied */
  const [triedRules, setTriedRules] = useState<string[]>([])
  const savedRule = (id: string) => saved.blocked.find((x) => x.id === id)
  const showErr = (b: BlockedApi) => !!savedRule(b.id) || triedRules.includes(b.id)
  const blockUnsaved = (b: BlockedApi) => JSON.stringify(savedRule(b.id)) !== JSON.stringify(b)
  /* save one rule; unsaved edits in other rows stay as they are */
  const saveBlocked = (b: BlockedApi) => {
    const rule = savedRule(b.id) ? b : { ...b, createdBy: CURRENT_USER, createdAt: now() }
    setBlocked(b.id, rule)
    onSave({ ...saved, blocked: draft.blocked.flatMap((x) => (x.id === b.id ? rule : savedRule(x.id) ?? [])) }, 'Rule saved')
  }
  const removeBlocked = (b: BlockedApi) => {
    set('blocked', draft.blocked.filter((x) => x.id !== b.id))
    onSave({ ...saved, blocked: saved.blocked.filter((x) => x.id !== b.id) }, 'Rule removed')
  }
  const revertBlocked = (b: BlockedApi) => set('blocked', draft.blocked.flatMap((x) => (x.id === b.id ? savedRule(b.id) ?? [] : x)))

  /* Docuwiz test: passes when the fields are filled in correctly; any edit clears the last result */
  const [dwTest, setDwTest] = useState<'idle' | 'running' | 'ok' | 'fail'>('idle')
  useEffect(() => { setDwTest('idle') }, [draft.docuwizSync, draft.docuwizUrl, draft.docuwizWorkspace, draft.docuwizToken])
  const testDocuwiz = () => { setDwTest('running'); setTimeout(() => setDwTest(docuwizErr || dwWorkspaceErr || dwTokenErr ? 'fail' : 'ok'), 900) }
  const [k, setK] = useState(0) // remount number inputs on discard
  /* each tab owns some fields; its dot shows unsaved changes, or red when something there needs fixing */
  const [tab, setTab] = useState<WsTab>('general')
  const errs: Record<WsTab, boolean> = {
    general: !!headerErr, security: false, auth: !!alertErr,
    data: draft.blocked.some(ruleErr) || cleanRows.some((r) => !r.rule.range), integrations: !!docuwizErr || !!dwWorkspaceErr || !!dwTokenErr,
  }
  const dirty = (t: WsTab) => (t === 'data' && cleanRows.some(cleanUnsaved)) || changed.some((f) => WS_TAB_FIELDS[t].includes(f))
  /* each section saves and discards its own fields from its header; the pair shows once something there changed */
  const sectionSave = (fields: (keyof WorkspaceConfig)[], err: boolean) => {
    const mine = changed.filter((f) => fields.includes(f))
    return <SaveBar inline count={mine.length} disabled={err}
      onSave={() => onSave({ ...saved, ...Object.fromEntries(mine.map((f) => [f, draft[f]])) })}
      onDiscard={() => { setDraft((d) => ({ ...d, ...Object.fromEntries(mine.map((f) => [f, saved[f]])) })); setK((x) => x + 1) }} />
  }
  const tabSave = (t: WsTab) => sectionSave(WS_TAB_FIELDS[t], errs[t])
  return (
    <div className="space-y-5" key={k}>
      <Slot id="page-tabs">
        <PageTabs value={tab} onChange={setTab}
          tabs={WS_TABS.map((t) => ({ ...t, dot: errs[t.id] ? 'error' : dirty(t.id) ? 'changed' : undefined }))} />
      </Slot>
      {tab === 'general' && <Card id="ws-general" title="General" desc="How APIwiz reads your APIs." action={tabSave('general')}>
        <Row label="App analytics header" required flush help={<>
          The request header that names the calling app. API Insights groups traffic by its value.
          <span className="mt-2 block text-interface-labels-xxs-normal uppercase tracking-wide opacity-70">Example request</span>
          <span className="mt-0.5 block font-mono text-interface-body-s-normal">{draft.analyticsHeader || 'x-app-id'}: mobile-banking</span>
        </>}>
          <TextInput ariaLabel="App analytics header" mono value={draft.analyticsHeader} onChange={(v) => set('analyticsHeader', v.trim())} placeholder="x-app-id" error={headerErr} />
        </Row>
        <Row label="Allow email plus addressing" help="Let people register with emails that contain a plus tag, like alex+xyz123@domain.com.">
          <Toggle label="Allow email plus addressing" checked={draft.plusAddressing} onChange={(v) => set('plusAddressing', v)} />
        </Row>
      </Card>}

      {tab === 'security' && <Card id="ws-security" title="Security" desc="Sign-in checks and idle sign-out." action={tabSave('security')}>
        {/* the OTP settings hang off the toggle: one block (no divider after the toggle), indented on a guide line */}
        <div>
        <Row label="Two-factor authentication" help="Everyone enters a one-time code after their password." flush={draft.twoFactor}>
          <Toggle label="Two-factor authentication" checked={draft.twoFactor} onChange={(v) => set('twoFactor', v)} />
        </Row>
        {draft.twoFactor && (<SubRows>
          <Row indent label="Time limit" help="How long a code stays valid." flush>
            <NumberInput ariaLabel="OTP time limit" value={draft.otpTimeLimit} onChange={(v) => set('otpTimeLimit', v)} min={1} max={30} suffix="minutes" />
          </Row>
          <Row indent label="OTP length" help="Digits in each code." flush>
            <NumberInput ariaLabel="OTP length" value={draft.otpLength} onChange={(v) => set('otpLength', v)} min={4} max={10} suffix="digits" />
          </Row>
          <Row indent label="OTP retry count" help="Wrong codes allowed before sign-in is blocked." flush>
            <NumberInput ariaLabel="OTP retry count" value={draft.otpRetryCount} onChange={(v) => set('otpRetryCount', v)} min={1} max={10} suffix="attempts" />
          </Row>
        </SubRows>)}
        </div>
        <Row label="Session timeout" help="Sign people out after this long idle." flush>
          <NumberInput ariaLabel="Session timeout" value={draft.sessionTimeout} onChange={(v) => set('sessionTimeout', v)} min={5} max={1440} suffix="minutes" />
        </Row>
      </Card>}

      {tab === 'auth' && <Card id="ws-auth" title="Auth configuration" desc="Password rules and sessions." action={tabSave('auth')}>
        <Row label="Password expiry" required help="People must change their password after this long." flush>
          <NumberInput ariaLabel="Password expiry" value={draft.passwordExpiry} onChange={(v) => set('passwordExpiry', v)} min={1} max={365} suffix="days" />
        </Row>
        <Row label="Password expiry alert" required help="Warn people this many days before it expires." flush>
          <NumberInput ariaLabel="Password expiry alert" value={draft.passwordExpiryAlert} onChange={(v) => set('passwordExpiryAlert', v)} min={1} max={90} suffix="days before" />
          {alertErr && <p className="mt-1 pb-1.5 pl-3 text-interface-body-s-light text-text-color-red">{alertErr}</p>}
        </Row>
        <Row label="Password max retries" required help="Wrong passwords allowed before the account locks." flush>
          <NumberInput ariaLabel="Password max retries" value={draft.passwordMaxRetries} onChange={(v) => set('passwordMaxRetries', v)} min={1} max={20} suffix="attempts" />
        </Row>
        <Row label="Multiple user sessions" help="Let one person stay signed in on several devices.">
          <Toggle label="Multiple user sessions" checked={draft.multipleSessions} onChange={(v) => set('multipleSessions', v)} />
        </Row>
      </Card>}

      {tab === 'data' && <>
      {/* rules as a small table across the card — one rule per line, columns line up */}
      <Card id="ws-block" title="Block API capturing" desc="Calls that match a rule's path pattern and method aren't recorded while the rule is on.">
          <div className="py-4"><PlainFields>
            <div className="overflow-hidden rounded-[8px] border border-stroke-subsection">
              <div className={`${BLOCK_COLS} border-b border-stroke-subsection bg-surface-table-header text-interface-body-s-normal text-text-default-subtle`}>
                <span className="truncate px-4 py-2">Name</span><span className="truncate px-4 py-2">Path pattern</span><span className="truncate px-4 py-2">Method</span>
                <span className="truncate px-2 py-2 text-center">Block</span><span className="truncate px-4 py-2">Created by</span><span />
              </div>
              {draft.blocked.length === 0 && (
                <p className="border-b border-stroke-subsection px-4 py-3 text-interface-body-s-light text-text-default-subdued">Nothing blocked. All captured calls are recorded.</p>
              )}
              {draft.blocked.map((b) => (
                <div key={b.id} onKeyDown={onEsc(() => revertBlocked(b))} className={`group/rule ${BLOCK_COLS} items-start border-b border-stroke-subsection py-1`}>
                  {/* name with its description underneath, both required like the old form */}
                  <div className="min-w-0 pl-4 pr-1">
                    <TextInput ariaLabel="Rule name" value={b.name} onChange={(v) => setBlocked(b.id, { name: v })} placeholder="Name" error={showErr(b) && !b.name.trim() ? 'Enter a name.' : null} />
                    {/* the description always shows under the name, in description style; click it to edit */}
                    <div>
                      <RuleDesc fresh={!savedRule(b.id)} value={b.description} onChange={(v) => setBlocked(b.id, { description: v })} error={showErr(b) && !b.description.trim() ? 'Enter a description.' : null} />
                    </div>
                  </div>
                  <div className="min-w-0 pl-4 pr-1"><TextInput ariaLabel="Path pattern" mono value={b.pattern} onChange={(v) => setBlocked(b.id, { pattern: v })} placeholder="^/admin/.*" error={showErr(b) ? pathErr(b.pattern) : null} /></div>
                  <div className="min-w-0 pl-4 pr-1"><MethodPicker value={b.methods} onChange={(v) => setBlocked(b.id, { methods: v })} showError={showErr(b)} /></div>
                  <div className="flex h-8 items-center justify-center"><MiniSwitch checked={b.blocking} onChange={(v) => setBlocked(b.id, { blocking: v })} label={`Block ${b.name || 'this rule'}`} title={b.blocking ? 'Blocking' : 'Not blocking'} /></div>
                  <Stamp user={b.createdBy} at={b.createdAt} />
                  <RowAction noun="rule" isNew={!savedRule(b.id)} unsaved={blockUnsaved(b)} invalid={ruleErr(b)} onInvalid={() => setTriedRules((t) => [...t, b.id])} onSave={() => saveBlocked(b)} onRemove={() => (savedRule(b.id) ? removeBlocked(b) : revertBlocked(b))} />
                </div>
              ))}
              {/* one new rule at a time: Add comes back once it's saved */}
              {!draft.blocked.some((b) => !savedRule(b.id)) && <div className="px-1 py-1">
                <Button kind="ghost" icon={<Plus size={16} />} onClick={() => set('blocked', [...draft.blocked, { id: `b${Date.now()}`, name: '', description: '', pattern: '', methods: [], blocking: true, createdBy: CURRENT_USER, createdAt: new Date().toISOString() }])}>Add rule</Button>
              </div>}
            </div>
          </PlainFields></div>
      </Card>
      {/* pick module and period right in the table */}
      <Card id="ws-cleanup" title="Data cleanup" desc="Removes old data from the modules you choose. Deleted data can't be recovered.">
          <div className="py-4"><PlainFields>
            <div className="overflow-hidden rounded-[8px] border border-stroke-subsection">
              <div className={`${CLEAN_COLS} border-b border-stroke-subsection bg-surface-table-header text-interface-body-s-normal text-text-default-subtle`}>
                <span className="truncate px-4 py-2">Module</span><span className="truncate px-4 py-2">Keep data for</span>
                <span className="truncate px-4 py-2">Created by</span><span className="truncate px-4 py-2">Modified by</span><span />
              </div>
              {cleanRows.length === 0 && (
                <div className="flex flex-col items-center border-b border-stroke-subsection px-4 py-6 text-center">
                  {/* muted illustration: a broom over a dashed circle, all in subtle MDS greys */}
                  <span className="relative grid h-14 w-14 place-items-center rounded-full border border-dashed border-stroke-section bg-surface-default-l2">
                    <Broom size={26} weight="duotone" className="text-icon-subtle" />
                    <span className="absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full border border-stroke-subsection bg-surface-default-ground">
                      <CalendarBlank size={11} className="text-icon-subtle" />
                    </span>
                  </span>
                  <p className="mt-3 text-interface-body-m-heavy text-text-default-subtle">No cleanup rules</p>
                  <p className="mt-0.5 text-interface-body-s-light text-text-default-subdued">Add a module, then choose how many days of data to keep, up to 90 days.</p>
                </div>
              )}
              {cleanRows.map((row) => {
                const r = row.rule
                const mod = MODULES.find((x) => x.id === r.moduleId)
                return (
                  <div key={row.key} onKeyDown={onEsc(() => { if (cleanUnsaved(row)) revertRule(row) })} className={`${CLEAN_COLS} items-start border-b border-stroke-subsection py-1`}>
                    <div className="min-w-0 pl-4 pr-1">
                      {/* the module is fixed once the rule is saved; only how long data is kept can change */}
                      {row.base ? (
                        <span className="flex h-8 items-center truncate text-interface-body-m-normal text-text-default-regular" title="The module can't be changed once saved. Remove the rule to clean up a different module.">
                          {mod ? moduleLabel(mod) : r.moduleId}
                        </span>
                      ) : (
                        <ModuleSelect value={r.moduleId} onChange={(v) => setRule(row.key, { moduleId: v })}
                        options={MODULES.filter((m) => m.id === r.moduleId || !moduleTaken(m.id))} />
                      )}
                      {/* read-only: what this module's data is */}
                      {mod && <CollapsibleText text={mod.desc} />}
                    </div>
                    <div className="min-w-0 pl-4 pr-1">
                      <PeriodSelect ariaLabel="Keep data for" value={r.range ?? null} presets={PERIOD_DAYS} min={1} max={90}
                        onChange={(range) => setRule(row.key, { range })} />
                    </div>
                    <Stamp user={r.createdBy} at={r.createdAt} />
                    <Stamp user={r.modifiedBy} at={r.modifiedAt} />
                    <RowAction noun="module" isNew={!row.base} unsaved={cleanUnsaved(row)} invalid={!r.range || !r.moduleId} onSave={() => saveRule(row)}
                      onRemove={() => (row.base ? putCleanRows(cleanRows.filter((x) => x.key !== row.key), 'Module removed') : revertRule(row))} />
                  </div>
                )
              })}
              {freeModules.length > 0 && !cleanRows.some((r) => !r.base) && (
                <div className="px-1 py-1">
                  <Button kind="ghost" icon={<Plus size={16} />} onClick={() => setCleanRows((rs) => [...rs, { key: `m${Date.now()}`, rule: { moduleId: '', range: null }, base: null }])}>Add module</Button>
                </div>
              )}
            </div>
          </PlainFields></div>
      </Card>
      </>}

      {tab === 'integrations' && <Card id="ws-integrations" title="Integrations" desc="Links to other APIwiz products."
        action={<>{draft.docuwizSync && <TestConnection onTest={testDocuwiz} state={dwTest} />}{tabSave('integrations')}</>}>
        {/* the Docuwiz connection fields show while the toggle is on, aligned with it */}
        <div className="divide-y divide-stroke-subsection">
        <Row label="Docuwiz" help="Push references to Docuwiz when they're published.">
          <Toggle label="Docuwiz" checked={draft.docuwizSync} onChange={(v) => set('docuwizSync', v)} />
        </Row>
        {draft.docuwizSync && (<>
          <Row label="Docuwiz URL" required help="The admin URL of your Docuwiz instance.">
            <TextInput ariaLabel="Docuwiz URL" value={draft.docuwizUrl} onChange={(v) => set('docuwizUrl', v.trim())} placeholder="https://admin-acme.docuwiz.io" error={docuwizErr} />
          </Row>
          <Row label="Workspace Name" required help="The Docuwiz workspace references are pushed to.">
            <TextInput ariaLabel="Workspace Name" value={draft.docuwizWorkspace} onChange={(v) => set('docuwizWorkspace', v)} placeholder="docs-acme" error={dwWorkspaceErr} />
          </Row>
          <Row label="Token" required help="An API token from Docuwiz with write access to that workspace.">
            <SecretInput ariaLabel="Docuwiz token" value={draft.docuwizToken} onChange={(v) => set('docuwizToken', v.trim())} placeholder="Paste the token" />
            {dwTokenErr && <p className="mt-1 pb-1.5 pl-3 text-interface-body-s-light text-text-color-red">{dwTokenErr}</p>}
          </Row>
        </>)}
        </div>
      </Card>}

    </div>
  )
}

/* ── Environment Map (+ Internal IPs) ─────────────────────────── */
const CIDR = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}(\/([0-9]|[12]\d|3[0-2]))?$/
const HOST = /^(?=.{1,253}$)[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/
const PREVIEW = 6

/* Environment Map: environments and internal IPs on one page, as in the product today */
export function EnvironmentsPage({ envs, onSaveEnvs, ips, onSaveIps }: {
  envs: Env[]; onSaveEnvs: (v: Env[], msg: string) => void; ips: InternalIp[]; onSaveIps: (v: InternalIp[], msg: string) => void
}) {
  return (
    <div className="space-y-5">
      <EnvList envs={envs} onSave={onSaveEnvs} />
      <IpList saved={ips} onSave={onSaveIps} />
    </div>
  )
}

function EnvList({ envs, onSave }: { envs: Env[]; onSave: (v: Env[], msg: string) => void }) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<Record<string, boolean>>({ [envs[0]?.id]: true })
  const [naming, setNaming] = useState<Env | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Env | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const [overId, setOverId] = useState<string | null>(null)
  const needle = q.trim().toLowerCase()
  const shown = needle ? envs.filter((e) => e.name.toLowerCase().includes(needle) || e.domains.some((d) => d.host.includes(needle))) : envs

  const update = (env: Env, msg: string) => onSave(envs.map((e) => (e.id === env.id ? env : e)), msg)
  const drop = (targetId: string) => {
    if (!dragId || dragId === targetId) return
    const from = envs.findIndex((e) => e.id === dragId), to = envs.findIndex((e) => e.id === targetId)
    const next = [...envs]; const [m] = next.splice(from, 1); next.splice(to, 0, m)
    onSave(next, 'Order saved')
  }

  return (
    <>
      <Card title="Environments" count={envs.length} desc="Each domain belongs to one environment."
        action={<><SearchBox placeholder="Find a domain or environment" value={q} onChange={setQ} /><Button kind="primary" icon={<Plus size={16} />} onClick={() => setNaming('new')}>New environment</Button></>}>
        {shown.length === 0 && <p className="py-8 text-center text-interface-body-m-normal text-text-default-subdued">No environment or domain matches “{q}”.</p>}
        {shown.map((env) => (
          <EnvCard key={env.id} env={env} all={envs} filter={needle} open={!!needle || !!open[env.id]}
            onToggle={() => setOpen((o) => ({ ...o, [env.id]: !o[env.id] }))}
            onChange={update} onDelete={() => setDeleting(env)}
            drag={{ dragging: dragId === env.id, over: overId === env.id && dragId !== env.id, disabled: !!needle,
              onStart: () => setDragId(env.id), onEnd: () => { setDragId(null); setOverId(null) },
              onOver: () => setOverId(env.id), onDrop: () => { drop(env.id); setDragId(null); setOverId(null) } }} />
        ))}
      </Card>

      {naming && <EnvNameDialog env={naming === 'new' ? null : naming} all={envs} onClose={() => setNaming(null)}
        onSave={(name) => {
          if (naming === 'new') { const id = `e${Date.now()}`; onSave([...envs, { id, name, domains: [] }], `${name} created`); setOpen((o) => ({ ...o, [id]: true })) }
          else update({ ...naming, name }, 'Environment renamed')
          setNaming(null)
        }} />}
      {deleting && (
        <Dialog title={`Delete ${deleting.name}?`} onClose={() => setDeleting(null)}
          footer={<><Button kind="ghost" onClick={() => setDeleting(null)}>Cancel</Button><Button kind="danger" icon={<Trash size={16} />} onClick={() => { onSave(envs.filter((e) => e.id !== deleting.id), `${deleting.name} deleted`); setDeleting(null) }}>Delete environment</Button></>}>
          <p className="text-interface-body-m-normal text-text-default-subtle">
            {deleting.domains.length ? `Its ${deleting.domains.length} domain${deleting.domains.length === 1 ? '' : 's'} will no longer map to an environment, so their traffic won't be labelled. ` : ''}This can't be undone.
          </p>
        </Dialog>
      )}
    </>
  )
}

/* text that turns into a field when clicked, like the cells in Data & capture.
   Enter or clicking away saves, Esc cancels; while the value has a problem the field stays open with the error. */
function InlineText({ value, onCommit, validate, ariaLabel, mono, placeholder, children, textCls = '' }: {
  value: string; onCommit: (v: string) => void; validate?: (v: string) => string | null; ariaLabel: string; mono?: boolean; placeholder?: string; children?: ReactNode; textCls?: string
}) {
  const [editing, setEditing] = useState(false)
  const [v, setV] = useState(value)
  const err = validate ? validate(v.trim()) : null
  const font = mono ? 'font-mono text-interface-body-s-normal' : 'text-interface-body-m-normal'
  const commit = () => { if (err) return; if (v.trim() !== value) onCommit(v.trim()); setEditing(false) }
  const cancel = () => { setV(value); setEditing(false) }
  if (!editing) return (
    <button type="button" onClick={(e) => { e.stopPropagation(); setV(value); setEditing(true) }} aria-label={`Edit ${ariaLabel}`} title="Click to edit"
      className={`-ml-2 flex h-8 min-w-0 max-w-[calc(100%+8px)] cursor-text items-center rounded-[4px] px-2 text-left hover:bg-surface-default-underground focus-visible:outline focus-visible:outline-1 focus-visible:outline-stroke-active ${font} ${textCls}`}>
      <span className="truncate">{children ?? (value || <span className="text-text-default-disabled">{placeholder}</span>)}</span>
    </button>
  )
  return (
    <div className="min-w-0 flex-1" onClick={(e) => e.stopPropagation()}>
      <input autoFocus aria-label={ariaLabel} value={v} placeholder={placeholder} onChange={(e) => setV(e.target.value)} onBlur={commit}
        onFocus={(e) => e.currentTarget.select()}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commit() } if (e.key === 'Escape') { e.stopPropagation(); cancel() } }}
        className={`-ml-2 h-8 w-[calc(100%+8px)] rounded-[4px] bg-surface-default-underground px-2 text-text-default-regular outline outline-1 -outline-offset-1 placeholder:text-text-default-disabled ${err ? 'outline-stroke-red-regular' : 'outline-stroke-active'} ${font}`} />
      {err && <p className="mt-1 pb-1 text-interface-body-s-light text-text-color-red">{err}</p>}
    </div>
  )
}

type DragProps = { dragging: boolean; over: boolean; disabled: boolean; onStart: () => void; onEnd: () => void; onOver: () => void; onDrop: () => void }

function EnvCard({ env, all, filter, open, onToggle, onChange, onDelete, drag }: {
  env: Env; all: Env[]; filter: string; open: boolean; onToggle: () => void; onChange: (e: Env, msg: string) => void; onDelete: () => void; drag: DragProps
}) {
  const [adding, setAdding] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const pub = env.domains.filter((d) => d.isPublic).length
  const matched = filter ? env.domains.filter((d) => d.host.includes(filter)) : env.domains
  const list = filter || showAll ? matched : matched.slice(0, PREVIEW)
  const setDomain = (id: string, p: Partial<Domain>, msg: string) => onChange({ ...env, domains: env.domains.map((d) => (d.id === id ? { ...d, ...p } : d)) }, msg)

  return (
    <section onDragOver={(e) => { if (drag.disabled) return; e.preventDefault(); drag.onOver() }} onDrop={(e) => { e.preventDefault(); drag.onDrop() }}
      className={`transition-colors ${drag.over ? 'bg-surface-color-blue-default-subtle' : ''} ${drag.dragging ? 'opacity-50' : ''}`}>
      <header className="group/env -ml-1.5 flex h-11 items-center gap-1">
        <span draggable={!drag.disabled} onDragStart={drag.onStart} onDragEnd={drag.onEnd} title={drag.disabled ? 'Clear the search to reorder' : 'Drag to reorder'}
          className={`grid h-7 w-6 place-items-center text-icon-subtle ${drag.disabled ? 'opacity-40' : 'cursor-grab active:cursor-grabbing'}`}><DotsSixVertical size={16} weight="bold" /></span>
        {/* caret and count open the environment; clicking the name renames it in place */}
        <button onClick={onToggle} aria-expanded={open} aria-label={`${open ? 'Collapse' : 'Expand'} ${env.name}`} className="grid h-7 w-5 shrink-0 place-items-center">
          <CaretRight size={14} weight="bold" className={`text-icon-default transition-transform ${open ? 'rotate-90' : ''}`} />
        </button>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <InlineText ariaLabel={`${env.name} name`} value={env.name} textCls="text-interface-body-m-heavy text-text-default-regular" placeholder="Production"
            validate={(n) => (!n ? 'Enter a name.' : all.some((e) => e.id !== env.id && e.name.toLowerCase() === n.toLowerCase()) ? 'Another environment has this name.' : null)}
            onCommit={(name) => onChange({ ...env, name }, 'Environment renamed')} />
          <button onClick={onToggle} tabIndex={-1} className="shrink-0 text-interface-body-s-normal text-text-default-subdued">
            {env.domains.length} domain{env.domains.length === 1 ? '' : 's'}{pub ? ` · ${pub} public` : ''}
          </button>
          <span className="flex-1 self-stretch" onClick={onToggle} />
        </div>
        <span className="flex opacity-0 transition-opacity focus-within:opacity-100 group-hover/env:opacity-100">
          <IconBtn label={`Add domains to ${env.name}`} onClick={() => { if (!open) onToggle(); setAdding(true) }}><Plus size={15} /></IconBtn>
          <IconBtn label={`Delete ${env.name}`} onClick={onDelete}><Trash size={15} className="text-text-color-red" /></IconBtn>
        </span>
      </header>

      {open && (
        <div className="pb-2 pl-7">
          {(adding || env.domains.length === 0) && (
            <AddDomains env={env} all={all} autoFocus={adding} onCancel={env.domains.length ? () => setAdding(false) : undefined}
              onAdd={(hosts, isPublic) => { onChange({ ...env, domains: [...env.domains, ...hosts.map((h) => ({ id: `${h}-${Date.now()}`, host: h, isPublic }))] }, `${hosts.length} domain${hosts.length === 1 ? '' : 's'} added to ${env.name}`); setAdding(false) }} />
          )}
          {list.length > 0 && (
            /* toggle sits right before its domain, so each switch reads with the name it controls */
            <div className="grid grid-cols-[48px_minmax(0,1fr)_64px] items-center gap-3 pb-1 text-interface-labels-xxs-normal uppercase tracking-wide text-text-default-subdued">
              <span title="Reachable from the internet" className="text-center">Public</span><span>Domain</span><span />
            </div>
          )}
          <ul className="divide-y divide-stroke-subsection">
            {list.map((dm) => (
              <li key={dm.id} className="group grid min-h-10 grid-cols-[48px_minmax(0,1fr)_64px] items-center gap-3 py-1">
                <span className="flex justify-center"><MiniSwitch checked={dm.isPublic} label={`${dm.host} publicly exposed`} onChange={(v) => setDomain(dm.id, { isPublic: v }, v ? `${dm.host} marked public` : `${dm.host} marked internal`)} /></span>
                <InlineText ariaLabel={dm.host} mono value={dm.host} textCls="text-text-default-regular"
                  validate={(v) => { const h = v.toLowerCase(); const owner = all.find((e) => e.domains.some((d) => d.host === h && d.id !== dm.id)); return !HOST.test(h) ? 'Not a valid domain.' : owner ? `Already in ${owner.id === env.id ? 'this environment' : owner.name}.` : null }}
                  onCommit={(host) => setDomain(dm.id, { host: host.toLowerCase() }, 'Domain updated')}><Highlight text={dm.host} q={filter} /></InlineText>
                <span className="flex justify-end opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                  <IconBtn label={`Remove ${dm.host}`} onClick={() => onChange({ ...env, domains: env.domains.filter((x) => x.id !== dm.id) }, `${dm.host} removed`)}><Trash size={14} className="text-text-color-red" /></IconBtn>
                </span>
              </li>
            ))}
          </ul>
          {!filter && matched.length > PREVIEW && (
            <button onClick={() => setShowAll((v) => !v)} className="mt-1 w-full rounded-[4px] py-1.5 text-interface-body-s-normal text-text-color-blue hover:bg-surface-hover-l1-hover">
              {showAll ? 'Show fewer' : `Show all ${matched.length} domains`}
            </button>
          )}
        </div>
      )}
    </section>
  )
}

/* Paste one or many domains; each is checked on its own */
function AddDomains({ env, all, onAdd, onCancel, autoFocus }: { env: Env; all: Env[]; onAdd: (hosts: string[], isPublic: boolean) => void; onCancel?: () => void; autoFocus?: boolean }) {
  const [text, setText] = useState('')
  const [isPublic, setPublic] = useState(false)
  const hosts = text.split(/[\s,]+/).map((h) => h.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '')).filter(Boolean)
  const problems = hosts.map((h) => {
    if (!HOST.test(h)) return `${h} isn't a valid domain.`
    const owner = all.find((e) => e.domains.some((d) => d.host === h))
    if (owner) return owner.id === env.id ? `${h} is already in ${env.name}.` : `${h} is already in ${owner.name}. A domain can belong to one environment.`
    if (hosts.indexOf(h) !== hosts.lastIndexOf(h)) return `${h} is listed twice.`
    return null
  }).filter((p, i, a): p is string => !!p && a.indexOf(p) === i)
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (hosts.length && !problems.length) onAdd([...new Set(hosts)], isPublic) }}
      className="mb-2 rounded-[6px] border border-stroke-subsection bg-surface-default-l1 px-3 py-3">
      <label className="mb-1 block text-interface-body-s-heavy text-text-default-subtle">{env.domains.length ? 'Add domains' : `No domains in ${env.name} yet. Add the first ones.`}</label>
      <textarea autoFocus={autoFocus} rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="api.example.com, gw.example.internal"
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.currentTarget.form?.requestSubmit() } if (e.key === 'Escape') onCancel?.() }}
        className={`w-full resize-none rounded-[4px] border bg-surface-default-l1 px-2.5 py-1.5 font-mono text-interface-body-s-normal text-text-default-regular outline-none placeholder:font-sans placeholder:text-text-default-disabled ${problems.length ? 'border-stroke-red-regular' : 'border-stroke-subsection focus:border-stroke-active focus:outline focus:outline-1 focus:outline-stroke-active'}`} />
      <p className="mt-1 text-interface-body-s-light text-text-default-subdued">Separate with commas, spaces or new lines.</p>
      {problems.map((p) => <p key={p} className="mt-1 flex items-center gap-1.5 text-interface-body-s-normal text-text-color-red"><Warning size={14} />{p}</p>)}
      <div className="mt-2 flex items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-interface-body-s-normal text-text-default-subtle">
          <input type="checkbox" checked={isPublic} onChange={(e) => setPublic(e.target.checked)} className="h-4 w-4 accent-[var(--color-surface-default-action)]" />
          Publicly exposed
        </label>
        <span className="flex gap-2">
          {onCancel && <Button kind="ghost" onClick={onCancel}>Cancel</Button>}
          <Button kind="primary" type="submit" disabled={!hosts.length || !!problems.length}>{hosts.length > 1 ? `Add ${hosts.length} domains` : 'Add domain'}</Button>
        </span>
      </div>
    </form>
  )
}


function EnvNameDialog({ env, all, onSave, onClose }: { env: Env | null; all: Env[]; onSave: (name: string) => void; onClose: () => void }) {
  const [name, setName] = useState(env?.name ?? '')
  const [tried, setTried] = useState(false)
  const err = !name.trim() ? 'Enter a name.' : all.some((e) => e.id !== env?.id && e.name.toLowerCase() === name.trim().toLowerCase()) ? 'Another environment has this name.' : null
  const submit = () => { setTried(true); if (!err) onSave(name.trim()) }
  return (
    <Dialog title={env ? `Rename ${env.name}` : 'New environment'} onClose={onClose}
      footer={<><Button kind="ghost" onClick={onClose}>Cancel</Button><Button kind="primary" onClick={submit}>{env ? 'Save' : 'Create environment'}</Button></>}>
      <form onSubmit={(e) => { e.preventDefault(); submit() }}>
        <Field label="Environment name" help={env ? undefined : 'You can add domains after creating it.'}>
          <TextInput ariaLabel="Environment name" value={name} onChange={setName} placeholder="Production" error={tried ? err : null} />
        </Field>
      </form>
    </Dialog>
  )
}

function MiniSwitch({ checked, onChange, label, title }: { checked: boolean; onChange: (v: boolean) => void; label: string; title?: string }) {
  return (
    <button role="switch" aria-checked={checked} aria-label={label} title={title ?? (checked ? 'Publicly exposed' : 'Internal only')} onClick={() => onChange(!checked)}
      className={`relative h-4 w-7 rounded-full transition-colors ${checked ? 'bg-surface-default-action' : 'border border-stroke-section bg-surface-hover-l2-hover'}`}>
      <span className={`absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-surface-default-l1 shadow-e100 transition-all ${checked ? 'left-[14px]' : 'left-0.5'}`} />
    </button>
  )
}

function Highlight({ text, q }: { text: string; q: string }) {
  const i = q ? text.indexOf(q) : -1
  if (i < 0) return <>{text}</>
  return <>{text.slice(0, i)}<mark className="rounded-[2px] bg-surface-color-amber-default-subtle text-text-default-regular">{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>
}

function IpList({ saved, onSave }: { saved: InternalIp[]; onSave: (v: InternalIp[], msg: string) => void }) {
  const [cidr, setCidr] = useState('')
  const [label, setLabel] = useState('')
  const [tried, setTried] = useState(false)
  const err = !cidr ? (tried ? 'Enter an IP or CIDR range.' : null)
    : !CIDR.test(cidr.trim()) ? 'Use an IPv4 address or CIDR range, like 10.0.0.0/8.'
    : saved.some((i) => i.cidr === cidr.trim()) ? 'This IP is already listed.' : null
  const add = () => {
    setTried(true)
    if (!cidr || err) return
    onSave([...saved, { id: `i${Date.now()}`, cidr: cidr.trim(), label: label.trim() }], `${cidr.trim()} added`); setCidr(''); setLabel(''); setTried(false)
  }
  return (
    <Card title="Internal IPs" count={saved.length} desc="Traffic from these IPs counts as internal.">
      <form onSubmit={(e) => { e.preventDefault(); add() }} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-start gap-2 py-3">
        <TextInput ariaLabel="IP or CIDR range" mono value={cidr} onChange={setCidr} placeholder="122.2.1.2 or 10.0.0.0/8" error={err} />
        <TextInput ariaLabel="Note" value={label} onChange={setLabel} placeholder="Note (optional)" />
        <Button kind="primary" type="submit" icon={<Plus size={16} />}>Add</Button>
      </form>
      {saved.length === 0 && <p className="py-4 text-interface-body-s-light text-text-default-subdued">No internal IPs yet.</p>}
      {saved.map((i) => (
        <div key={i.id} className="flex items-center gap-3 py-2.5">
          <div className="w-44 shrink-0"><InlineText ariaLabel={`${i.cidr} range`} mono value={i.cidr} textCls="text-text-default-regular"
            validate={(v) => (!CIDR.test(v) ? 'Use an IPv4 address or CIDR range.' : saved.some((x) => x.id !== i.id && x.cidr === v) ? 'This IP is already listed.' : null)}
            onCommit={(c) => onSave(saved.map((x) => (x.id === i.id ? { ...x, cidr: c } : x)), 'IP updated')} /></div>
          <div className="min-w-0 flex-1"><InlineText ariaLabel={`${i.cidr} note`} value={i.label} placeholder="Add a note" textCls="text-text-default-subtle"
            onCommit={(n) => onSave(saved.map((x) => (x.id === i.id ? { ...x, label: n } : x)), 'Note updated')} /></div>
          <IconBtn label={`Remove ${i.cidr}`} onClick={() => onSave(saved.filter((x) => x.id !== i.id), `${i.cidr} removed`)}><Trash size={15} className="text-text-color-red" /></IconBtn>
        </div>
      ))}
    </Card>
  )
}

/* ── Partner groups ───────────────────────────────────────────── */
type GroupDraft = Omit<PartnerGroup, 'id'> & { id?: string }
const EMPTY_GROUP: GroupDraft = { name: '', displayName: '', description: '', isDefault: false }

export function PartnersPage({ saved, onSave }: { saved: PartnerGroup[]; onSave: (v: PartnerGroup[], msg: string) => void }) {
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState<GroupDraft | null>(null)
  const [deleting, setDeleting] = useState<PartnerGroup | null>(null)
  const rows = useMemo(() => saved.filter((p) => (p.name + p.displayName + p.description).toLowerCase().includes(q.toLowerCase())), [saved, q])
  const sorted = useMemo(() => [...rows].sort((x, y) => Number(y.isDefault) - Number(x.isDefault) || x.displayName.localeCompare(y.displayName)), [rows])

  const commit = (g: GroupDraft) => {
    const id = g.id ?? `p${Date.now()}`
    let next = g.id ? saved.map((x) => (x.id === id ? { ...g, id } : x)) : [...saved, { ...g, id }]
    if (g.isDefault) next = next.map((x) => ({ ...x, isDefault: x.id === id })) // only one default
    onSave(next, g.id ? `${g.displayName} updated` : `${g.displayName} created`)
    setEditing(null)
  }

  return (
    <>
      <Card title="Partner groups" count={saved.length} desc="Partners in a group share access and reporting."
        action={<><SearchBox placeholder="Search partner groups" value={q} onChange={setQ} /><Button kind="primary" icon={<Plus size={16} />} onClick={() => setEditing(EMPTY_GROUP)}>New partner group</Button></>}>
        {sorted.map((p) => (
          <div key={p.id} className="group grid min-h-12 grid-cols-[min(208px,38%)_minmax(0,1fr)_auto] items-center gap-8 py-2">
            <span className="min-w-0">
              <span className="flex items-center gap-2">
                <span className="truncate text-interface-body-m-heavy text-text-default-regular">{p.displayName}</span>
                {p.isDefault && <Tag tone="blue">Default</Tag>}
              </span>
              {p.name !== p.displayName && <span className="block truncate font-mono text-interface-body-s-normal text-text-default-subdued">{p.name}</span>}
            </span>
            <span className="truncate text-interface-body-m-normal text-text-default-subtle" title={p.description}>{p.description}</span>
            <span className="flex w-16 justify-end opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
              <IconBtn label={`Edit ${p.displayName}`} onClick={() => setEditing(p)}><PencilSimple size={15} /></IconBtn>
              {!p.isDefault && <IconBtn label={`Delete ${p.displayName}`} onClick={() => setDeleting(p)}><Trash size={15} className="text-text-color-red" /></IconBtn>}
            </span>
          </div>
        ))}
        {!sorted.length && <p className="py-8 text-center text-interface-body-m-normal text-text-default-subdued">No partner groups match “{q}”.</p>}
      </Card>
      <p className="mt-3 flex items-center gap-1.5 text-interface-body-s-light text-text-default-subdued"><Info size={14} /> The default group can't be deleted.</p>

      {editing && <GroupDialog initial={editing} existing={saved} onClose={() => setEditing(null)} onSave={commit} />}
      {deleting && (
        <Dialog title={`Delete ${deleting.displayName}?`} onClose={() => setDeleting(null)}
          footer={<><Button kind="ghost" onClick={() => setDeleting(null)}>Cancel</Button><Button kind="danger" icon={<Trash size={16} />} onClick={() => { onSave(saved.filter((x) => x.id !== deleting.id), `${deleting.displayName} deleted`); setDeleting(null) }}>Delete group</Button></>}>
          <p className="text-interface-body-m-normal text-text-default-subtle">Partners in this group will no longer belong to any group. This can't be undone.</p>
        </Dialog>
      )}
    </>
  )
}

function GroupDialog({ initial, existing, onClose, onSave }: { initial: GroupDraft; existing: PartnerGroup[]; onClose: () => void; onSave: (g: GroupDraft) => void }) {
  const [g, setG] = useState<GroupDraft>(initial)
  const [tried, setTried] = useState(false)
  const isNew = !initial.id
  const [nameTouched, setNameTouched] = useState(!isNew)
  const slug = (v: string) => v.trim().replace(/\s+/g, '_').replace(/[^A-Za-z0-9_]/g, '')
  const taken = existing.some((x) => x.id !== g.id && x.name.toLowerCase() === g.name.trim().toLowerCase())
  const errs = {
    displayName: !g.displayName.trim() ? 'Enter a display name.' : null,
    name: !g.name.trim() ? 'Enter a name.' : taken ? 'Another group already uses this name.' : null,
    description: !g.description.trim() ? 'Enter a description.' : null,
  }
  const show = (k: keyof typeof errs) => (tried ? errs[k] : null)
  const submit = () => { setTried(true); if (!Object.values(errs).some(Boolean)) onSave({ ...g, name: g.name.trim(), displayName: g.displayName.trim(), description: g.description.trim() }) }
  const wasDefault = !!initial.isDefault

  return (
    <Dialog title={isNew ? 'New partner group' : `Edit ${initial.displayName}`} onClose={onClose}
      footer={<><Button kind="ghost" onClick={onClose}>Cancel</Button><Button kind="primary" onClick={submit}>{isNew ? 'Create group' : 'Save changes'}</Button></>}>
      <form onSubmit={(e) => { e.preventDefault(); submit() }} className="space-y-4">
        <Field label="Display name" help="What people see across APIwiz.">
          <TextInput ariaLabel="Display name" value={g.displayName} placeholder="Open Banking" error={show('displayName')}
            onChange={(v) => setG((d) => ({ ...d, displayName: v, name: nameTouched ? d.name : slug(v) }))} />
        </Field>
        <Field label="Name" help={isNew ? 'Unique ID, filled in from the display name.' : 'Unique ID used by APIs and policies.'}>
          <TextInput ariaLabel="Name" mono value={g.name} placeholder="open_banking" error={show('name')}
            onChange={(v) => { setNameTouched(true); setG((d) => ({ ...d, name: v })) }} />
        </Field>
        <Field label="Description">
          <textarea aria-label="Description" rows={3} value={g.description} onChange={(e) => setG((d) => ({ ...d, description: e.target.value }))} placeholder="Who belongs in this group?"
            className={`w-full resize-none rounded-[4px] border bg-surface-default-l1 px-2.5 py-1.5 text-interface-body-m-normal text-text-default-regular outline-none placeholder:text-text-default-disabled ${show('description') ? 'border-stroke-red-regular outline outline-1 outline-stroke-red-regular' : 'border-stroke-subsection focus:border-stroke-active focus:outline focus:outline-1 focus:outline-stroke-active'}`} />
          {show('description') && <p className="mt-1 text-interface-body-s-light text-text-color-red">{show('description')}</p>}
        </Field>
        <label className={`flex items-start gap-2.5 rounded-[4px] border border-stroke-subsection p-3 ${wasDefault ? 'bg-surface-default-l2' : 'cursor-pointer hover:bg-surface-hover-l1-hover'}`}>
          <input type="checkbox" checked={g.isDefault} disabled={wasDefault} onChange={(e) => setG((d) => ({ ...d, isDefault: e.target.checked }))} className="mt-0.5 h-4 w-4 accent-[var(--color-surface-default-action)]" />
          <span>
            <span className="block text-interface-body-m-heavy text-text-default-regular">Default group</span>
            <span className="block text-interface-body-s-light text-text-default-subdued">
              {wasDefault ? 'To change it, make another group the default.'
                : `New partners join it. Replaces ${existing.find((x) => x.isDefault)?.displayName ?? 'the current default'}.`}
            </span>
          </span>
        </label>
        <button type="submit" hidden />
      </form>
    </Dialog>
  )
}

function Field({ label, help, children }: { label: string; help?: string; children: ReactNode }) {
  return (
    <div>
      <span className="mb-1 flex items-center gap-1 text-interface-body-m-heavy text-text-default-regular">{label}<span className="text-text-color-red">*</span></span>
      {children}
      {help && <p className="mt-1 text-interface-body-s-light text-text-default-subdued">{help}</p>}
    </div>
  )
}

function Dialog({ title, children, footer, onClose }: { title: string; children: ReactNode; footer: ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-mds-gray-900/40 p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
      onKeyDown={(e) => { if (e.key === 'Escape') onClose() }}>
      <div role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-[480px] rounded-[6px] border border-stroke-section bg-surface-default-l1 shadow-e300">
        <header className="flex items-center justify-between border-b border-stroke-subsection px-4 py-3">
          <h3 className="text-interface-titles-l-heavy text-text-default-regular">{title}</h3>
          <IconBtn label="Close" onClick={onClose}><X size={16} /></IconBtn>
        </header>
        <div className="px-4 py-4">{children}</div>
        <footer className="flex justify-end gap-2 border-t border-stroke-subsection px-4 py-3">{footer}</footer>
      </div>
    </div>
  )
}

export function ProductsPage({ saved, onSave }: { saved: Product[]; onSave: (v: Product[], msg: string) => void }) {
  const [name, setName] = useState('')
  const [tried, setTried] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<Product | null>(null)
  const [q, setQ] = useState('')
  const [adding, setAdding] = useState(false)
  const shown = saved.filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()))
  const dupe = (n: string, id?: string) => saved.some((p) => p.id !== id && p.name.toLowerCase() === n.trim().toLowerCase())
  const err = !name.trim() ? (tried ? 'Enter a product name.' : null) : dupe(name) ? 'This product already exists.' : null
  const add = () => {
    setTried(true)
    if (!name.trim() || err) return
    onSave([...saved, { id: `r${Date.now()}`, name: name.trim() }], `${name.trim()} added`); setName(''); setTried(false); setAdding(false)
  }
  return (
    <>
      <Card title="Products" count={saved.length} desc="Assign APIs to these products."
        action={<><SearchBox placeholder="Search products" value={q} onChange={setQ} /><Button kind="primary" icon={<Plus size={16} />} onClick={() => setAdding(true)}>New product</Button></>}>
        {(adding || saved.length === 0) && (
          <form onSubmit={(e) => { e.preventDefault(); add() }} onKeyDown={(e) => { if (e.key === 'Escape') { setAdding(false); setName(''); setTried(false) } }}
            className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-start gap-2 py-3">
            <TextInput ariaLabel="Product name" value={name} onChange={setName} placeholder="Product name, like CreditCard" error={err} />
            {saved.length > 0 && <Button kind="ghost" onClick={() => { setAdding(false); setName(''); setTried(false) }}>Cancel</Button>}
            <Button kind="primary" type="submit">Add product</Button>
          </form>
        )}
        {saved.length > 0 && shown.length === 0 && <p className="py-6 text-center text-interface-body-m-normal text-text-default-subdued">No products match “{q}”.</p>}
        {shown.map((p) => (
          <div key={p.id} className="group flex min-h-11 items-center gap-2 py-1.5">
            {editId === p.id ? (
              <RenameInline value={p.name} validate={(v) => (!v.trim() ? 'Enter a product name.' : dupe(v, p.id) ? 'This product already exists.' : null)}
                onCancel={() => setEditId(null)} onSave={(v) => { onSave(saved.map((x) => (x.id === p.id ? { ...x, name: v } : x)), 'Product renamed'); setEditId(null) }} />
            ) : (
              <>
                <Package size={16} className="shrink-0 text-icon-subtle" />
                <span className="flex-1 truncate text-interface-body-m-normal text-text-default-regular">{p.name}</span>
                <span className="flex opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                  <IconBtn label={`Rename ${p.name}`} onClick={() => setEditId(p.id)}><PencilSimple size={15} /></IconBtn>
                  <IconBtn label={`Delete ${p.name}`} onClick={() => setDeleting(p)}><Trash size={15} className="text-text-color-red" /></IconBtn>
                </span>
              </>
            )}
          </div>
        ))}
      </Card>
      {deleting && (
        <Dialog title={`Delete ${deleting.name}?`} onClose={() => setDeleting(null)}
          footer={<><Button kind="ghost" onClick={() => setDeleting(null)}>Cancel</Button><Button kind="danger" icon={<Trash size={16} />} onClick={() => { onSave(saved.filter((x) => x.id !== deleting.id), `${deleting.name} deleted`); setDeleting(null) }}>Delete product</Button></>}>
          <p className="text-interface-body-m-normal text-text-default-subtle">APIs assigned to {deleting.name} will no longer have a product. This can't be undone.</p>
        </Dialog>
      )}
    </>
  )
}

function RenameInline({ value, validate, onSave, onCancel }: { value: string; validate: (v: string) => string | null; onSave: (v: string) => void; onCancel: () => void }) {
  const [v, setV] = useState(value)
  const err = validate(v)
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!err) onSave(v.trim()) }} onKeyDown={(e) => { if (e.key === 'Escape') onCancel() }} className="flex flex-1 items-start gap-1">
      <div className="flex-1"><TextInput ariaLabel="Product name" value={v} onChange={setV} error={err} /></div>
      <IconBtn label="Save name" onClick={() => { if (!err) onSave(v.trim()) }}><Check size={15} /></IconBtn>
      <IconBtn label="Cancel" onClick={onCancel}><X size={15} /></IconBtn>
    </form>
  )
}

function SearchBox({ placeholder, value, onChange }: { placeholder: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex h-[27px] w-56 items-center gap-2 rounded-[4px] border border-stroke-subsection bg-surface-default-ground px-2.5 focus-within:outline focus-within:outline-1 focus-within:outline-stroke-active">
      <MagnifyingGlass size={15} className="shrink-0 text-icon-subtle" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder}
        className="min-w-0 flex-1 bg-transparent text-interface-body-m-normal text-text-default-regular outline-none placeholder:text-text-default-disabled" />
      {value && <button aria-label="Clear search" onClick={() => onChange('')} className="text-icon-subtle"><X size={13} /></button>}
    </label>
  )
}

/* ── API Key (client credentials moved out of Workspace Config) ── */
export function ApiKeyPage() {
  return (
    <div className="space-y-5">
      <Card title="Client credentials" desc="Ingestion keys are tokens that authenticate the telemetry you send to APIwiz.">
        <Row label="Client ID" help="Identifies this workspace when another system calls APIwiz." flush>
          <div className="-ml-3 flex h-8 w-[calc(100%+12px)] items-center rounded-[4px] pl-3 pr-1 hover:bg-surface-default-underground">
            <span className="flex-1 truncate font-mono text-interface-body-s-normal text-text-default-subtle">{CLIENT_ID}</span>
            <span className="flex opacity-0 transition-opacity group-hover/row:opacity-100 group-focus-within/row:opacity-100"><CopyButton text={CLIENT_ID} /></span>
          </div>
        </Row>
        <Row label="Client secret" help="Sent with the Client ID to prove the call comes from you. Keep it private." flush>
          <SecretInput readOnly ariaLabel="Client secret" value={CLIENT_SECRET} />
        </Row>
      </Card>
    </div>
  )
}
