import type { Icon } from '@phosphor-icons/react'
import {
  ArrowsLeftRight, ArrowsSplit, CirclesThreePlus, Hexagon, Sailboat, Wrench, Globe, Leaf, Octagon, Planet,
  Bank, Bell, ClockCounterClockwise, CloudCheck, CubeTransparent, Eye, Selection, ShieldCheckered, TextIndent,
  AmazonLogo, Cloud, Cube, Database, EnvelopeSimple, GitBranch, GitlabLogo, GithubLogo, HardDrives, Queue, GoogleLogo, Kanban,
  MicrosoftTeamsLogo, Package, Scales, SlackLogo, ShieldCheck, Sparkle, TreeStructure,
} from '@phosphor-icons/react'

export type Tone = 'blue' | 'red' | 'purple' | 'amber' | 'seafoam' | 'orange' | 'cyan' | 'success'
export type Connector = {
  id: string
  name: string
  desc: string
  icon: Icon
  tone: Tone
  cta: 'Connect' | 'View Details' | 'Configure'
  uses?: string[] /* what APIwiz uses this connection for */
  soon?: boolean /* shown as Coming Soon, no action yet */
}

/* MDS text-colour token per tone, used to tint connector icons */
export const TONE: Record<Tone, string> = {
  blue: 'text-text-color-blue', red: 'text-text-color-red', purple: 'text-text-color-purple', amber: 'text-text-color-amber',
  seafoam: 'text-text-color-seafoam', orange: 'text-text-color-orange', cyan: 'text-text-color-cyan', success: 'text-text-color-success',
}

/* LLM providers: each has an API key plus its own fields */
type Opt = { value: string; label: string }
export type LlmField = { id: string; label: string; kind: 'select' | 'text'; options?: Opt[]; placeholder?: string; help?: string; mono?: boolean; pattern?: { re: RegExp; error: string } }
export type LlmProvider = { name: string; keyRe: RegExp; keyError: string; keyPlaceholder: string; keyHelp: string; fields: LlmField[] }
export type LlmProviderId = 'openai' | 'anthropic' | 'foundry'
export const LLM_PROVIDERS: Record<LlmProviderId, LlmProvider> = {
  openai: {
    name: 'OpenAI', keyRe: /^sk-[A-Za-z0-9_-]{12,}$/, keyError: 'OpenAI keys start with “sk-”.', keyPlaceholder: 'sk-…',
    keyHelp: 'Create a key at platform.openai.com › API keys.',
    fields: [{ id: 'model', label: 'Model', kind: 'select', options: [
      { value: 'gpt-4.1', label: 'GPT-4.1' }, { value: 'gpt-4.1-mini', label: 'GPT-4.1 mini' }, { value: 'gpt-4o', label: 'GPT-4o' }, { value: 'gpt-4o-mini', label: 'GPT-4o mini' },
    ] }],
  },
  anthropic: {
    name: 'Anthropic', keyRe: /^sk-ant-[A-Za-z0-9_-]{12,}$/, keyError: 'Anthropic keys start with “sk-ant-”.', keyPlaceholder: 'sk-ant-…',
    keyHelp: 'Create a key at console.anthropic.com › API keys.',
    fields: [{ id: 'model', label: 'Model', kind: 'select', options: [
      { value: 'claude-opus-5-5', label: 'Claude Opus 5.5' }, { value: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5' }, { value: 'claude-haiku-5-5', label: 'Claude Haiku 5.5' },
    ] }],
  },
  foundry: {
    name: 'Microsoft Foundry', keyRe: /^[A-Za-z0-9]{32,}$/, keyError: 'Foundry keys are at least 32 letters and numbers.', keyPlaceholder: 'Paste the API key',
    keyHelp: 'Find these on your Foundry resource › Keys and Endpoint.',
    fields: [
      { id: 'model', label: 'Model', kind: 'select', options: [
        { value: 'gpt-4.1', label: 'GPT-4.1' }, { value: 'gpt-4o', label: 'GPT-4o' }, { value: 'gpt-4o-mini', label: 'GPT-4o mini' }, { value: 'o3-mini', label: 'o3-mini' },
      ] },
      { id: 'endpoint', label: 'Endpoint', kind: 'text', mono: true, placeholder: 'https://my-resource.openai.azure.com', help: 'The endpoint URL of your Foundry resource.',
        pattern: { re: /^https:\/\/\S+$/, error: 'Enter a full URL, starting with https://' } },
      { id: 'deployment', label: 'Deployment', kind: 'text', mono: true, placeholder: 'e.g. gpt-4o-prod', help: 'The deployment name you gave the model in Foundry.' },
      { id: 'apiVersion', label: 'API Version', kind: 'text', mono: true, placeholder: 'e.g. 2024-10-21',
        pattern: { re: /^\d{4}-\d{2}-\d{2}(-preview)?$/, error: 'Use a date like 2024-10-21.' } },
    ],
  },
}

export const CATEGORIES = [
  { id: 'source', label: 'SCM', desc: 'Repositories that hold your specs and proxies.' },
  { id: 'devops', label: 'DevOps', desc: 'Artifact stores and clouds you build and ship with.' },
  { id: 'notification', label: 'Notification', desc: 'Send alerts and reports where your team works.' },
  { id: 'gateway', label: 'API Gateway Integration', desc: 'Connect gateways to capture traffic and push proxies.' },
  { id: 'migration', label: 'API Gateway Migration', desc: 'Use this connector to migrate gateway runtime configurations.' },
  { id: 'identity', label: 'Identity Management Connectors', desc: 'Let your team sign in with your identity provider.' },
  { id: 'llm', label: 'LLM', desc: 'The language model behind APIwiz AI features.' },
  { id: 'infra', label: 'Infrastructure and Services', desc: 'Runtime services, like policy engines.' },
  { id: 'messaging', label: 'Messaging and Queues', desc: 'Stream API events and logs to your brokers.' },
  { id: 'database', label: 'Database', desc: 'Fetch schemas from your databases.' },
  { id: 'cache', label: 'Cache Integrations', desc: 'Cache API data and sessions.' },
] as const
export type CategoryId = (typeof CATEGORIES)[number]['id']

export const CONNECTORS: Record<CategoryId, Connector[]> = {
  /* Azure DevOps moved here from Devops; Git host becomes a field in each connection's form */
  source: [
    { id: 'codecommit', name: 'AWS CodeCommit', desc: 'Pull proxies from CodeCommit repositories', icon: AmazonLogo, tone: 'orange', cta: 'Connect' },
    { id: 'bitbucket', name: 'Bitbucket', desc: 'Sync specs with Bitbucket repositories', icon: GitBranch, tone: 'blue', cta: 'Connect' },
    { id: 'github', name: 'GitHub', desc: 'Sync specs with GitHub repositories', icon: GithubLogo, tone: 'purple', cta: 'Connect' },
    { id: 'gitlab', name: 'GitLab', desc: 'Sync specs with GitLab projects', icon: GitlabLogo, tone: 'orange', cta: 'Connect' },
    { id: 'azdo', name: 'Azure DevOps', desc: 'Sync specs with Azure Repos', icon: TreeStructure, tone: 'blue', cta: 'Connect' },
  ],
  devops: [
    { id: 'jfrog', name: 'JFrog', desc: 'Publish and pull build artifacts from JFrog Artifactory', icon: Package, tone: 'success', cta: 'Connect' },
    { id: 'gcp', name: 'Google Cloud', desc: 'Deploy and run APIs on Google Cloud', icon: GoogleLogo, tone: 'blue', cta: 'Connect' },
    { id: 's3', name: 'AWS S3', desc: 'Store and pull build artifacts and exports in S3 buckets', icon: HardDrives, tone: 'success', cta: 'Connect' },
    { id: 'jenkins', name: 'Jenkins', desc: 'Manage CI/CD with Jenkins', icon: Wrench, tone: 'red', cta: 'Connect', soon: true },
    { id: 'spinnaker', name: 'Spinnaker', desc: 'Manage CI/CD with Spinnaker', icon: Sailboat, tone: 'cyan', cta: 'Connect', soon: true },
    { id: 'nexus', name: 'Nexus', desc: 'Manage Nexus artifact repositories', icon: Hexagon, tone: 'success', cta: 'Connect', soon: true },
  ],
  /* Slack, MS Teams and JIRA moved here from Devops; Email SMTP was its own category */
  notification: [
    { id: 'slack', name: 'Slack', desc: 'Post alerts and updates to Slack channels', icon: SlackLogo, tone: 'purple', cta: 'Connect' },
    { id: 'teams', name: 'MS Teams', desc: 'Post alerts and updates to Microsoft Teams channels', icon: MicrosoftTeamsLogo, tone: 'blue', cta: 'Connect' },
    { id: 'smtp', name: 'Email SMTP', desc: 'Send email notifications through your own mail server', icon: EnvelopeSimple, tone: 'amber', cta: 'Configure' },
    { id: 'sendgrid', name: 'SendGrid', desc: 'Send email notifications through your SendGrid account', icon: EnvelopeSimple, tone: 'blue', cta: 'Connect' },
    { id: 'jira', name: 'JIRA', desc: 'Create Jira issues from alerts and failed tests', icon: Kanban, tone: 'blue', cta: 'Connect' },
  ],
  gateway: [
    /* same set and order as the current product; logos where an open-licence mark exists, else a tinted Phosphor icon */
    { id: 'apigee', name: 'Apigee', desc: 'Manage Apigee runtime configurations', icon: Cloud, tone: 'cyan', cta: 'View Details' },
    { id: 'apigeex', name: 'Apigee X', desc: 'Manage Apigee X runtime configurations', icon: Cloud, tone: 'cyan', cta: 'View Details' },
    { id: 'kong', name: 'Kong', desc: 'Manage Kong services', icon: Cube, tone: 'success', cta: 'View Details' },
    { id: 'azure', name: 'Azure', desc: 'Manage Azure services', icon: Cloud, tone: 'blue', cta: 'View Details' },
    { id: 'nginx', name: 'NGINX', desc: 'Manage NGINX runtime configurations', icon: HardDrives, tone: 'success', cta: 'View Details' },
    { id: 'axway', name: 'Axway', desc: 'Manage Axway services', icon: ArrowsSplit, tone: 'red', cta: 'Connect' },
    { id: 'aws', name: 'AWS', desc: 'Manage AWS services', icon: AmazonLogo, tone: 'orange', cta: 'View Details' },
    { id: 'krakend', name: 'KrakenD', desc: 'Manage KrakenD services', icon: Octagon, tone: 'blue', cta: 'View Details' },
    { id: 'ibm', name: 'IBM API Connect', desc: 'Manage IBM API Connect runtime configurations', icon: Globe, tone: 'blue', cta: 'Connect', soon: true },
    { id: 'wso2', name: 'WSO2', desc: 'Manage WSO2 runtime configurations', icon: CirclesThreePlus, tone: 'orange', cta: 'Connect', soon: true },
    { id: 'tyk', name: 'Tyk', desc: 'Manage Tyk runtime configurations', icon: Leaf, tone: 'seafoam', cta: 'Connect', soon: true },
    { id: 'solo', name: 'Solo.io', desc: 'Manage Solo runtime configurations', icon: Planet, tone: 'blue', cta: 'Connect', soon: true },
  ],
  migration: [
    { id: 'ibm-datapower', name: 'IBM DataPower', desc: 'Connect and migrate IBM DataPower artifacts', icon: ArrowsLeftRight, tone: 'blue', cta: 'Connect', soon: true },
    { id: 'ibm-apic', name: 'IBM API Connect', desc: 'Manage IBM API Connect runtime configurations', icon: Globe, tone: 'blue', cta: 'View Details' },
  ],
  infra: [
    { id: 'opa', name: 'Open Policy Agent', desc: 'Check APIs and requests against your OPA policies', icon: Scales, tone: 'seafoam', cta: 'Connect' },
  ],
  messaging: [
    { id: 'kafka', name: 'Kafka', desc: 'Stream API events and logs through your Kafka topics', icon: Queue, tone: 'purple', cta: 'Connect' },
  ],
  llm: [
    { id: 'openai', name: 'OpenAI', desc: 'Use GPT models for APIwiz AI features', icon: Sparkle, tone: 'purple', cta: 'Connect' },
    { id: 'anthropic', name: 'Anthropic', desc: 'Use Claude models for APIwiz AI features', icon: Sparkle, tone: 'orange', cta: 'Connect' },
    { id: 'foundry', name: 'Microsoft Foundry', desc: 'Use models deployed in your Azure Foundry resource', icon: Sparkle, tone: 'blue', cta: 'Connect' },
  ],
  database: [
    { id: 'mongodb', name: 'MongoDB', desc: 'Fetch schemas from MongoDB', icon: Database, tone: 'success', cta: 'Connect' },
    { id: 'mysql', name: 'MySQL', desc: 'Fetch schemas from MySQL', icon: Database, tone: 'blue', cta: 'Connect' },
    { id: 'postgresql', name: 'PostgreSQL', desc: 'Fetch schemas from PostgreSQL', icon: Database, tone: 'blue', cta: 'Connect' },
    { id: 'azuresql', name: 'Azure SQL', desc: 'Fetch schemas from Azure SQL', icon: Database, tone: 'blue', cta: 'Connect' },
    { id: 'oracledb', name: 'Oracle DB', desc: 'Fetch schemas from Oracle DB', icon: Database, tone: 'red', cta: 'Connect' },
    { id: 'mssql', name: 'Microsoft SQL', desc: 'Fetch schemas from Microsoft SQL Server', icon: Database, tone: 'red', cta: 'Connect' },
  ],
  cache: [
    { id: 'redis', name: 'Redis', desc: 'Cache API data and sessions in Redis', icon: Database, tone: 'red', cta: 'Connect' },
  ],
  /* one tile; the provider (Azure AD, Ping Identity, Keycloak, Okta) is picked inside the side sheet */
  identity: [
    { id: 'sso', name: 'Single Sign-On', desc: 'Let your team sign in with Azure AD, Ping Identity, Keycloak or Okta', icon: ShieldCheck, tone: 'blue', cta: 'Connect' },
  ],
}

/* Modules whose data can be cleaned up — names, icons and descriptions as in the current product.
   Descriptions ending in "…" were cut off in the reference screenshots; swap in the full text when we have it. */
export type CleanupModule = { id: string; name: string; group?: string; desc: string; icon: Icon }
export const MODULES: CleanupModule[] = [
  { id: 'portfolio', name: 'API Portfolio', icon: Selection, desc: 'Records that link each API request to the portfolios and services it belongs to, used for the traffic…' },
  { id: 'linting', name: 'API Linting', icon: TextIndent, desc: 'History of lint runs on your API specs and the issues each run reported. A spec that has not been linted…' },
  { id: 'sandbox', name: 'API Sandbox', icon: CubeTransparent, desc: 'Logs of requests sent to API Sandbox mocks, with the request, the response and every step the request…' },
  { id: 'builder', name: 'API Builder', icon: Cube, desc: 'Execution logs of requests that ran through proxies built in API Builder, with the request, the response…' },
  { id: 'testing', name: 'API Testing', icon: CloudCheck, desc: 'Execution logs of requests made by test suite runs, with the request, the response and every step.' },
  { id: 'security', name: 'API Security', icon: ShieldCheckered, desc: 'Security findings on live API traffic: rule results and the action taken on each request, detected threats,…' },
  { id: 'compliance', name: 'API Compliance', icon: Bank, desc: 'Compliance results for live API traffic: whether each request matched its spec, and the details of every…' },
  { id: 'metrics', name: 'Metrics', icon: Eye, desc: 'API metric values, both raw data points and the minute, 10 minute, hourly and daily summaries built…' },
  { id: 'audit', name: 'APIwiz Audit Logs', icon: ClockCounterClockwise, desc: 'Record of actions people took in this workspace: who called what, when, and the result, plus old sign…' },
  { id: 'notifications', name: 'Notifications', icon: Bell, desc: 'History of notifications sent from this workspace, with their status and any delivery errors.' },
]
/* label used in the list, e.g. "Observability · Traces" */
export const moduleLabel = (m: CleanupModule) => (m.group ? `${m.group} · ${m.name}` : m.name)
