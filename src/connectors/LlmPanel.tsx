import { useRef, useState } from 'react'
import { CaretDown, Check, CheckCircle, CircleNotch, PencilSimple, Sparkle, Warning, X } from '@phosphor-icons/react'
import { Button, Tag } from '../settings/ui'
import { BRAND_LOGOS } from './brandLogos'
import { LLM_PROVIDERS, type LlmProviderId } from './data'
import { Row, inputCls } from './IdentityPanel'
import { Popover } from './Popover'

/* ──────────────────────────────────────────────────────────────
   LLM connectors (OpenAI, Anthropic, Microsoft Foundry). Same form
   as the SSO panel: label left, grey MDS field right. The key is
   write-only: once saved only its last 4 characters show, and
   changing it means pasting a new one.
   ────────────────────────────────────────────────────────────── */

export type LlmConn = { last4: string; fields: Record<string, string> } | null
type Test = 'idle' | 'running' | 'ok' | 'fail'

export function LlmPanel({ provider, saved, onClose, onSave }: {
  provider: LlmProviderId
  saved: LlmConn
  onClose: () => void
  onSave: (c: LlmConn, msg: string) => void
}) {
  const p = LLM_PROVIDERS[provider]
  const blank = Object.fromEntries(p.fields.map((f) => [f.id, ''])) as Record<string, string>
  const [editing, setEditing] = useState(!saved)
  const [key, setKey] = useState('')
  const [vals, setVals] = useState<Record<string, string>>(saved?.fields ?? blank)
  const [tried, setTried] = useState(false)
  const [test, setTest] = useState<Test>('idle')
  const [confirmRemove, setConfirmRemove] = useState(false)

  const keyErr = !key ? (saved ? null : 'Enter an API key.') : !p.keyRe.test(key) ? p.keyError : null
  const fieldErr = (id: string) => {
    const f = p.fields.find((x) => x.id === id)!
    const noun = f.label.startsWith('API') ? f.label.replace('Version', 'version') : f.label.toLowerCase()
    const v = vals[id]?.trim() ?? ''
    if (!v) return f.kind === 'select' ? `Select a ${noun}.` : `Enter the ${noun}.`
    return f.pattern && !f.pattern.re.test(v) ? f.pattern.error : null
  }
  const hasErr = !!keyErr || p.fields.some((f) => fieldErr(f.id))

  const runTest = () => { setTest('running'); setTimeout(() => setTest(hasErr ? 'fail' : 'ok'), 900) }
  const save = () => {
    setTried(true)
    if (hasErr) return
    onSave({ last4: key ? key.slice(-4) : saved!.last4, fields: vals }, saved ? `${p.name} connection updated` : `${p.name} connected`)
    setKey(''); setTried(false); setTest('idle'); setEditing(false)
  }
  const cancel = () => {
    if (!saved) return onClose()
    setKey(''); setVals(saved.fields); setTried(false); setTest('idle'); setEditing(false)
  }
  const logo = BRAND_LOGOS[provider]
  const label = (id: string, v: string) => p.fields.find((f) => f.id === id)!.options?.find((o) => o.value === v)?.label ?? v

  return (
    <aside className="flex w-[480px] shrink-0 flex-col border-l border-stroke-section bg-surface-default-l1" aria-label={p.name}>
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-stroke-section pl-4 pr-2">
        <span className="flex min-w-0 items-center gap-2">
          {logo && <svg aria-hidden width={18} height={18} viewBox={`0 0 ${logo.w} ${logo.h}`} dangerouslySetInnerHTML={{ __html: logo.body }} />}
          <h2 className="truncate text-interface-titles-l-heavy text-text-default-regular">{p.name}</h2>
          {saved ? <Tag tone="green">Connected</Tag> : <Tag>Not connected</Tag>}
        </span>
        <button onClick={onClose} aria-label="Close panel" className="grid h-8 w-8 place-items-center rounded-[4px] text-icon-default hover:bg-surface-hover-l1-hover"><X size={16} /></button>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        <div>
          <p className="text-interface-body-m-normal font-normal text-text-default-subtle">Powers spec generation, AI Assist and test suggestions.</p>
          {editing && <p className="mt-1 text-interface-body-s-light text-text-default-subdued">{p.keyHelp}</p>}
        </div>

        {/* fields sit straight in the panel: full-bleed rows split by 1px lines, no container */}
        <div className={`-mx-4 border-t border-stroke-subsection px-4 ${editing ? '' : 'border-b'}`}>
          {editing ? (
            <>
              <Row label="API Key" required={!saved} encrypted error={tried || key ? keyErr : null}
                help={saved ? 'Leave empty to keep the current key.' : undefined}>
                <input aria-label={`${p.name} API key`} type="password" autoComplete="off" value={key} autoFocus={!!saved}
                  onChange={(e) => { setKey(e.target.value.trim()); setTest('idle') }}
                  placeholder={saved ? `••••••••${saved.last4}` : p.keyPlaceholder}
                  className={`${inputCls((tried || !!key) && !!keyErr)} pr-24 font-mono text-interface-body-s-normal placeholder:font-sans`} />
              </Row>
              {p.fields.map((f) => (
                <Row key={f.id} label={f.label} required help={f.help} error={tried ? fieldErr(f.id) : null}>
                  {f.kind === 'select' ? (
                    <FieldSelect ariaLabel={`${p.name} ${f.label}`} value={vals[f.id]} options={f.options!} invalid={tried && !!fieldErr(f.id)}
                      onChange={(v) => { setVals((x) => ({ ...x, [f.id]: v })); setTest('idle') }} />
                  ) : (
                    <input aria-label={`${p.name} ${f.label}`} value={vals[f.id]} placeholder={f.placeholder}
                      onChange={(e) => { setVals((x) => ({ ...x, [f.id]: e.target.value })); setTest('idle') }}
                      className={`${inputCls(tried && !!fieldErr(f.id))} ${f.mono ? 'font-mono text-interface-body-s-normal placeholder:font-sans' : ''}`} />
                  )}
                </Row>
              ))}
              <div className="-mx-4 flex items-center gap-2 border-t border-stroke-subsection px-4 py-3">
                <Button icon={test === 'running' ? <CircleNotch size={16} className="animate-spin" /> : <Sparkle size={16} />}
                  onClick={runTest} disabled={test === 'running'}>Test connection</Button>
                {test === 'ok' && <span className="flex items-center gap-1.5 text-interface-body-s-normal text-text-color-success"><CheckCircle size={14} weight="fill" /> Works</span>}
                {test === 'fail' && <span className="flex items-center gap-1.5 text-interface-body-s-normal text-text-color-red"><Warning size={14} weight="fill" /> Check the fields</span>}
                <span className="flex-1" />
                <Button onClick={cancel}>Cancel</Button>
                <Button kind="primary" onClick={save}>{saved ? 'Save changes' : 'Connect'}</Button>
              </div>
            </>
          ) : saved && (
            <>
              <Row plain label="API Key" encrypted><span className="flex h-9 items-center font-mono text-interface-body-s-normal text-text-default-subtle">••••••••{saved.last4}</span></Row>
              {p.fields.map((f) => (
                <Row key={f.id} plain label={f.label}>
                  <span className={`flex h-9 items-center truncate text-text-default-subtle ${f.mono ? 'font-mono text-interface-body-s-normal' : 'text-interface-body-m-normal'}`}>{label(f.id, saved.fields[f.id])}</span>
                </Row>
              ))}
            </>
          )}
        </div>

        {saved && !editing && (
          confirmRemove ? (
            <div className="flex items-start gap-2 rounded-[4px] border border-stroke-red-subtle bg-surface-color-red-default-subtle p-2.5">
              <Warning size={16} className="mt-0.5 shrink-0 text-text-color-red" />
              <div className="flex-1">
                <p className="text-interface-body-s-normal text-text-default-regular">Disconnect {p.name}? AI features that use it stop until it's connected again.</p>
                <div className="mt-2 flex gap-2">
                  <Button kind="danger" onClick={() => { onSave(null, `${p.name} disconnected`); setConfirmRemove(false); setVals(blank); setEditing(true) }}>Disconnect</Button>
                  <Button kind="ghost" onClick={() => setConfirmRemove(false)}>Keep it</Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button icon={<PencilSimple size={16} />} onClick={() => setEditing(true)}>Edit</Button>
              <span className="flex-1" />
              <Button kind="danger" onClick={() => setConfirmRemove(true)}>Disconnect</Button>
            </div>
          )
        )}
      </div>
    </aside>
  )
}

/* grey MDS field with a dropdown list that always opens below */
function FieldSelect({ value, onChange, options, ariaLabel, invalid }: {
  value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; ariaLabel: string; invalid?: boolean
}) {
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLButtonElement>(null)
  const current = options.find((o) => o.value === value)
  return (
    <>
      <button ref={anchor} type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open} aria-label={ariaLabel}
        className={`${inputCls(invalid)} flex items-center gap-2 text-left ${open ? 'outline outline-1 outline-stroke-active' : ''}`}>
        <span className={`flex-1 truncate ${current ? '' : 'text-text-default-disabled'}`}>{current?.label ?? 'Select a model'}</span>
        <CaretDown size={14} className="text-icon-subtle" />
      </button>
      {open && (
        <Popover anchor={anchor} width="anchor" onClose={() => setOpen(false)}>
          <ul role="listbox" aria-label={ariaLabel} className="p-1">
            {options.map((o) => (
              <li key={o.value}>
                <button type="button" role="option" aria-selected={value === o.value} onClick={() => { onChange(o.value); setOpen(false); anchor.current?.focus() }}
                  className={`flex h-8 w-full items-center gap-2 rounded-[3px] px-2 text-left text-interface-body-m-normal text-text-default-regular hover:bg-surface-hover-l1-hover ${value === o.value ? 'bg-surface-color-blue-default-subtle' : ''}`}>
                  <span className="flex-1 truncate">{o.label}</span>
                  {value === o.value && <Check size={14} className="text-text-color-blue" />}
                </button>
              </li>
            ))}
          </ul>
        </Popover>
      )}
    </>
  )
}
