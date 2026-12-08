import { useRef, useState } from 'react'
import { GearSix, SignOut } from '@phosphor-icons/react'
import { Popover } from '../connectors/Popover'

/* Avatar in the workspace bar: opens the account menu (Setting, Log out, current version) like preprod */
export function AccountMenu({ active }: { active?: boolean }) {
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLButtonElement>(null)
  const item = 'flex h-10 w-full items-center gap-2.5 rounded-[3px] px-3 text-left text-interface-body-m-normal hover:bg-surface-hover-l1-hover'
  return (
    <>
      <button ref={anchor} onClick={() => setOpen((o) => !o)} aria-label="Account menu" aria-haspopup="menu" aria-expanded={open}
        className={`grid h-7 w-7 place-items-center rounded-full border bg-mds-gray-500 text-interface-body-m-normal text-text-default-static hover:border-stroke-active ${active || open ? 'border-stroke-active' : 'border-stroke-section'}`}>
        R
      </button>
      {open && (
        <Popover anchor={anchor} width={200} align="end" onClose={() => setOpen(false)}>
          <div role="menu" className="p-1">
            <a role="menuitem" href="settings.html" className={`${item} text-text-default-regular`}>
              <GearSix size={18} className="text-icon-default" />Setting
            </a>
            <button role="menuitem" onClick={() => setOpen(false)} className={`${item} text-text-color-red`}>
              <SignOut size={18} />Log out
            </button>
            <p className="px-3 pb-2 pt-1.5 text-interface-body-s-light italic text-text-default-subdued">Current Version: v3.6.120</p>
          </div>
        </Popover>
      )}
    </>
  )
}
