import { type ReactNode, type RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react'

/* Fixed-position popover anchored to an element; flips above when there's no room below
   so it never gets clipped by the side panel's scroll area. */
export function Popover({ anchor, onClose, width, minWidth = 0, align = 'start', children }: {
  anchor: RefObject<HTMLElement | null>
  onClose: () => void
  width: number | 'anchor'
  minWidth?: number
  align?: 'start' | 'end' | 'center'
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ top: number; left: number; w: number; maxH: number } | null>(null)

  useLayoutEffect(() => {
    const place = () => {
      const a = anchor.current?.getBoundingClientRect()
      const el = ref.current
      if (!a || !el) return
      const w = Math.max(width === 'anchor' ? a.width : width, minWidth)
      const h = el.scrollHeight
      let left = align === 'end' ? a.right - w : align === 'center' ? a.left + a.width / 2 - w / 2 : a.left
      left = Math.max(8, Math.min(left, window.innerWidth - w - 8))
      const spaceBelow = window.innerHeight - a.bottom - 12
      const spaceAbove = a.top - 12
      // open below unless it doesn't fit and there's more room above; cap height to the room available
      const up = h > spaceBelow && spaceAbove > spaceBelow
      const maxH = Math.min(h, up ? spaceAbove : spaceBelow)
      const top = up ? a.top - maxH - 4 : a.bottom + 4
      setPos({ top, left, w, maxH })
    }
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => { window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true) }
  }, [anchor, width, minWidth, align])

  useEffect(() => {
    const down = (e: MouseEvent) => {
      const t = e.target as Node
      if (ref.current?.contains(t) || anchor.current?.contains(t)) return
      onClose()
    }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('mousedown', down)
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key) }
  }, [anchor, onClose])

  return (
    <div ref={ref} style={{ top: pos?.top ?? -9999, left: pos?.left ?? -9999, width: pos?.w ?? (width === 'anchor' ? undefined : width), maxHeight: pos?.maxH }}
      className="fixed z-40 overflow-y-auto text-left rounded-[4px] border border-stroke-section bg-surface-default-l1 shadow-e300">
      {children}
    </div>
  )
}
