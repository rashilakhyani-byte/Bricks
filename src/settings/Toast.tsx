import { Check, Info, WarningOctagon, X } from '@phosphor-icons/react'
import type { ToastTone } from './toastConfig'

/* ──────────────────────────────────────────────────────────────
   MDS Toast (component set "Toast", type=Information).
   360px wide, 8/12 padding, 4px radius, 8px icon→text gap,
   Interface/Body/S-Normal text, dismiss (X), auto-dismiss 4s.
   - Neutral:  Surface/Default/Ground + Stroke-Section, Info icon
   - Positive: Surface/Color/Green/Hover/Regular, white, Check icon
   - Negative: Color/Red/Default/Dark (→ surface-color-danger), white, WarningOctagon
   ────────────────────────────────────────────────────────────── */

const TONE: Record<ToastTone, { box: string; Icon: typeof Info }> = {
  neutral: { box: 'border border-stroke-section bg-surface-default-ground text-text-default-regular', Icon: Info },
  positive: { box: 'bg-surface-color-green-hover-regular text-text-default-static', Icon: Check },
  negative: { box: 'bg-surface-color-danger text-text-default-static', Icon: WarningOctagon },
}

export function Toast({ tone = 'positive', message, onDismiss }: { tone?: ToastTone; message: string; onDismiss: () => void }) {
  const { box, Icon } = TONE[tone]
  return (
    <div role={tone === 'negative' ? 'alert' : 'status'}
      className={`fixed bottom-6 left-1/2 z-50 flex w-[360px] max-w-[calc(100vw-32px)] -translate-x-1/2 items-center gap-3 rounded-[4px] px-3 py-2 shadow-e300 ${box}`}>
      <span className="flex min-w-0 flex-1 items-start gap-2">
        <Icon size={16} className="mt-px shrink-0" />
        <span className="min-w-0 text-interface-body-s-normal">{message}</span>
      </span>
      <button onClick={onDismiss} aria-label="Dismiss" className="grid h-6 w-6 shrink-0 place-items-center rounded-[4px] hover:bg-surface-hover-l1-hover/20">
        <X size={16} />
      </button>
    </div>
  )
}
