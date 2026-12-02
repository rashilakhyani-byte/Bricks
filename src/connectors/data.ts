import type { Icon } from '@phosphor-icons/react'
import {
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
}

/* MDS text-colour token per tone, used to tint connector icons */
export const TONE: Record<Tone, string> = {
  blue: 'text-text-color-blue', red: 'text-text-color-red', purple: 'text-text-color-purple', amber: 'text-text-color-amber',
  seafoam: 'text-text-color-seafoam', orange: 'text-text-color-orange', cyan: 'text-text-color-cyan', success: 'text-text-color-success',
}

/* OpenAI models offered in the LLM connector */
export const OPENAI_MODELS = [
  { value: 'gpt-4.1', label: 'GPT-4.1' },
  { value: 'gpt-4.1-mini', label: 'GPT-4.1 mini' },
  { value: 'gpt-4o', label: 'GPT-4o' },
  { value: 'gpt-4o-mini', label: 'GPT-4o mini' },
]

export const CATEGORIES = [
  { id: 'source', label: 'SCM', desc: 'Repositories that hold your specs and proxies.' },
  { id: 'devops', label: 'DevOps', desc: 'Artifact stores and clouds you build and ship with.' },
  { id: 'notification', label: 'Notification', desc: 'Send alerts and reports where your team works.' },
  { id: 'gateway', label: 'API Gateway Integration', desc: 'Connect gateways to capture traffic and push proxies.' },
  { id: 'identity', label: 'Identity Management Connectors', desc: 'Let your team sign in with your identity provider.' },
  { id: 'llm', label: 'LLM', desc: 'The language model behind APIwiz AI features.' },
  { id: 'infra', label: 'Infrastructure and Services', desc: 'Runtime services, like policy engines.' },
  { id: 'messaging', label: 'Messaging and Queues', desc: 'Stream API events and logs to your brokers.' },
  { id: 'database', label: 'Database', desc: 'Data stores APIwiz reads from and caches in.' },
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
    { id: 'apigee', name: 'Apigee', desc: 'Capture traffic and deploy proxies', icon: Cloud, tone: 'cyan', cta: 'Connect' },
    { id: 'kong', name: 'Kong', desc: 'Capture traffic from Kong gateways', icon: Cube, tone: 'success', cta: 'Connect' },
  ],
  infra: [
    { id: 'opa', name: 'Open Policy Agent', desc: 'Check APIs and requests against your OPA policies', icon: Scales, tone: 'seafoam', cta: 'Connect' },
  ],
  messaging: [
    { id: 'kafka', name: 'Kafka', desc: 'Stream API events and logs through your Kafka topics', icon: Queue, tone: 'purple', cta: 'Connect' },
  ],
  llm: [
    { id: 'openai', name: 'OpenAI', desc: 'Powers spec generation, AI Assist and test suggestions', icon: Sparkle, tone: 'purple', cta: 'Connect' },
  ],
  database: [
    { id: 'redis', name: 'Redis', desc: 'Cache API data and sessions in Redis', icon: Database, tone: 'red', cta: 'Connect' },
  ],
  /* one tile; the provider (Azure AD, Ping Identity, Keycloak, Okta) is picked inside the side sheet */
  identity: [
    { id: 'sso', name: 'Single Sign-On', desc: 'Let your team sign in with Azure AD, Ping Identity, Keycloak or Okta', icon: ShieldCheck, tone: 'blue', cta: 'Connect' },
  ],
}

/* Modules whose data can be cleaned up */
export type CleanupModule = { id: string; name: string; group?: string; desc: string }
export const MODULES: CleanupModule[] = [
  { id: 'traces', name: 'Traces', desc: 'Request traces captured across your gateways and services' },
  { id: 'metrics', name: 'Metrics', desc: 'Infrastructure and API metrics collected over time' },
  { id: 'security', name: 'API Security', desc: 'Scan results and detected vulnerabilities' },
  { id: 'monitoring', name: 'API Monitoring', desc: 'Results of scheduled monitor runs' },
  { id: 'sandbox', name: 'API Sandbox', desc: 'Mock requests made against API sandboxes' },
  { id: 'testsuite', name: 'API Testsuite', desc: 'Test suite runs and their reports' },
  { id: 'builder', name: 'API Builder', desc: 'Build and deployment history of your APIs' },
  { id: 'compliance', name: 'API Compliance', desc: 'Compliance checks and their results' },
  { id: 'linting', name: 'API Linting', desc: 'Lint runs and reported issues on your specs' },
  { id: 'audit', name: 'APIwiz Audit Logs', desc: 'Record of actions people took in this workspace' },
  { id: 'notifications', name: 'Notifications', desc: 'Notifications sent to people in this workspace' },
]
/* label used in the list, e.g. "Observability · Traces" */
export const moduleLabel = (m: CleanupModule) => (m.group ? `${m.group} · ${m.name}` : m.name)
