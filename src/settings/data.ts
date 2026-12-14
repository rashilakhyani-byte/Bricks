import type { Icon } from '@phosphor-icons/react'
import type { CleanupRule } from '../connectors/DataCleanupPanel'
import {
  ChartLineUp, CurrencyCircleDollar, GlobeHemisphereWest, Handshake, IdentificationBadge, Key, Package, SlidersHorizontal,
  Stamp, UserCircle, UsersFour, UsersThree,
} from '@phosphor-icons/react'

/* ──────────────────────────────────────────────────────────────
   Settings IA — mapped from the "APIWIZ workspace connector"
   sheet. Items flagged `isNew` are the ones moving out of
   Connectors (Manage Workspace / APIwiz Integration).
   ────────────────────────────────────────────────────────────── */

export type PageId =
  | 'profile' | 'users' | 'roles' | 'teams'
  | 'workspace' | 'environments' | 'partners' | 'products'
  | 'apikey'
  | 'activity' | 'license'

export type NavItem = { id: PageId; label: string; icon: Icon; isNew?: boolean; desc?: string }
export const NAV: { group: string; items: NavItem[] }[] = [
  { group: 'Account', items: [{ id: 'profile', label: 'Profile', icon: UserCircle }] },
  { group: 'Organisation', items: [
    { id: 'users', label: 'Users', icon: UsersThree },
    { id: 'roles', label: 'Roles', icon: Stamp },
    { id: 'teams', label: 'Teams', icon: UsersFour },
  ] },
  { group: 'Workspace', items: [
    { id: 'workspace', label: 'Workspace Config', icon: SlidersHorizontal, isNew: true, desc: 'Settings shared by everyone in this workspace.' },
    { id: 'environments', label: 'Environment Map', icon: GlobeHemisphereWest, isNew: true, desc: 'Map domains to environments and mark internal IPs.' },
    { id: 'partners', label: 'Partner Groups', icon: Handshake, isNew: true, desc: 'Groups that organise your partners.' },
    { id: 'products', label: 'Products', icon: Package, isNew: true, desc: 'Products you can assign APIs to.' },
    { id: 'apikey', label: 'API Key', icon: Key, isNew: true, desc: 'Credentials other systems use to call APIwiz.' },
  ] },
  { group: 'Admin', items: [
    { id: 'activity', label: 'Activity Logs', icon: ChartLineUp },
    { id: 'license', label: 'License And Usage', icon: CurrencyCircleDollar },
  ] },
]
export const ALL_ITEMS = NAV.flatMap((g) => g.items)
export const ProfileIcon = IdentificationBadge

/* ── Workspace Config ─────────────────────────────────────────── */
export type WorkspaceConfig = {
  analyticsHeader: string
  plusAddressing: boolean
  /* cards that moved out of Connectors › APIwiz Integration */
  twoFactor: boolean
  otpTimeLimit: number
  otpLength: number
  otpRetryCount: number
  sessionTimeout: number
  /* auth configuration */
  passwordExpiry: number
  passwordExpiryAlert: number
  passwordMaxRetries: number
  multipleSessions: boolean
  blocked: BlockedApi[]
  docuwizSync: boolean
  docuwizUrl: string
  docuwizWorkspace: string
  docuwizToken: string
}
/* matches the old Block API Capturing form: no environment; regex path pattern; several methods; on/off per rule */
export type BlockedApi = { id: string; name: string; description: string; pattern: string; methods: string[]; blocking: boolean; createdBy?: string; createdAt?: string }
export const WORKSPACE_DEFAULTS: WorkspaceConfig = {
  analyticsHeader: 'x-apiwiz-app-id',
  plusAddressing: true,
  twoFactor: false,
  otpTimeLimit: 5,
  otpLength: 6,
  otpRetryCount: 3,
  sessionTimeout: 60,
  passwordExpiry: 90,
  passwordExpiryAlert: 7,
  passwordMaxRetries: 5,
  multipleSessions: true,
  blocked: [
    { id: 'b1', name: "Block admin APIs", description: 'Admin APIs in inventory', pattern: '^/admin/.*', methods: ['OPTIONS'], blocking: false, createdBy: 'ops-admin', createdAt: '2026-06-24T10:46:00' },
    { id: 'b2', name: 'Health checks', description: 'Load-balancer health probes', pattern: '^/health(/.*)?$', methods: ['GET', 'HEAD'], blocking: true, createdBy: 'rashilakhyani', createdAt: '2026-11-30T14:10:00' },
  ],
  docuwizSync: true,
  docuwizUrl: 'https://admin-acme.docuwiz.io',
  docuwizWorkspace: 'docs-acme',
  docuwizToken: 'dwz_9fK2mQ7xL4pT8vR1nB6c',
}
export const CLIENT_ID = 'apiwiz-ws-7f3c9a21e4b8'
export const CLIENT_SECRET = 'sk_live_4Hc9Qe2mWv7LpX1tRz8Nb3Ys'

/* ── Environments ────────────────────────────────────────────── */
export type Domain = { id: string; host: string; isPublic: boolean }
export type Env = { id: string; name: string; domains: Domain[] }
const d = (host: string, isPublic = false): Domain => ({ id: host, host, isPublic })
export const ENVIRONMENTS: Env[] = [
  { id: 'e1', name: 'Stage', domains: [
    d('domain-1', true), d('domain-3', true), d('stagggge-data-gujl.apiwiz.io'), d('acme-data-vkas.apiwiz.io'), d('yahoodfaed.com'),
    d('stage-api.acme-bank.com', true), d('stage-gw.acme-bank.internal'), d('stage-auth.acme-bank.internal'), d('stage-payments.acme-bank.com', true),
    d('stage-ledger.acme-bank.internal'), d('stage-cards.acme-bank.internal'), d('stage-fx.acme-bank.internal'), d('stage-kyc.acme-bank.internal'),
  ] },
  { id: 'e2', name: 'Production', domains: [d('api.acme-bank.com', true), d('partners.acme-bank.com', true), d('gw.acme-bank.internal')] },
  { id: 'e3', name: 'UAT', domains: [d('uat-api.acme-bank.com', true)] },
  { id: 'e4', name: 'Dev', domains: [] },
]
export type InternalIp = { id: string; cidr: string; label: string }
export const INTERNAL_IPS: InternalIp[] = [
  { id: 'i1', cidr: '122.2.1.2', label: '' },
]

/* ── Partners / Products ─────────────────────────────────────── */
export type PartnerGroup = { id: string; name: string; displayName: string; description: string; isDefault: boolean }
export const PARTNER_GROUPS: PartnerGroup[] = [
  { id: 'p1', name: 'Internal', displayName: 'Internal', description: 'Teams inside the organisation.', isDefault: true },
  { id: 'p2', name: 'External', displayName: 'External', description: 'Third parties with a standard agreement.', isDefault: false },
  { id: 'p3', name: 'Trusted Partner', displayName: 'Trusted Partner', description: 'Partners with extended access.', isDefault: false },
  { id: 'p4', name: 'new_display', displayName: 'new_display', description: 'new_display', isDefault: false },
  { id: 'p5', name: 'new_parner_1', displayName: 'new_parner_1', description: 'new_parner_1', isDefault: false },
  { id: 'p6', name: 'Open Banking', displayName: 'Open Banking', description: 'Regulated third-party providers.', isDefault: false },
]
export type Product = { id: string; name: string }
export const PRODUCTS: Product[] = [{ id: 'r1', name: 'apiwiz' }, { id: 'r2', name: 'CreditCard' }]

export const CURRENT_USER = 'rashilakhyani'
export const CLEANUP_RULES: CleanupRule[] = [
  { moduleId: 'metrics', range: { kind: 'preset', days: 7 }, createdBy: 'ops-admin', createdAt: '2026-11-18T10:24:00', modifiedBy: 'rashilakhyani', modifiedAt: '2026-12-02T16:05:00' },
  { moduleId: 'audit', range: { kind: 'custom', days: 45 }, createdBy: 'rashilakhyani', createdAt: '2026-11-25T09:12:00' },
]

export type Store = {
  workspace: WorkspaceConfig
  cleanup: CleanupRule[]
  envs: Env[]
  ips: InternalIp[]
  partners: PartnerGroup[]
  products: Product[]
}
export const STORE_DEFAULTS: Store = {
  workspace: WORKSPACE_DEFAULTS, cleanup: CLEANUP_RULES, envs: ENVIRONMENTS, ips: INTERNAL_IPS, partners: PARTNER_GROUPS, products: PRODUCTS,
}
