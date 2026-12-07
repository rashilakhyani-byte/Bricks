import { useMemo, useRef, useState } from 'react'
import { Broom, CaretDown, CaretRight, Check, DotsThreeVertical, Info, MagnifyingGlass, Plus, SidebarSimple, Trash, Warning, X } from '@phosphor-icons/react'
import { MODULES, moduleLabel } from './data'
import { type Range, RangeField, rangeSummary } from './RangeField'
import { Popover } from './Popover'
import { btnClass } from '../settings/button'

/* createdBy/modifiedBy: username + ISO timestamp, shown in Settings › Workspace Config */
export type CleanupRule = { moduleId: string; range: Range | null; createdBy?: string; createdAt?: string; modifiedBy?: string; modifiedAt?: string }

const moduleName = (id: string) => { const m = MODULES.find((x) => x.id === id); return m ? moduleLabel(m) : id }
const helper = (r: Range | null) => r
  ? `Runs every day at 00:00. Data older than ${r.days} day${r.days === 1 ? '' : 's'} is removed.`
  : 'Pick how many days of data to keep, up to 90 days.'

export function DataCleanupPanel({ saved, onClose, onSave }: {
  saved: CleanupRule[]
  onClose: () => void
  onSave: (rules: CleanupRule[]) => void
}) {
  const [draft, setDraft] = useState<CleanupRule[]>(saved)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [justAdded, setJustAdded] = useState<string | null>(null)
  const [triedSave, setTriedSave] = useState(false)

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved)
  const missing = draft.filter((r) => !r.range).length
  const remaining = MODULES.length - draft.length

  const add = (moduleId: string) => {
    setDraft((d) => [...d, { moduleId, range: null }])
    setExpanded(moduleId); setJustAdded(moduleId)
  }
  const setRange = (moduleId: string, range: Range) => setDraft((d) => d.map((r) => (r.moduleId === moduleId ? { ...r, range } : r)))
  const remove = (moduleId: string) => setDraft((d) => d.filter((r) => r.moduleId !== moduleId))

  const save = () => {
    if (missing) { setTriedSave(true); const first = draft.find((r) => !r.range); if (first) setExpanded(first.moduleId); return }
    onSave(draft); setTriedSave(false); setJustAdded(null)
  }

  return (
    <aside className="flex w-[420px] shrink-0 flex-col border-l border-stroke-section bg-surface-default-l1" aria-label="Data Cleanup">
      {/* header */}
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-stroke-section pl-4 pr-2">
        <span className="flex items-center gap-2">
          <SidebarSimple size={18} className="text-icon-default" />
          <h2 className="text-interface-titles-l-heavy text-text-default-regular">Data Cleanup</h2>
          <span title="Removes old data from the modules you choose. Deleted data can't be recovered." className="text-icon-subtle"><Info size={16} /></span>
        </span>
        <span className="flex items-center gap-1">
          {draft.length > 0 && remaining > 0 && <AddModule taken={draft.map((r) => r.moduleId)} onPick={add} variant="icon" />}
          <button onClick={onClose} aria-label="Close panel" className="grid h-8 w-8 place-items-center rounded-[4px] text-icon-default hover:bg-surface-hover-l1-hover"><X size={16} /></button>
        </span>
      </div>

      {/* body */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {draft.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-10 pb-16 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-surface-color-blue-default-subtle">
              <Broom size={30} weight="duotone" className="text-text-color-blue" />
            </span>
            <h3 className="mt-4 text-interface-titles-l-heavy text-text-default-regular">Nothing set to clean up yet</h3>
            <p className="mt-1.5 text-interface-body-m-normal font-normal text-text-default-subdued">
              Add the modules you want to clean up, then choose how many days of data to keep, up to 90 days. Anything older is removed every day.
            </p>
            <div className="mt-5"><AddModule taken={[]} onPick={add} variant="primary" /></div>
          </div>
        ) : (
          <div role="list">
            {draft.map((r) => (
              <RuleRow key={r.moduleId} rule={r} open={expanded === r.moduleId} autoOpenDate={justAdded === r.moduleId}
                invalid={triedSave && !r.range}
                onToggle={() => setExpanded((e) => (e === r.moduleId ? null : r.moduleId))}
                onRange={(v) => { setRange(r.moduleId, v); setJustAdded(null) }}
                onRemove={() => remove(r.moduleId)} />
            ))}
          </div>
        )}
      </div>

      {/* footer */}
      {(draft.length > 0 || dirty) && (
        <div className="shrink-0 border-t border-stroke-section px-4 py-3">
          {triedSave && missing > 0 && (
            <p className="mb-2 flex items-center gap-1.5 text-interface-body-s-normal text-text-color-red">
              <Warning size={14} weight="fill" /> Choose what to keep for {missing === 1 ? 'the highlighted module' : `all ${missing} highlighted modules`}.
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button onClick={() => { setDraft(saved); setTriedSave(false); if (!saved.length) onClose() }}
              className={btnClass('secondary')}>
              Cancel
            </button>
            <button onClick={save} disabled={!dirty}
              className={btnClass('primary')}>
              Save
            </button>
          </div>
        </div>
      )}
    </aside>
  )
}

function RuleRow({ rule, open, autoOpenDate, invalid, onToggle, onRange, onRemove }: {
  rule: CleanupRule
  open: boolean
  autoOpenDate: boolean
  invalid: boolean
  onToggle: () => void
  onRange: (v: Range) => void
  onRemove: () => void
}) {
  const m = MODULES.find((x) => x.id === rule.moduleId)
  const r = rule.range
  return (
    <div role="listitem" className={`border-b border-stroke-subsection ${invalid ? 'bg-surface-color-red-default-subtle' : ''}`}>
      <div className="flex items-center gap-1 pr-2 hover:bg-surface-hover-l1-hover">
        <button onClick={onToggle} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-2.5 py-3.5 pl-4 text-left">
          {open ? <CaretDown size={16} className="shrink-0 text-icon-default" /> : <CaretRight size={16} className="shrink-0 text-icon-default" />}
          <span className="min-w-0 flex-1 truncate text-interface-titles-l-heavy text-text-default-regular">{moduleName(rule.moduleId)}</span>
          {r
            ? <span className="shrink-0 text-interface-body-m-normal font-normal text-text-default-subdued">{rangeSummary(r)}</span>
            : <span className={`shrink-0 text-interface-body-m-normal font-normal ${invalid ? 'text-text-color-red' : 'text-text-color-amber'}`}>Not set</span>}
        </button>
        <RowMenu onRemove={onRemove} />
      </div>

      {open && (
        <div className="pb-4 pl-[42px] pr-4">
          {m && <p className="mb-3 text-interface-body-s-light text-text-default-subdued">{m.desc}.</p>}
          <label className="mb-1.5 block text-interface-labels-xs-normal text-text-default-subtle">Keep data from</label>
          <RangeField value={r} onChange={onRange} autoOpen={autoOpenDate} invalid={invalid} />
          <p className="mt-1.5 text-interface-body-s-light text-text-default-subdued">{helper(r)}</p>
        </div>
      )}
    </div>
  )
}

/* ⋮ menu on each row */
function RowMenu({ onRemove }: { onRemove: () => void }) {
  const anchor = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const item = 'flex w-full items-center gap-2 px-3 py-2 text-left text-interface-body-m-normal hover:bg-surface-hover-l1-hover'
  return (
    <>
      <button ref={anchor} onClick={() => setOpen((o) => !o)} aria-label="More actions" aria-haspopup="menu" aria-expanded={open}
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-[4px] text-icon-default hover:bg-surface-hover-ground-hover ${open ? 'bg-surface-hover-ground-hover' : ''}`}>
        <DotsThreeVertical size={18} weight="bold" />
      </button>
      {open && (
        <Popover anchor={anchor} width={160} align="end" onClose={() => setOpen(false)}>
          <div role="menu" className="py-1">
            <button role="menuitem" onClick={() => { onRemove(); setOpen(false) }} className={`${item} text-text-color-red`}>
              <Trash size={16} /> Remove
            </button>
          </div>
        </Popover>
      )}
    </>
  )
}

/* "Add module" trigger + searchable dropdown of every module */
function AddModule({ taken, onPick, variant }: { taken: string[]; onPick: (id: string) => void; variant: 'primary' | 'icon' | 'link' }) {
  const anchor = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const list = useMemo(() => MODULES.filter((m) => moduleLabel(m).toLowerCase().includes(q.trim().toLowerCase())), [q])
  const close = () => { setOpen(false); setQ('') }

  const trigger = variant === 'primary' ? (
    <button ref={anchor} onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open}
      className={btnClass('primary')}>
      <Plus size={16} /> Add module
    </button>
  ) : variant === 'icon' ? (
    <button ref={anchor} onClick={() => setOpen((o) => !o)} aria-label="Add module" title="Add module" aria-haspopup="listbox" aria-expanded={open}
      className="grid h-8 w-8 place-items-center rounded-[4px] bg-surface-hover-l1-hover text-icon-default hover:bg-surface-hover-ground-hover"><Plus size={18} /></button>
  ) : (
    <button ref={anchor} onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open}
      className="inline-flex h-7 items-center gap-1.5 rounded-[4px] px-1.5 text-interface-labels-button text-text-color-blue hover:bg-surface-color-blue-default-subtle">
      <Plus size={14} weight="bold" /> Add module
    </button>
  )

  return (
    <>
      {trigger}
      {open && (
        <Popover anchor={anchor} width={340} align={variant === 'icon' ? 'end' : variant === 'primary' ? 'center' : 'start'} onClose={close}>
          <div className="border-b border-stroke-subsection p-2">
            <label className="flex h-8 items-center gap-2 rounded-[4px] bg-surface-default-underground px-2.5">
              <MagnifyingGlass size={14} className="text-icon-subtle" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search modules"
                className="min-w-0 flex-1 bg-transparent text-interface-body-m-normal text-text-default-regular outline-none placeholder:text-text-default-disabled" />
            </label>
          </div>
          <ul role="listbox" aria-label="Modules" className="max-h-[300px] overflow-y-auto py-1">
            {list.map((m, i) => {
              const added = taken.includes(m.id)
              const groupStart = m.group && list[i - 1]?.group !== m.group
              const groupEnd = m.group && list[i + 1] && list[i + 1].group !== m.group
              return (
                <li key={m.id} className={groupEnd ? 'mb-1 border-b border-stroke-subsection pb-1' : ''}>
                  {groupStart && <div className="px-3 pb-1 pt-1.5 text-interface-titles-caption uppercase text-text-default-subdued">{m.group}</div>}
                  <button role="option" aria-selected={added} disabled={added} onClick={() => { onPick(m.id); close() }}
                    className={`flex w-full items-start gap-2 py-2 pr-3 text-left hover:bg-surface-hover-l1-hover disabled:hover:bg-transparent ${m.group ? 'pl-6' : 'pl-3'}`}>
                    <span className="min-w-0 flex-1">
                      <span className={`block text-interface-body-m-normal ${added ? 'text-text-default-disabled' : 'text-text-default-regular'}`}>{m.name}</span>
                      <span className={`block text-interface-body-s-light ${added ? 'text-text-default-disabled' : 'text-text-default-subdued'}`}>{m.desc}</span>
                    </span>
                    {added && <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 text-interface-labels-xs-normal text-text-default-disabled"><Check size={12} /> Added</span>}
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
