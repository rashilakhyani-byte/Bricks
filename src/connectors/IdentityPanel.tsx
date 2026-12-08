import { useRef, useState, type ReactNode } from 'react'
import { CaretDown, CaretRight, Check, CheckCircle, DownloadSimple, FileText, PencilSimple, ShieldCheck, UploadSimple, Warning, X } from '@phosphor-icons/react'
import { Button, EncryptedTag, InfoTip, Tag } from '../settings/ui'
import { BRAND_LOGOS } from './brandLogos'
import { Popover } from './Popover'
import { PROVIDERS, type ProviderId, SCOPES, type Scope, type ScopeCfg, type SsoConnection, type SsoSettings, configError, isSetUp, providerName } from './identity'

/* ──────────────────────────────────────────────────────────────
   Single Sign-On — replaces the four identity tiles (Azure AD, Ping
   Identity, Keycloak, Okta).
   1. Connection: provider + client ID/secret → Save connection →
      read-only rows with an edit (pencil) action.
   2. Once connected, Workspace and Devportal are collapsible sections
      (closed by default so both are visible). Each has its own Save,
      which needs a metadata file + valid SAML configuration; if not,
      a snackbar explains what's missing.
   ────────────────────────────────────────────────────────────── */

export function Logo({ id, size = 20 }: { id: ProviderId | null; size?: number }) {
  const l = id ? BRAND_LOGOS[id] : null
  return l
    ? <svg aria-hidden width={size} height={size} viewBox={`0 0 ${l.w} ${l.h}`} dangerouslySetInnerHTML={{ __html: l.body }} />
    : <ShieldCheck size={size} weight="duotone" className="text-text-color-blue" />
}

export const inputCls = (invalid?: boolean) =>
  `h-8 w-full rounded-none bg-surface-default-underground px-3 text-interface-body-m-normal text-text-default-regular outline-none placeholder:text-text-default-disabled focus:outline focus:outline-1 ${invalid ? 'outline outline-1 outline-stroke-red-regular' : 'focus:outline-stroke-active'}`

export function IdentityPanel({ conn, settings, onClose, onSaveConn, onSaveSettings, onBlocked }: {
  conn: SsoConnection
  settings: SsoSettings
  onClose: () => void
  onSaveConn: (c: SsoConnection, msg: string) => void
  onSaveSettings: (s: SsoSettings, msg: string) => void
  onBlocked: (msg: string) => void
}) {
  const [editing, setEditing] = useState(!conn)
  const [provider, setProvider] = useState<ProviderId | null>(conn?.provider ?? null)
  const [clientId, setClientId] = useState(conn?.clientId ?? '')
  const [secret, setSecret] = useState('')
  const [tried, setTried] = useState(false)

  const [draft, setDraft] = useState<SsoSettings>(settings)
  const setScope = (s: Scope, patch: Partial<ScopeCfg>) => setDraft((d) => ({ ...d, [s]: { ...d[s], ...patch } }))
  const [open, setOpen] = useState<Scope | null>(null)
  /* each section saves on its own; Save stays enabled and explains what's missing */
  const saveScope = (x: Scope) => {
    const c = draft[x]
    if (!c.metaFile) return onBlocked(`Add a metadata file to save ${scopeLabel(x)} sign-in.`)
    if (configError(c.config)) return onBlocked('Fix the SAML configuration errors before saving.')
    onSaveSettings({ ...settings, [x]: c }, `${scopeLabel(x)} sign-in saved`)
  }

  const errs = {
    provider: !provider ? 'Choose a provider.' : null,
    clientId: !clientId.trim() ? 'Enter the client ID.' : null,
    secret: !conn && !secret ? 'Enter the client secret.' : null,
  }
  const saveConn = () => {
    setTried(true)
    if (errs.provider || errs.clientId || errs.secret) return
    onSaveConn({ provider: provider!, clientId: clientId.trim(), secretLast4: secret ? secret.slice(-4) : conn!.secretLast4 }, conn ? 'Connection updated' : `${providerName(provider!)} connected`)
    setSecret(''); setTried(false); setEditing(false)
  }
  const cancelEdit = () => {
    if (!conn) return onClose()
    setProvider(conn.provider); setClientId(conn.clientId); setSecret(''); setTried(false); setEditing(false)
  }
  const help = provider ? PROVIDERS.find((p) => p.id === provider)! : null

  return (
    <aside className="flex w-[480px] shrink-0 flex-col border-l border-stroke-section bg-surface-default-l1" aria-label="Single Sign-On">
      {/* header */}
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-stroke-section pl-4 pr-2">
        <span className="flex min-w-0 items-center gap-2">
          <Logo id={conn?.provider ?? null} size={18} />
          <h2 className="truncate text-interface-titles-l-heavy text-text-default-regular">Single Sign-On</h2>
          {conn ? <Tag tone="green">Connected</Tag> : <Tag>Not connected</Tag>}
        </span>
        <button onClick={onClose} aria-label="Close panel" className="grid h-8 w-8 place-items-center rounded-[4px] text-icon-default hover:bg-surface-hover-l1-hover"><X size={16} /></button>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        {/* ── Connection ─────────────────────────────── */}
        {/* no container: heading, then the fields and CTAs sit straight in the panel as full-bleed rows split by 1px lines */}
        <div>
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-interface-body-m-heavy text-text-default-regular">Connection</h3>
              {editing && <p className="mt-0.5 text-interface-body-s-light text-text-default-subdued">Choose your identity provider and add the app credentials from it.</p>}
            </div>
            {!editing && conn && (
              <button onClick={() => setEditing(true)} aria-label="Edit connection" title="Edit connection"
                className="grid h-7 w-7 place-items-center rounded-[4px] text-icon-default hover:bg-surface-hover-l1-hover"><PencilSimple size={16} /></button>
            )}
          </div>
          <div className={`-mx-4 mt-3 border-t border-stroke-subsection px-4 ${editing ? '' : 'border-b'}`}>
          {editing ? (
            <>
              <Row label="Provider" required error={tried ? errs.provider : null}>
                <ProviderSelect value={provider} onChange={setProvider} invalid={tried && !!errs.provider} />
              </Row>
              <Row label="Client ID" required error={tried ? errs.clientId : null} help={help?.idHelp}>
                <input aria-label="Client ID" value={clientId} onChange={(e) => setClientId(e.target.value)} placeholder="e.g. 3f2a9c1e-…"
                  className={`${inputCls(tried && !!errs.clientId)} font-mono text-interface-body-s-normal placeholder:font-sans`} />
              </Row>
              <Row label="Client Secret" required={!conn} encrypted error={tried ? errs.secret : null}
                help={conn ? 'Leave empty to keep the current secret.' : help?.secretHelp}>
                <input aria-label="Client secret" type="password" autoComplete="off" value={secret} onChange={(e) => setSecret(e.target.value)}
                  placeholder={conn ? `••••••••${conn.secretLast4}` : 'Paste the client secret'}
                  className={`${inputCls(tried && !!errs.secret)} pr-24 font-mono text-interface-body-s-normal placeholder:font-sans`} />
              </Row>
              <div className="-mx-4 flex justify-end gap-2 border-t border-stroke-subsection px-4 py-3">
                <Button onClick={cancelEdit}>Cancel</Button>
                <Button kind="primary" onClick={saveConn}>{conn ? 'Save changes' : 'Save connection'}</Button>
              </div>
            </>
          ) : conn && (
            <>
              <Row plain label="Provider"><span className="flex h-9 items-center gap-2 text-interface-body-m-normal text-text-default-subtle"><Logo id={conn.provider} size={16} />{providerName(conn.provider)}</span></Row>
              <Row plain label="Client ID"><span className="flex h-9 items-center truncate font-mono text-interface-body-s-normal text-text-default-subtle">{conn.clientId}</span></Row>
              <Row plain label="Client Secret" encrypted><span className="flex h-9 items-center font-mono text-interface-body-s-normal text-text-default-subtle">••••••••{conn.secretLast4}</span></Row>
            </>
          )}
          </div>
        </div>

        {/* ── Workspace + Devportal: collapsible sections, each saves on its own ── */}
        {/* full-bleed rows under the connection: no boxes, just 1px lines; the connection's bottom line is the first divider */}
        {conn && !editing && <div className="-mx-4 !mt-0">{SCOPES.map((x) => {
          const isOpen = open === x.id
          const unsaved = JSON.stringify(draft[x.id]) !== JSON.stringify(settings[x.id])
          return (
            <section key={x.id} className="border-b border-stroke-subsection">
              {/* header: the row toggles the section; Save sits at the top while it's open */}
              <div className={`flex items-center gap-2 pr-4 hover:bg-surface-hover-l1-hover ${isOpen ? 'border-b border-stroke-subsection' : ''}`}>
                <button onClick={() => setOpen(isOpen ? null : x.id)} aria-expanded={isOpen}
                  className="flex min-w-0 flex-1 items-center gap-2 py-3 pl-4 text-left">
                  {isOpen ? <CaretDown size={14} className="text-icon-default" /> : <CaretRight size={14} className="text-icon-default" />}
                  <span className="flex-1 text-interface-body-m-heavy text-text-default-regular">{x.label}</span>
                  {unsaved && <span className="text-interface-body-s-light text-text-color-amber">Unsaved changes</span>}
                  {/* unsaved edits replace the Set up chip */}
                  {!unsaved && <ScopeStatus done={isSetUp(settings[x.id])} />}
                </button>
                {/* once saved, Save only comes back when this section has changes */}
                {isOpen && (unsaved || !isSetUp(settings[x.id])) && <Button kind="primary" size="small" onClick={() => saveScope(x.id)}>Save</Button>}
              </div>
              {isOpen && <div className="px-4 pb-3 pt-1"><ScopeBody label={x.label} cfg={draft[x.id]} onChange={(p) => setScope(x.id, p)} /></div>}
            </section>
          )
        })}</div>}

      </div>

    </aside>
  )
}

/* ── pieces ─────────────────────────────────────────────────── */
export function Section({ title, desc, status, action, flush, children }: { title: string; desc?: string; status?: ReactNode; action?: ReactNode; flush?: boolean; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-[8px] border border-stroke-section">
      <div className="flex items-center justify-between gap-3 border-b border-stroke-subsection px-4 py-3">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 text-interface-body-m-heavy text-text-default-regular">{title}{status}</h3>
          {desc && <p className="mt-0.5 text-interface-body-s-light text-text-default-subdued">{desc}</p>}
        </div>
        {action}
      </div>
      <div className={flush ? 'px-4' : 'px-4 pb-3 pt-1'}>{children}</div>
    </section>
  )
}

/* label left, field right, divider between rows (Slack connector style): the grey field fills the row height */
export function Row({ label, required, encrypted, help, error, plain, children }: { label: string; required?: boolean; encrypted?: boolean; help?: string; error?: string | null; plain?: boolean; children: ReactNode }) {
  return (
    <div className={`-mx-4 grid grid-cols-[144px_minmax(0,1fr)] gap-3 border-b border-stroke-subsection last:border-b-0 ${plain ? 'items-center bg-surface-table-readonly' : 'pt-2'}`}>
      <div className={`flex flex-col justify-center pl-4 ${plain ? 'min-h-9' : 'min-h-8'}`}>
        <span className="flex items-center gap-1 text-interface-body-m-heavy text-text-default-regular">
          <span>{label}{required && <span className="ml-0.5 text-text-color-red">*</span>}</span>
          {help && <InfoTip text={help} label={label} />}
        </span>
      </div>
      <div className={`flex min-w-0 flex-col ${plain ? 'justify-center' : 'justify-end'}`}>
        {encrypted ? (plain ? (
          <span className="flex items-center gap-2">{children}<EncryptedTag /></span>
        ) : (
          <span className="relative block">{children}<span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"><EncryptedTag /></span></span>
        )) : children}
        {error && <p className="pb-1.5 pt-1 text-interface-body-s-light text-text-color-red">{error}</p>}
      </div>
    </div>
  )
}


const scopeLabel = (x: Scope) => SCOPES.find((y) => y.id === x)!.label

function ScopeStatus({ done }: { done: boolean }) {
  return done
    ? <span className="inline-flex h-[23px] shrink-0 items-center gap-1 rounded-[4px] bg-surface-color-green-default-subtle px-2 text-interface-labels-xxs-normal leading-none text-text-color-success"><CheckCircle size={12} weight="fill" />Set up</span>
    : <span className="text-interface-body-s-light text-text-default-subdued">Not set up</span>
}

/* metadata file + SAML configuration for one scope */
function ScopeBody({ label, cfg, onChange }: { label: string; cfg: ScopeCfg; onChange: (p: Partial<ScopeCfg>) => void }) {
  const err = configError(cfg.config)
  const download = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([cfg.config], { type: 'application/json' }))
    a.download = `saml-config-${label.toLowerCase()}.json`; a.click(); URL.revokeObjectURL(a.href)
  }
  return (
    <>
      <div className="border-b border-stroke-subsection py-3">
        <p className="mb-2 flex items-center gap-1 text-interface-body-m-heavy text-text-default-regular">
          <span>Metadata File<span className="ml-0.5 text-text-color-red">*</span></span>
          <InfoTip label="Metadata File" text="The SAML metadata file exported from your identity provider." />
        </p>
        <MetaFile name={cfg.metaFile} onChange={(n) => onChange({ metaFile: n })} />
      </div>
      <div className="pt-2">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-interface-body-m-heavy text-text-default-regular">SAML Configuration</span>
          <button onClick={download} disabled={!!err} title="Download" aria-label={`Download ${label} configuration`}
            className="grid h-7 w-7 place-items-center rounded-[4px] text-icon-default hover:bg-surface-hover-l1-hover disabled:text-icon-disabled"><DownloadSimple size={15} /></button>
        </div>
        <CodeEditor value={cfg.config} onChange={(v) => onChange({ config: v })} invalid={!!err} label={`${label} SAML configuration`} />
        {err && <p className="mt-1 flex items-center gap-1 text-interface-body-s-light text-text-color-red"><Warning size={12} weight="fill" />{err}</p>}
      </div>
    </>
  )
}

function CodeEditor({ value, onChange, invalid, label }: { value: string; onChange: (v: string) => void; invalid?: boolean; label: string }) {
  const lines = value.split('\n').length
  return (
    <div className={`flex overflow-hidden rounded-[4px] bg-surface-default-underground focus-within:outline focus-within:outline-1 ${invalid ? 'outline outline-1 outline-stroke-red-regular' : 'focus-within:outline-stroke-active'}`}>
      <div aria-hidden className="select-none border-r border-stroke-subsection px-2 py-2 text-right font-mono text-interface-body-s-normal leading-5 text-text-default-disabled">
        {Array.from({ length: lines }, (_, i) => <div key={i}>{i + 1}</div>)}
      </div>
      <textarea aria-label={label} spellCheck={false} value={value} rows={lines} onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Tab') return
          e.preventDefault()
          const t = e.currentTarget, s = t.selectionStart
          onChange(value.slice(0, s) + '  ' + value.slice(t.selectionEnd))
          requestAnimationFrame(() => { t.selectionStart = t.selectionEnd = s + 2 })
        }}
        className="min-w-0 flex-1 resize-none whitespace-pre bg-transparent px-3 py-2 font-mono text-interface-body-s-normal leading-5 text-text-default-regular outline-none" />
    </div>
  )
}

function ProviderSelect({ value, onChange, invalid }: { value: ProviderId | null; onChange: (v: ProviderId) => void; invalid?: boolean }) {
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLButtonElement>(null)
  return (
    <>
      <button ref={anchor} type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open} aria-label="Identity provider"
        className={`${inputCls(invalid)} flex items-center gap-2 text-left ${open ? 'outline outline-1 outline-stroke-active' : ''}`}>
        {value ? <><Logo id={value} size={16} /><span className="flex-1 truncate">{providerName(value)}</span></>
          : <span className="flex-1 text-text-default-disabled">Select a provider</span>}
        <CaretDown size={14} className="text-icon-subtle" />
      </button>
      {open && (
        <Popover anchor={anchor} width="anchor" onClose={() => setOpen(false)}>
          <ul role="listbox" aria-label="Identity providers" className="p-1">
            {PROVIDERS.map((p) => (
              <li key={p.id}>
                <button role="option" aria-selected={value === p.id} onClick={() => { onChange(p.id); setOpen(false) }}
                  className={`flex h-9 w-full items-center gap-2.5 rounded-[3px] px-2 text-left text-interface-body-m-normal text-text-default-regular hover:bg-surface-hover-l1-hover ${value === p.id ? 'bg-surface-color-blue-default-subtle' : ''}`}>
                  <span className="grid h-6 w-6 place-items-center rounded-[4px] border border-stroke-subsection bg-surface-default-l1"><Logo id={p.id} size={16} /></span>
                  <span className="flex-1">{p.name}</span>
                  {value === p.id && <Check size={14} className="text-text-color-blue" />}
                </button>
              </li>
            ))}
          </ul>
        </Popover>
      )}
    </>
  )
}

function MetaFile({ name, onChange }: { name: string | null; onChange: (n: string | null) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const pick = <input ref={input} type="file" accept=".json,.xml" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) onChange(f.name); e.target.value = '' }} />
  return name ? (
    <div className="flex h-10 items-center gap-2 rounded-[4px] border border-stroke-subsection bg-surface-default-underground pl-3 pr-1">
      <FileText size={16} className="shrink-0 text-icon-default" />
      <span className="min-w-0 flex-1 truncate text-interface-body-s-normal text-text-default-regular">{name}</span>
      <button onClick={() => input.current?.click()} className="h-7 rounded-[4px] px-2 text-interface-labels-button text-text-default-subtle hover:bg-surface-hover-l1-hover">Replace</button>
      <button onClick={() => onChange(null)} aria-label="Remove metadata file" className="grid h-7 w-7 place-items-center rounded-[4px] text-icon-default hover:bg-surface-hover-l1-hover"><X size={14} /></button>
      {pick}
    </div>
  ) : (
    <>
      <button onClick={() => input.current?.click()}
        className="flex w-full flex-col items-center gap-1 rounded-[4px] border border-dashed border-stroke-field-border-default px-3 py-4 text-center hover:bg-surface-hover-l1-hover">
        <UploadSimple size={18} className="text-icon-default" />
        <span className="text-interface-body-s-normal text-text-default-regular">Upload metadata file</span>
        <span className="text-interface-body-s-light text-text-default-subdued">.xml or .json</span>
      </button>
      {pick}
    </>
  )
}
