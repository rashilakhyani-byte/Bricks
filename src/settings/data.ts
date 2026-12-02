import type { Icon } from '@phosphor-icons/react'
import type { CleanupRule } from '../connectors/DataCleanupPanel'
import {
  ChartLineUp, CurrencyCircleDollar, Gauge, GlobeHemisphereWest, Handshake, IdentificationBadge, Package, SlidersHorizontal,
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
  | 'thresholds'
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
    { id: 'thresholds', label: 'Thresholds', icon: Gauge, isNew: true, desc: 'Workspace time limits.' },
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
  taggingAllowed: boolean
  /* cards that moved out of Connectors › APIwiz Integration */
  twoFactor: boolean
  twoFactorMethod: 'app' | 'email'
  blocked: BlockedApi[]
  docuwizSync: boolean
  docuwizUrl: string
}
export type BlockedApi = { id: string; method: string; path: string; env: string }
export const WORKSPACE_DEFAULTS: WorkspaceConfig = {
  analyticsHeader: 'x-apiwiz-app-id',
  taggingAllowed: true,
  twoFactor: false,
  twoFactorMethod: 'app',
  blocked: [
    { id: 'b1', method: 'ANY', path: '/health/**', env: 'All environments' },
    { id: 'b2', method: 'GET', path: '/internal/metrics', env: 'Production' },
  ],
  docuwizSync: true,
  docuwizUrl: 'https://docs.acme-bank.com',
}
export const CLIENT_ID = 'apiwiz-ws-7f3c9a21e4b8'
export const CLIENT_SECRET = 'sk_live_4Hc9Qe2mWv7LpX1tRz8Nb3Ys'

/* ── Thresholds ──────────────────────────────────────────────── */
export type Thresholds = {
  scenarioTimeoutEnabled: boolean
  scenarioTimeout: number
  sessionTimeout: number
}
export const THRESHOLD_DEFAULTS: Thresholds = {
  scenarioTimeoutEnabled: true,
  scenarioTimeout: 30,
  sessionTimeout: 60,
}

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

export type Store = {
  workspace: WorkspaceConfig
  cleanup: CleanupRule[]
  thresholds: Thresholds
  envs: Env[]
  ips: InternalIp[]
  partners: PartnerGroup[]
  products: Product[]
}
export const STORE_DEFAULTS: Store = {
  workspace: WORKSPACE_DEFAULTS, cleanup: [], thresholds: THRESHOLD_DEFAULTS, envs: ENVIRONMENTS, ips: INTERNAL_IPS, partners: PARTNER_GROUPS, products: PRODUCTS,
}
