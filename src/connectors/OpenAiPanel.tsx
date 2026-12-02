import { useState } from 'react'
import { CheckCircle, CircleNotch, Info, LockSimple, Sparkle, Warning, X } from '@phosphor-icons/react'
import { Button, Select, Tag } from '../settings/ui'
import { BRAND_LOGOS } from './brandLogos'
import { OPENAI_MODELS } from './data'

/* ──────────────────────────────────────────────────────────────
   OpenAI connector (moved here from Settings › Workspace Config).
   The key is write-only: once saved APIwiz shows only its last 4
   characters, and changing it means pasting a new one.
   ────────────────────────────────────────────────────────────── */

export type OpenAiConn = { last4: string; model: string } | null

const KEY_RE = /^sk-[A-Za-z0-9_-]{12,}$/
type Test = 'idle' | 'running' | 'ok' | 'fail'

export function OpenAiPanel({ saved, onClose, onSave }: {
  saved: OpenAiConn
  onClose: () => void
  onSave: (c: OpenAiConn, msg: string) => void
}) {
  const [key, setKey] = useState('')
  const [replacing, setReplacing] = useState(false)
  const [model, setModel] = useState(saved?.model ?? '')
  const [test, setTest] = useState<Test>('idle')
  const [confirmRemove, setConfirmRemove] = useState(false)

  const editingKey = !saved || replacing
  const keyOk = KEY_RE.test(key)
  const keyErr = key && !keyOk ? 'OpenAI keys start with “sk-” and are at least 15 characters.' : null
  const dirty = (editingKey && !!key) || model !== (saved?.model ?? '')
  const canSave = dirty && !!model && (!editingKey || keyOk)

  const runTest = () => { setTest('running'); setTimeout(() => setTest(!editingKey || keyOk ? 'ok' : 'fail'), 900) }
  const save = () => {
    const last4 = editingKey ? key.slice(-4) : saved!.last4
    onSave({ last4, model }, saved ? 'OpenAI connection updated' : 'OpenAI connected')
    setKey(''); setReplacing(false); setTest('idle')
  }
  const cancel = () => {
    if (!saved) return onClose()
    setKey(''); setReplacing(false); setModel(saved.model); setTest('idle')
  }
  const logo = BRAND_LOGOS.openai

  return (
    <aside className="flex w-[420px] shrink-0 flex-col border-l border-stroke-section bg-surface-default-l1" aria-label="OpenAI">
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-stroke-section pl-4 pr-2">
        <span className="flex items-center gap-2">
          <svg aria-hidden width={18} height={18} viewBox={`0 0 ${logo.w} ${logo.h}`} dangerouslySetInnerHTML={{ __html: logo.body }} />
          <h2 className="text-interface-titles-l-heavy text-text-default-regular">OpenAI</h2>
          {saved ? <Tag tone="green">Connected</Tag> : <Tag>Not connected</Tag>}
        </span>
        <button onClick={onClose} aria-label="Close panel" className="grid h-8 w-8 place-items-center rounded-[4px] text-icon-default hover:bg-surface-hover-l1-hover"><X size={16} /></button>
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4">
        <p className="text-interface-body-m-normal font-normal text-text-default-subtle">
          Powers spec generation, AI Assist and test suggestions for everyone in this workspace.
        </p>

        {/* API key */}
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-interface-body-m-heavy text-text-default-regular">API key</span>
            <span className="text-text-color-red">*</span>
            <span className="inline-flex items-center gap-0.5 text-interface-labels-xxs-normal text-text-default-subdued"><LockSimple size={12} />Encrypted</span>
          </div>
          <p className="mt-0.5 text-interface-body-s-light text-text-default-subdued">Create one at platform.openai.com › API keys.</p>
          {editingKey ? (
            <>
              <label className={`mt-2 flex h-8 w-full items-center rounded-[4px] border bg-surface-default-l1 ${keyErr
                ? 'border-stroke-red-regular outline outline-1 outline-stroke-red-regular'
                : 'border-stroke-field-border-default focus-within:border-stroke-active focus-within:outline focus-within:outline-1 focus-within:outline-stroke-active'}`}>
                <input aria-label="OpenAI API key" type="password" autoComplete="off" value={key} placeholder="sk-…" autoFocus={replacing}
                  onChange={(e) => { setKey(e.target.value.trim()); setTest('idle') }}
                  className="h-full min-w-0 flex-1 bg-transparent px-2.5 font-mono text-interface-body-s-normal text-text-default-regular outline-none placeholder:font-sans placeholder:text-text-default-disabled" />
              </label>
              {keyErr && <p className="mt-1 text-interface-body-s-light text-text-color-red">{keyErr}</p>}
              {replacing && <p className="mt-1 text-interface-body-s-light text-text-default-subdued">The current key keeps working until you save.</p>}
            </>
          ) : (
            <div className="mt-2 flex items-center gap-2">
              <span className="flex h-8 flex-1 items-center rounded-[4px] border border-stroke-field-border-default bg-surface-default-l2 px-2.5 font-mono text-interface-body-s-normal text-text-default-regular">
                sk-…{saved!.last4}
              </span>
              <Button onClick={() => { setReplacing(true); setTest('idle') }}>Replace</Button>
            </div>
          )}
          {!editingKey && (
            <p className="mt-1 flex items-center gap-1 text-interface-body-s-light text-text-default-subdued">
              <Info size={12} /> For security, a saved key can't be shown again.
            </p>
          )}
        </div>

        {/* Model */}
        <div>
          <span className="text-interface-body-m-heavy text-text-default-regular">Model</span><span className="ml-1.5 text-text-color-red">*</span>
          <p className="mt-0.5 text-interface-body-s-light text-text-default-subdued">Used for every AI feature in this workspace.</p>
          <div className="mt-2">
            <Select ariaLabel="OpenAI model" value={model} onChange={(v) => setModel(v)} options={OPENAI_MODELS}
              disabled={editingKey && !keyOk} placeholder={editingKey && !keyOk ? 'Add a valid key first' : 'Select a model'} />
          </div>
        </div>

        {/* Test */}
        <div className="flex flex-wrap items-center gap-3">
          <Button icon={test === 'running' ? <CircleNotch size={16} className="animate-spin" /> : <Sparkle size={16} />}
            onClick={runTest} disabled={(editingKey && !keyOk) || test === 'running'}>Test connection</Button>
          {test === 'ok' && <span className="flex items-center gap-1.5 text-interface-body-s-normal text-text-color-success"><CheckCircle size={14} weight="fill" /> Key works</span>}
          {test === 'fail' && <span className="flex items-center gap-1.5 text-interface-body-s-normal text-text-color-red"><Warning size={14} weight="fill" /> OpenAI rejected this key</span>}
        </div>

        {/* Disconnect */}
        {saved && !replacing && (
          <div className="border-t border-stroke-subsection pt-4">
            {confirmRemove ? (
              <div className="flex items-start gap-2 rounded-[4px] border border-stroke-red-subtle bg-surface-color-red-default-subtle p-2.5">
                <Warning size={16} className="mt-0.5 shrink-0 text-text-color-red" />
                <div className="flex-1">
                  <p className="text-interface-body-s-normal text-text-default-regular">Disconnect OpenAI? AI features turn off for everyone until someone adds a new key.</p>
                  <div className="mt-2 flex gap-2">
                    <Button kind="danger" onClick={() => { onSave(null, 'OpenAI disconnected'); setConfirmRemove(false); setModel('') }}>Disconnect</Button>
                    <Button kind="ghost" onClick={() => setConfirmRemove(false)}>Keep it</Button>
                  </div>
                </div>
              </div>
            ) : (
              <Button kind="danger" onClick={() => setConfirmRemove(true)}>Disconnect</Button>
            )}
          </div>
        )}
      </div>

      {(!saved || dirty || replacing) && (
        <div className="flex shrink-0 justify-end gap-2 border-t border-stroke-section px-4 py-3">
          <Button onClick={cancel}>Cancel</Button>
          <Button kind="primary" onClick={save} disabled={!canSave}>{saved ? 'Save' : 'Connect'}</Button>
        </div>
      )}
    </aside>
  )
}
