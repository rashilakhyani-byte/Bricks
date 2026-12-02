import {
  Bank, BookBookmark, Books, CloudCheck, Cube, Eye, FileDashed, Gavel, Graph, Handshake, ListMagnifyingGlass, Money, Pulse, PuzzlePiece, Rows, ShareNetwork, ShieldCheckered, TextIndent,
} from '@phosphor-icons/react'
import { ApiInventoryIcon, DesignIcon, GatewayIcon, InsightsIcon } from '../logs/railIcons'

/* left rail, in preprod's order (API Transaction Logs is the active item) */
export const RAIL_TX = [
  { icon: InsightsIcon, label: 'API Insights' }, { icon: DesignIcon, label: 'API Design' }, { icon: FileDashed, label: 'API Linting' },
  { icon: Cube, label: 'API Sandbox' }, { icon: TextIndent, label: 'API Builder' }, { icon: CloudCheck, label: 'API Testing' },
  { icon: Books, label: 'API Catalog' }, { icon: GatewayIcon, label: 'API Gateways' }, { icon: ListMagnifyingGlass, label: 'API Transaction Logs' },
  { icon: Rows, label: 'Application Logs' }, { icon: Graph, label: 'API Tracing' }, { icon: Pulse, label: 'API Monitoring' },
  { icon: ShieldCheckered, label: 'API Security' }, { icon: Bank, label: 'API Compliance' }, { icon: Eye, label: 'Metrics' },
  { icon: BookBookmark, label: 'Registry' }, { icon: Money, label: 'API Monetization' }, { icon: Handshake, label: 'Consent Management' },
  { icon: Gavel, label: 'Governance' }, { icon: ShareNetwork, label: 'Context Graph' }, { icon: PuzzlePiece, label: 'Connectors' },
  { icon: ApiInventoryIcon, label: 'API Inventory' },
]
