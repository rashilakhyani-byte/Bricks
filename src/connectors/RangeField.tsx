import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, CaretDown, CaretRight, Check, ClockCounterClockwise, Minus, PencilSimpleLine, Plus } from '@phosphor-icons/react'
import { Popover } from './Popover'
import { btnClass } from '../settings/button'

/* How many days of data a module keeps: a preset, or a custom number of days. Max 90. */
export type Range = { kind: 'preset' | 'custom'; days: number }

export const MAX_DAYS = 90
export const PRESETS = [7, 14, 30, 60, 90]

const dayLabel = (n: number) => `${n} day${n === 1 ? '' : 's'}`
export const rangeLabel = (r: Range) => `Last ${dayLabel(r.days)}`
/* short form for the list row */
export const rangeSummary = (r: Range) => `Expires in ${r.days} day(s)`

export function RangeField({ value, onChange, autoOpen, invalid }: {
  value: Range | null
  onChange: (v: Range) => void
  autoOpen?: boolean
  invalid?: boolean
}) {
  const anchor = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [view, setView] = useState<'presets' | 'custom'>('presets')
  useEffect(() => { if (autoOpen) setOpen(true) }, [autoOpen])

  const toggle = () => { setView(value?.kind === 'custom' ? 'custom' : 'presets'); setOpen((o) => !o) }
  const pick = (r: Range) => { onChange(r); setOpen(false) }

  return (
    <>
      <button ref={anchor} type="button" onClick={toggle} aria-haspopup="dialog" aria-expanded={open}
        className={`flex h-8 w-full items-center gap-2 rounded-[4px] border bg-surface-default-l1 px-2.5 text-left hover:bg-surface-hover-l1-hover ${open
          ? 'border-stroke-active outline outline-1 outline-stroke-active'
          : invalid ? 'border-stroke-red-regular' : 'border-stroke-field-border-default'}`}>
        <ClockCounterClockwise size={16} className="shrink-0 text-icon-subtle" />
        <span className={`flex-1 text-interface-body-m-normal ${value ? 'text-text-default-regular' : 'text-text-default-disabled'}`}>
          {value ? rangeLabel(value) : 'Select how much data to keep'}
        </span>
        {value?.kind === 'custom' && <span className="text-interface-labels-xs-normal text-text-default-subdued">Custom</span>}
        <CaretDown size={14} className="shrink-0 text-icon-subtle" />
      </button>

      {open && (
        <Popover anchor={anchor} width="anchor" onClose={() => setOpen(false)}>
          {view === 'presets' ? (
            <ul role="listbox" aria-label="Keep data for" className="py-1">
              <li className="px-3 pb-1 pt-1.5 text-interface-titles-caption uppercase text-text-default-subdued">Keep data from the</li>
              {PRESETS.map((d) => {
                const on = value?.kind === 'preset' && value.days === d
                return (
                  <li key={d}>
                    <button role="option" aria-selected={on} onClick={() => pick({ kind: 'preset', days: d })}
                      className={`flex w-full items-center gap-2 px-3 py-2 text-left text-interface-body-m-normal hover:bg-surface-hover-l1-hover ${on ? 'bg-surface-color-blue-default-subtle text-text-color-blue' : 'text-text-default-regular'}`}>
                      <span className="flex-1">Last {dayLabel(d)}</span>
                      {on && <Check size={14} weight="bold" />}
                    </button>
                  </li>
                )
              })}
              <li className="mt-1 border-t border-stroke-subsection pt-1">
                <button onClick={() => setView('custom')}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-left text-interface-body-m-normal hover:bg-surface-hover-l1-hover ${value?.kind === 'custom' ? 'bg-surface-color-blue-default-subtle text-text-color-blue' : 'text-text-default-regular'}`}>
                  <PencilSimpleLine size={16} className="shrink-0" />
                  <span className="flex-1">Custom</span>
                  {value?.kind === 'custom' && <span className="text-interface-body-s-normal">{dayLabel(value.days)}</span>}
                  <CaretRight size={14} className="shrink-0 text-icon-subtle" />
                </button>
              </li>
            </ul>
          ) : (
            <CustomDays initial={value?.kind === 'custom' ? value.days : null} onBack={() => setView('presets')}
              onApply={(d) => pick({ kind: 'custom', days: d })} />
          )}
        </Popover>
      )}
    </>
  )
}

/* Custom: type a number of days (1–90) */
function CustomDays({ initial, onBack, onApply }: { initial: number | null; onBack: () => void; onApply: (days: number) => void }) {
  const [text, setText] = useState(initial ? String(initial) : '')
  const n = Number(text)
  const valid = text !== '' && Number.isInteger(n) && n >= 1 && n <= MAX_DAYS
  const error = text === '' ? null : !valid ? `Enter a whole number from 1 to ${MAX_DAYS}.` : null
  const step = (d: number) => setText(String(Math.min(MAX_DAYS, Math.max(1, (Number(text) || 0) + d))))

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (valid) onApply(n) }}>
      <div className="flex items-center gap-1 border-b border-stroke-subsection px-1.5 py-1.5">
        <button type="button" onClick={onBack} aria-label="Back to presets"
          className={btnClass('invisible', 'small')}>
          <ArrowLeft size={14} /> Presets
        </button>
        <span className="ml-auto pr-2 text-interface-body-s-normal text-text-default-subdued">Custom</span>
      </div>
      <div className="p-3">
        <label htmlFor="custom-days" className="mb-1.5 block text-interface-labels-xs-normal text-text-default-subtle">Keep data from the last</label>
        <div className="flex items-center gap-2">
          <div className={`flex h-8 flex-1 items-center rounded-[4px] border bg-surface-default-l1 focus-within:outline focus-within:outline-1 ${error ? 'border-stroke-red-regular focus-within:outline-stroke-red-regular' : 'border-stroke-field-border-default focus-within:border-stroke-active focus-within:outline-stroke-active'}`}>
            <button type="button" onClick={() => step(-1)} aria-label="Fewer days" className="grid h-full w-8 place-items-center text-icon-default hover:bg-surface-hover-l1-hover"><Minus size={14} /></button>
            <input id="custom-days" autoFocus inputMode="numeric" value={text} placeholder="e.g. 45"
              onChange={(e) => setText(e.target.value.replace(/[^0-9]/g, '').slice(0, 3))}
              className="h-full min-w-0 flex-1 bg-transparent text-center text-interface-body-m-normal tabular-nums text-text-default-regular outline-none placeholder:text-text-default-disabled" />
            <button type="button" onClick={() => step(1)} aria-label="More days" className="grid h-full w-8 place-items-center text-icon-default hover:bg-surface-hover-l1-hover"><Plus size={14} /></button>
          </div>
          <span className="text-interface-body-m-normal text-text-default-subtle">days</span>
        </div>
        <p className={`mt-1.5 text-interface-body-s-light ${error ? 'text-text-color-red' : 'text-text-default-subdued'}`}>{error ?? `Up to ${MAX_DAYS} days.`}</p>
        <div className="mt-3 flex justify-end">
          <button type="submit" disabled={!valid}
            className={btnClass('primary')}>
            Apply
          </button>
        </div>
      </div>
    </form>
  )
}
