/* Single Sign-On data: providers, connection + sign-in settings shapes and defaults */
export type ProviderId = 'azuread' | 'ping' | 'keycloak' | 'okta'
export const PROVIDERS: { id: ProviderId; name: string; idHelp: string; secretHelp: string }[] = [
  { id: 'azuread', name: 'Azure Active Directory', idHelp: 'Azure portal › App registrations › Application (client) ID.', secretHelp: 'App registrations › Certificates & secrets.' },
  { id: 'ping', name: 'Ping Identity', idHelp: 'PingOne › Applications › your app › Client ID.', secretHelp: 'Same page, under Client Secret.' },
  { id: 'keycloak', name: 'Keycloak', idHelp: 'Keycloak admin › Clients › Client ID.', secretHelp: 'Clients › your client › Credentials.' },
  { id: 'okta', name: 'Okta', idHelp: 'Okta admin › Applications › your app › Client ID.', secretHelp: 'Same page, under Client secrets.' },
]
export const providerName = (id: ProviderId) => PROVIDERS.find((p) => p.id === id)!.name

export type SsoConnection = { provider: ProviderId; clientId: string; secretLast4: string } | null

/* Sign-in is set up separately for the workspace and for Devportal; at least one must be set up to save */
export type Scope = 'workspace' | 'devportal'
export const SCOPES: { id: Scope; label: string; desc: string }[] = [
  { id: 'workspace', label: 'Workspace', desc: 'Workspace members sign in to APIwiz with SSO.' },
  { id: 'devportal', label: 'Devportal', desc: 'Developers sign in to your Devportal with SSO.' },
]
export type ScopeCfg = { metaFile: string | null; config: string }
export type SsoSettings = Record<Scope, ScopeCfg>

export const WORKSPACE_ID = 'preprod-observability'
const defaultConfig = JSON.stringify({
  loginId: 'apiwiz.email',
  firstName: 'apiwiz.firstName',
  lastName: 'apiwiz.lastName',
  emailId: 'apiwiz.email',
  group: 'apiwiz.groups',
  roles: { Admin: 'Admin', Developer: 'Developer' },
  workspaceId: WORKSPACE_ID,
  overrideIDPRoles: false,
}, null, 2)
export const SSO_DEFAULTS: SsoSettings = {
  workspace: { metaFile: null, config: defaultConfig },
  devportal: { metaFile: null, config: defaultConfig },
}

/* null when the text is valid JSON object, otherwise a short error */
export const configError = (text: string): string | null => {
  try {
    const v = JSON.parse(text)
    return v && typeof v === 'object' && !Array.isArray(v) ? null : 'The configuration must be a JSON object.'
  } catch (e) {
    return `Invalid JSON: ${(e as Error).message.replace(/^JSON\.parse: /, '')}`
  }
}
export const isSetUp = (c: ScopeCfg) => !!c.metaFile && !configError(c.config)
