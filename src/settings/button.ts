/* ──────────────────────────────────────────────────────────────
   MDS Button (component set "Button" in MDS - Mystic Design System).
   Specs read from Figma:
   - small 23px (4/8 padding, 4 gap, 14 icon) · medium 27px (6/12, 8 gap, 16 icon) · large 35px (10/16)
   - radius 6, text style Interface/Labels/Button
   - primary: Blue/Default/Stark → Action Hover; inactive = L2 fill, disabled text, no shadow
   - secondary: L1 + Stroke-Section + btn/shadow; inactive = Underground fill, no stroke
   - danger: L1 + Stroke-Section, red text; hover = solid red, white text
   - invisible: no fill/stroke, 8px side padding; hover = L2-Hover
   ────────────────────────────────────────────────────────────── */
export type BtnKind = 'primary' | 'secondary' | 'danger' | 'invisible'
export type BtnSize = 'small' | 'medium' | 'large'

const SIZE: Record<BtnSize, string> = {
  small: 'h-[23px] gap-1 px-2',
  medium: 'h-[27px] gap-2 px-3',
  large: 'h-[35px] gap-2 px-4',
}
const KIND: Record<BtnKind, string> = {
  primary: 'bg-surface-color-blue-default-stark text-text-default-static shadow-btn-primary hover:bg-surface-default-action-hover disabled:bg-surface-default-l2 disabled:text-text-default-disabled disabled:shadow-none',
  secondary: 'border border-stroke-section bg-surface-default-l1 text-text-default-regular shadow-btn hover:bg-surface-default-l2 active:border-stroke-field-border-default disabled:border-transparent disabled:bg-surface-default-underground disabled:text-text-default-disabled disabled:shadow-none',
  danger: 'border border-stroke-section bg-surface-default-l1 text-text-color-red shadow-btn hover:border-transparent hover:bg-surface-color-red-hover-regular hover:text-text-default-static disabled:border-transparent disabled:bg-surface-color-red-default-subtle disabled:text-text-default-disabled',
  invisible: 'text-text-default-regular hover:bg-surface-hover-l2-hover disabled:bg-transparent disabled:text-text-default-disabled',
}

export const btnClass = (kind: BtnKind = 'secondary', size: BtnSize = 'medium') =>
  `inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-[6px] text-interface-labels-button outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stroke-blue-stark disabled:cursor-not-allowed disabled:hover:text-text-default-disabled ${SIZE[size]} ${KIND[kind]}`

/* icon size per MDS button size */
export const btnIcon = (size: BtnSize = 'medium') => (size === 'small' ? 14 : 16)
