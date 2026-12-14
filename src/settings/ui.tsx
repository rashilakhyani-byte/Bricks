import { type BtnKind, type BtnSize, btnClass } from './button'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Popover } from '../connectors/Popover'
import { CaretDown, Check, Copy, Eye, EyeSlash, Info, LockSimple } from '@phosphor-icons/react'

/* ──────────────────────────────────────────────────────────────
   Settings primitives — all MDS semantic tokens + text styles.
   Card + Row mirror the existing Profile page (label left, value
   right, header strip on top) so new pages feel native.
   ────────────────────────────────────────────────────────────── */

export function Card({ id, title, count, desc, action, children }: { id?: string; title: string; count?: number; desc?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-4 rounded-[8px] border border-stroke-subsection bg-surface-default-ground">
      {/* header strip like the preprod Profile card: tinted, with the description as one line of subtext */}
      <header className="flex min-h-11 items-center justify-between gap-4 rounded-t-[8px] border-b border-stroke-subsection bg-surface-default-l2 px-4 py-2.5">
        <div className="min-w-0">
          <span className="flex items-center gap-2">
            <h3 className="text-interface-titles-l-normal text-text-default-regular">{title}</h3>
            {count !== undefined && <Tag>{count}</Tag>}
          </span>
          {desc && <p className="mt-1 truncate text-interface-body-s-light text-text-default-subdued" title={desc}>{desc}</p>}
        </div>
        {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
      </header>
      <div className="divide-y divide-stroke-subsection px-4">{children}</div>
    </section>
  )
}

/* fields inside a Row use the plain row style; fields outside one (dialogs) keep the bordered box */
const RowCtx = createContext<{ inRow: boolean; encrypted: boolean }>({ inRow: false, encrypted: false })

/* label left with an info tooltip that shows on row hover, value right; dividers inset like the Profile card.
   `flush` rows end on the field; `stack` puts the label on top and the content (e.g. a table) full width below */
export function Row({ label, help, required, encrypted, flush, stack, indent, children }: {
  label: string; help?: ReactNode; required?: boolean; encrypted?: boolean; flush?: boolean; stack?: boolean; indent?: boolean; children: ReactNode
}) {
  const body = <RowCtx.Provider value={{ inRow: true, encrypted: !!encrypted }}>{children}</RowCtx.Provider>
  if (stack) return (
    <div className="group/row py-1.5 pb-3">
      <div className="flex min-h-8 items-center gap-1 text-interface-body-m-heavy text-text-default-regular">
        <span>{label}</span>{help && <InfoTip label={label} text={help} reveal />}
      </div>
      <div className="mt-1">{body}</div>
    </div>
  )
  return (
    <div className={`group/row grid gap-8 py-1.5 ${indent ? 'grid-cols-[calc(min(208px,38%)-20px)_minmax(0,1fr)]' : 'grid-cols-[min(208px,38%)_minmax(0,1fr)]'} ${flush ? '' : 'pb-2.5'}`}>
      <div className={`flex min-h-8 items-center gap-1 self-start text-text-default-regular ${indent ? 'text-interface-body-m-normal' : 'text-interface-body-m-heavy'}`}>
        <span>{label}{required && <span className="ml-0.5 text-text-color-red">*</span>}</span>
        {help && <InfoTip label={label} text={help} reveal />}
      </div>
      <div className="min-w-0">{body}</div>
    </div>
  )
}

/* child settings of the row above (e.g. OTP fields under Two-factor): indented 20px on a guide line,
   value column stays aligned with the other rows (pair with <Row indent>) */
export function SubRows({ children }: { children: ReactNode }) {
  return (
    <div className="relative mb-2 ml-1.5 divide-y divide-stroke-subsection pl-[14px]">{children}</div>
  )
}

export const EncryptedTag = () => (
  /* chip, like the grey Tag: L2 fill, subsection stroke, 3px radius */
  <span className="inline-flex h-5 shrink-0 items-center gap-1 rounded-[3px] border border-stroke-subsection bg-surface-default-l2 px-1.5 text-interface-labels-xxs-normal text-text-default-subtle"><LockSimple size={11} />Encrypted</span>
)

/* info icon beside a label; MDS ToolTip (dark bubble, 8/12 padding, 2px radius, static white Body/M, arrow) on hover or focus */
/* opens above by default; flips below when the scroll container's top edge would clip it */
export function InfoTip({ text, label, reveal }: { text: ReactNode; label: string; reveal?: boolean }) {
  const wrap = useRef<HTMLSpanElement>(null)
  const tip = useRef<HTMLSpanElement>(null)
  const [below, setBelow] = useState(false)
  const place = () => {
    const w = wrap.current, t = tip.current
    if (!w || !t) return
    let p = w.parentElement
    while (p && p !== document.body && !/(auto|scroll|hidden)/.test(getComputedStyle(p).overflowY)) p = p.parentElement
    const top = p && p !== document.body ? p.getBoundingClientRect().top : 0
    setBelow(w.getBoundingClientRect().top - t.offsetHeight - 8 < top)
  }
  return (
    <span ref={wrap} className="group relative inline-flex" onMouseEnter={place} onFocus={place}>
      <button type="button" aria-label={`About ${label}`} className={`${reveal ? 'opacity-0 transition-opacity group-hover/row:opacity-100 group-focus-within/row:opacity-100 focus-visible:opacity-100' : ''} grid h-4 w-4 place-items-center rounded-full text-icon-subtle hover:text-icon-default focus-visible:outline focus-visible:outline-1 focus-visible:outline-stroke-active`}>
        <Info size={14} />
      </button>
      <span ref={tip} role="tooltip"
        className={`pointer-events-none invisible absolute -left-3 z-30 w-max max-w-72 rounded-[2px] bg-surface-tooltip px-3 py-2 text-interface-body-m-normal font-normal text-text-default-static opacity-0 transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100 ${below ? 'top-full mt-2' : 'bottom-full mb-2'}`}>
        {text}
        <span aria-hidden className={`absolute left-[14px] h-0 w-0 border-x-[5px] border-x-transparent ${below ? 'bottom-full border-b-[4px] border-b-surface-tooltip' : 'top-full border-t-[4px] border-t-surface-tooltip'}`} />
      </span>
    </span>
  )
}

const TAG_TONE = {
  blue: 'bg-surface-color-blue-default-subtle text-text-color-blue',
  green: 'bg-surface-color-green-default-subtle text-text-color-success',
  gray: 'bg-surface-default-l2 text-text-default-subtle border border-stroke-subsection',
  amber: 'bg-surface-color-amber-default-subtle text-text-color-amber',
  red: 'bg-surface-color-red-default-subtle text-text-color-red',
  purple: 'bg-surface-color-purple-default-subtle text-text-color-purple',
}
export function Tag({ tone = 'gray', children }: { tone?: keyof typeof TAG_TONE; children: ReactNode }) {
  return <span className={`inline-flex h-5 shrink-0 items-center rounded-[3px] px-1.5 text-interface-labels-xxs-normal ${TAG_TONE[tone]}`}>{children}</span>
}

const boxField = 'flex h-[27px] w-full items-center rounded-[4px] border border-stroke-subsection bg-surface-default-l1 focus-within:border-stroke-active focus-within:outline focus-within:outline-1 focus-within:outline-stroke-active'
const boxError = 'flex h-[27px] w-full items-center rounded-[4px] border border-stroke-red-regular bg-surface-default-l1 outline outline-1 outline-stroke-red-regular'
/* plain like the Profile card's values: no fill until hover, outline on focus; text lines up with the column */
const rowField = 'flex h-8 -ml-3 w-[calc(100%+12px)] rounded-[4px] items-center hover:bg-surface-default-underground focus-within:bg-surface-default-underground focus-within:outline focus-within:outline-1 focus-within:-outline-offset-1 focus-within:outline-stroke-active'
const rowError = 'flex h-8 -ml-3 w-[calc(100%+12px)] rounded-[4px] items-center outline outline-1 -outline-offset-1 outline-stroke-red-regular'
function useField() {
  const { inRow, encrypted } = useContext(RowCtx)
  return inRow
    ? { inRow, encrypted, field: rowField, fieldError: rowError, pad: 'px-3', padL: 'pl-3' }
    : { inRow, encrypted, field: boxField, fieldError: boxError, pad: 'px-2.5', padL: 'pl-2.5' }
}

export function TextInput({ value, onChange, placeholder, mono, secondary, suffix, error, disabled, type = 'text', ariaLabel, tip }: {
  value: string; onChange: (v: string) => void; placeholder?: string; mono?: boolean; secondary?: boolean; suffix?: ReactNode; error?: string | null; disabled?: boolean; type?: string; ariaLabel?: string
  /* show the full value in a tooltip on hover when it's cut off */
  tip?: boolean
}) {
  const { inRow, field, fieldError, pad, padL } = useField()
  const input = useRef<HTMLInputElement>(null)
  const [cut, setCut] = useState(false)
  const check = () => { const el = input.current; setCut(!!el && el.scrollWidth > el.clientWidth) }
  return (
    <div className={tip ? 'group/tip relative' : ''} onMouseEnter={tip ? check : undefined}>
      <label className={`${error ? fieldError : field} ${disabled ? 'opacity-60' : ''}`}>
        <input ref={input} value={value} type={type} disabled={disabled} aria-label={ariaLabel} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
          className={`h-full min-w-0 flex-1 bg-transparent ${pad} text-ellipsis outline-none placeholder:text-text-default-disabled ${secondary ? 'text-text-default-subdued' : 'text-text-default-regular'} ${mono ? 'font-mono text-interface-body-s-normal' : secondary ? 'text-interface-body-s-normal' : 'text-interface-body-m-normal'}`} />
        {suffix && <span className="shrink-0 pr-2.5 text-interface-body-s-normal text-text-default-subdued">{suffix}</span>}
      </label>
      {tip && cut && value && (
        <span role="tooltip"
          className="pointer-events-none invisible absolute left-0 top-full z-30 mt-1 w-max max-w-72 whitespace-normal break-words rounded-[2px] bg-surface-tooltip px-3 py-2 text-interface-body-m-normal font-normal text-text-default-static opacity-0 transition-opacity group-hover/tip:visible group-hover/tip:opacity-100 group-focus-within/tip:!invisible">
          {value}
          <span aria-hidden className="absolute bottom-full left-[14px] h-0 w-0 border-x-[5px] border-b-[4px] border-x-transparent border-b-surface-tooltip" />
        </span>
      )}
      {error && <p className={`mt-1 text-interface-body-s-light text-text-color-red ${inRow ? `pb-1.5 ${padL}` : ''}`}>{error}</p>}
    </div>
  )
}

export function NumberInput({ value, onChange, min, max, suffix, ariaLabel }: { value: number; onChange: (v: number) => void; min: number; max: number; suffix: string; ariaLabel: string }) {
  const [text, setText] = useState(String(value))
  const n = Number(text)
  const err = text === '' || !Number.isFinite(n) || n < min || n > max ? `Enter a number from ${min} to ${max}.` : null
  const { inRow } = useField()
  return (
    <div className={inRow ? '' : 'max-w-[220px]'}>
      <TextInput ariaLabel={ariaLabel} value={text} suffix={suffix} error={err}
        onChange={(v) => { const c = v.replace(/[^0-9]/g, '').slice(0, 5); setText(c); const x = Number(c); if (c !== '' && x >= min && x <= max) onChange(x) }} />
    </div>
  )
}

export function Select<T extends string>({ value, onChange, options, disabled, ariaLabel, placeholder, menuWidth }: {
  value: T | ''; onChange: (v: T) => void; options: { value: T; label: string; desc?: string }[]; disabled?: boolean; ariaLabel: string; placeholder?: string
  /* minimum width of the open list, e.g. when options carry a description */
  menuWidth?: number
}) {
  const { inRow, field, padL } = useField()
  /* in a row the dropdown hugs its value so the caret sits right after it */
  const hug = inRow
  const box = hug ? field.replace('flex h-8 -ml-3 w-[calc(100%+12px)]', 'inline-flex h-8 -ml-3 max-w-[calc(100%+12px)]') : field
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLButtonElement>(null)
  const current = options.find((o) => o.value === value)
  /* custom list instead of the native <select>, so the menu always drops below the field (macOS centres native menus on the value) */
  return (
    <>
      <button ref={anchor} type="button" disabled={disabled} onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open} aria-label={ariaLabel}
        className={`${box} gap-2 text-left disabled:cursor-not-allowed ${disabled ? 'opacity-60' : ''} ${padL} pr-2.5 ${open ? 'outline outline-1 -outline-offset-1 outline-stroke-active' : ''}`}>
        <span className={`min-w-0 ${hug ? '' : 'flex-1'} truncate text-interface-body-m-normal ${current ? 'text-text-default-regular' : 'text-text-default-disabled'}`}>{current?.label ?? placeholder ?? 'Select'}</span>
        <CaretDown size={14} className={`shrink-0 text-icon-subtle transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <Popover anchor={anchor} width="anchor" minWidth={menuWidth ?? (hug ? 200 : 0)} onClose={() => setOpen(false)}>
          <ul role="listbox" aria-label={ariaLabel} className="p-1">
            {options.map((o) => (
              <li key={o.value}>
                <button type="button" role="option" aria-selected={value === o.value} onClick={() => { onChange(o.value); setOpen(false); anchor.current?.focus() }}
                  className={`flex w-full items-center gap-2 rounded-[3px] px-2 text-left text-interface-body-m-normal text-text-default-regular hover:bg-surface-hover-l1-hover ${o.desc ? 'py-1.5' : 'h-8'} ${value === o.value ? 'bg-surface-color-blue-default-subtle' : ''}`}>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{o.label}</span>
                    {o.desc && <span className="block text-interface-body-s-light text-text-default-subdued">{o.desc}</span>}
                  </span>
                  {value === o.value && <Check size={14} className="shrink-0 text-text-color-blue" />}
                </button>
              </li>
            ))}
          </ul>
        </Popover>
      )}
    </>
  )
}

/* period dropdown where "Custom" turns the value itself into a number field, so the cell
   always reads "<n> days ⌄" — same shape as a preset, no second line */
export function PeriodSelect({ value, onChange, presets, min, max, ariaLabel, unit = 'days' }: {
  value: { kind: 'preset' | 'custom'; days: number } | null
  onChange: (v: { kind: 'preset' | 'custom'; days: number }) => void
  presets: number[]; min: number; max: number; ariaLabel: string; unit?: string
}) {
  const { padL } = useField()
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLDivElement>(null)
  const num = useRef<HTMLInputElement>(null)
  const custom = value?.kind === 'custom'
  const [text, setText] = useState(String(value?.days ?? ''))
  useEffect(() => { if (custom) setText(String(value!.days)) }, [custom]) // eslint-disable-line react-hooks/exhaustive-deps
  const n = Number(text)
  const err = custom && (text === '' || n < min || n > max) ? `Enter a number from ${min} to ${max}.` : null
  const opts = [...presets.map((d) => ({ key: String(d), label: `${d} ${unit}` })), { key: 'custom', label: 'Custom' }]
  const sel = !value ? '' : custom ? 'custom' : String(value.days)
  const choose = (k: string) => {
    setOpen(false)
    if (k !== 'custom') return onChange({ kind: 'preset', days: Number(k) })
    const d = value?.days ?? 45
    setText(String(d)); onChange({ kind: 'custom', days: d })
    setTimeout(() => { num.current?.focus(); num.current?.select() })
  }
  const box = `-ml-3 inline-flex h-8 max-w-[calc(100%+12px)] items-center gap-2 rounded-[4px] ${padL} pr-2.5 hover:bg-surface-default-underground ${err ? 'outline outline-1 -outline-offset-1 outline-stroke-red-regular' : open ? 'outline outline-1 -outline-offset-1 outline-stroke-active' : 'focus-within:bg-surface-default-underground focus-within:outline focus-within:outline-1 focus-within:-outline-offset-1 focus-within:outline-stroke-active'}`
  return (
    <div>
      <div ref={anchor} className={box}>
        {custom ? (
          <label className="flex min-w-0 items-center gap-1 text-interface-body-m-normal text-text-default-regular">
            <input ref={num} aria-label={ariaLabel} inputMode="numeric" value={text} style={{ width: `${Math.max(text.length, 1)}ch` }}
              onChange={(e) => { const c = e.target.value.replace(/[^0-9]/g, '').slice(0, 4); setText(c); const x = Number(c); if (c !== '' && x >= min && x <= max) onChange({ kind: 'custom', days: x }) }}
              className="min-w-0 bg-transparent outline-none" />
            <span>{unit}</span>
          </label>
        ) : (
          <button type="button" onClick={() => setOpen((o) => !o)} aria-label={ariaLabel} aria-haspopup="listbox" aria-expanded={open}
            className={`min-w-0 truncate text-left text-interface-body-m-normal ${value ? 'text-text-default-regular' : 'text-text-default-disabled'}`}>
            {value ? `${value.days} ${unit}` : 'Select a period'}
          </button>
        )}
        <button type="button" onClick={() => setOpen((o) => !o)} aria-label={`${ariaLabel} options`} aria-haspopup="listbox" aria-expanded={open}
          className="grid shrink-0 place-items-center text-icon-subtle">
          <CaretDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>
      {err && <p className="mt-1 pb-1.5 text-interface-body-s-light text-text-color-red">{err}</p>}
      {open && (
        <Popover anchor={anchor} width="anchor" minWidth={200} onClose={() => setOpen(false)}>
          <ul role="listbox" aria-label={ariaLabel} className="p-1">
            {opts.map((o) => (
              <li key={o.key}>
                <button type="button" role="option" aria-selected={sel === o.key} onClick={() => choose(o.key)}
                  className={`flex h-8 w-full items-center gap-2 rounded-[3px] px-2 text-left text-interface-body-m-normal text-text-default-regular hover:bg-surface-hover-l1-hover ${sel === o.key ? 'bg-surface-color-blue-default-subtle' : ''}`}>
                  <span className="min-w-0 flex-1 truncate">{o.label}</span>
                  {sel === o.key && <Check size={14} className="shrink-0 text-text-color-blue" />}
                </button>
              </li>
            ))}
          </ul>
        </Popover>
      )}
    </div>
  )
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className="inline-flex h-8 items-center gap-2 text-interface-body-m-normal text-text-default-subtle">
      <span className={`relative h-5 w-9 rounded-full transition-colors ${checked ? 'bg-surface-default-action' : 'bg-surface-hover-l2-hover border border-stroke-section'}`}>
        <span className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-surface-default-l1 shadow-e100 transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`} />
      </span>
      {checked ? 'On' : 'Off'}
    </button>
  )
}

export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false)
  return (
    <button aria-label="Copy" title="Copy" onClick={() => { navigator.clipboard?.writeText(text).catch(() => {}); setDone(true); setTimeout(() => setDone(false), 1400) }}
      className="grid h-7 w-7 shrink-0 place-items-center rounded-[3px] text-icon-default hover:bg-surface-hover-l1-hover">
      {done ? <Check size={15} className="text-text-color-success" /> : <Copy size={15} />}
    </button>
  )
}

export function SecretInput({ value, onChange, placeholder, readOnly, ariaLabel, extra }: { value: string; onChange?: (v: string) => void; placeholder?: string; readOnly?: boolean; ariaLabel: string; extra?: ReactNode }) {
  const [show, setShow] = useState(false)
  const { inRow, encrypted, field, pad } = useField()
  return (
    <label className={`${field} ${readOnly && !inRow ? 'bg-surface-default-l2' : ''}`}>
      <input aria-label={ariaLabel} type={show ? 'text' : 'password'} value={value} readOnly={readOnly} placeholder={placeholder} autoComplete="off"
        onChange={(e) => onChange?.(e.target.value)}
        className={`h-full min-w-0 flex-1 bg-transparent font-mono text-interface-body-s-normal outline-none placeholder:font-sans placeholder:text-text-default-disabled ${pad} ${readOnly && inRow ? 'text-text-default-subtle' : 'text-text-default-regular'}`} />
      {/* read-only values in a Row show their actions only while the row is hovered or focused; the Encrypted chip sits at the far right after them */}
      <span className={`flex shrink-0 items-center ${inRow && readOnly ? 'opacity-0 transition-opacity group-hover/row:opacity-100 group-focus-within/row:opacity-100' : ''}`}>
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide' : 'Show'} className="grid h-7 w-7 shrink-0 place-items-center rounded-[3px] text-icon-default hover:bg-surface-hover-l1-hover">
          {show ? <EyeSlash size={15} /> : <Eye size={15} />}
        </button>
        {value && <CopyButton text={value} />}
        {extra}
      </span>
      {encrypted && <span className="pl-1.5 pr-1"><EncryptedTag /></span>}
      <span className="w-0.5" />
    </label>
  )
}

/* MDS Button — classes live in ./button so connectors can share them. 'ghost' = MDS invisible. */
export function Button({ kind = 'secondary', size = 'medium', icon, children, onClick, disabled, type = 'button' }: {
  kind?: BtnKind | 'ghost'; size?: BtnSize; icon?: ReactNode; children: ReactNode; onClick?: () => void; disabled?: boolean; type?: 'button' | 'submit'
}) {
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={btnClass(kind === 'ghost' ? 'invisible' : kind, size)}>
      {icon}{children}
    </button>
  )
}

/* Unsaved-changes actions, shown at the top right of the page header (portal into #page-actions) */
/* `inline` renders it in place (e.g. on the tab strip) instead of in the page header */
export function SaveBar({ count, onDiscard, onSave, disabled, inline }: { count: number; onDiscard: () => void; onSave: () => void; disabled?: boolean; inline?: boolean }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  useEffect(() => { setSlot(document.getElementById('page-actions')) }, [])
  if (!count || (!inline && !slot)) return null
  const bar = (
    <span className="flex shrink-0 items-center gap-3 whitespace-nowrap">
      <span className="flex items-center gap-2 whitespace-nowrap text-interface-body-s-light text-text-default-subdued">
        <span className="h-2 w-2 rounded-full bg-surface-default-action" />
        {count} unsaved change{count === 1 ? '' : 's'}
      </span>
      <span className="flex gap-2">
        <Button onClick={onDiscard}>Discard</Button>
        <Button kind="primary" onClick={onSave} disabled={disabled}>Save changes</Button>
      </span>
    </span>
  )
  return inline ? bar : createPortal(bar, slot!)
}

/* Simple draft/saved helper — count of changed top-level keys */
export function useDraft<T extends Record<string, unknown>>(saved: T) {
  const [draft, setDraft] = useState<T>(saved)
  const changed = (Object.keys(saved) as (keyof T)[]).filter((k) => JSON.stringify(saved[k]) !== JSON.stringify(draft[k]))
  const set = <K extends keyof T>(k: K, v: T[K]) => setDraft((d) => ({ ...d, [k]: v }))
  return { draft, set, changed, reset: () => setDraft(saved), setDraft }
}

/* render children into a slot in the page chrome (e.g. #page-tabs under the header) */
export function Slot({ id, children }: { id: string; children: ReactNode }) {
  const [el, setEl] = useState<HTMLElement | null>(null)
  useEffect(() => { setEl(document.getElementById(id)) }, [id])
  return el ? createPortal(children, el) : null
}

/* MDS simple tabs: text tabs on a strip, active one blue with a 2px underline.
   A dot flags a tab with unsaved changes (blue) or a field that needs fixing (red). */
export function PageTabs<T extends string>({ tabs, value, onChange, actions }: {
  tabs: { id: T; label: string; dot?: 'changed' | 'error' }[]; value: T; onChange: (v: T) => void; actions?: ReactNode
}) {
  return (
    <div className="flex min-h-12 items-center gap-4 border-b border-stroke-section bg-surface-default-l1 pl-2 pr-4">
    <div role="tablist" className="flex gap-1 self-stretch">
      {tabs.map((t) => {
        const on = t.id === value
        return (
          <button key={t.id} role="tab" aria-selected={on} onClick={() => onChange(t.id)}
            className={`relative flex items-center gap-1.5 px-3 text-interface-body-m-normal ${on ? 'text-text-color-blue' : 'text-text-default-subtle hover:text-text-default-regular'}`}>
            {t.label}
            {t.dot && <span title={t.dot === 'error' ? 'Needs fixing' : 'Unsaved changes'}
              className={`h-1.5 w-1.5 rounded-full ${t.dot === 'error' ? 'bg-surface-color-red-default-regular' : 'bg-surface-default-action'}`} />}
            {on && <span className="absolute inset-x-0 bottom-0 h-[2px] bg-surface-default-action" />}
          </button>
        )
      })}
    </div>
    {actions && <div className="ml-auto flex shrink-0 items-center py-1.5">{actions}</div>}
    </div>
  )
}

/* fields in a table cell use the plain row style (no stroke, fill on hover) like fields in a Row */
export function PlainFields({ children }: { children: ReactNode }) {
  return <RowCtx.Provider value={{ inRow: true, encrypted: false }}>{children}</RowCtx.Provider>
}
