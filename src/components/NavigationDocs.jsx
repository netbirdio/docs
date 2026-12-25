import { useRouter } from 'next/router'
import clsx from 'clsx'
import {
    ActivePageMarker,
    NavLink,
    TopLevelNavItem,
    VisibleSectionHighlight,
} from '@/components/NavigationAPI'
import { AnimatePresence, motion } from 'framer-motion'
import { Button } from '@/components/mdx'
import { useEffect, useState } from 'react'
import {
    NavigationStateProvider,
    useNavigationState,
} from '@/components/NavigationState'
import ChevronDownIcon from '@/components/icons/ChevronDownIcon'
import { useIsInsideMobileNavigation } from '@/components/MobileNavigation'

export const docsNavigation = [
    {
        title: 'ABOUT',
        links: [
            { title: 'How NetBird Works', href: '/about-netbird/how-netbird-works' },
            {
                title: 'NetBird vs. Traditional VPN',
                href: '/about-netbird/netbird-vs-traditional-vpn',
            },
            {
                title: 'Self-Hosted vs. Cloud',
                href: '/about-netbird/self-hosted-vs-cloud',
            },
            {
                title: 'NAT and Connectivity',
                href: '/about-netbird/understanding-nat-and-connectivity',
            },
            {
                title: 'Ports & Firewalls',
                href: '/about-netbird/ports-and-firewalls',
            },
            { title: 'FAQ', href: '/about-netbird/faq' },
            /*{ title: 'Whats new in version xx', href: '/welcome/how-netbird-works' },
                  { title: 'Release notes', href: '/about-netbird/netbird-vs-traditional-vpn' },*/
        ],
    },
    {
        title: 'GET STARTED',
        links: [
            { title: 'Quickstart Guide', href: '/get-started' },
            {
                title: 'Install NetBird',
                isOpen: false,
                href: '/get-started/install',
                links: [
                    { title: 'Linux', href: '/get-started/install/linux' },
                    { title: 'Windows', href: '/get-started/install/windows' },
                    { title: 'MacOS', href: '/get-started/install/macos' },
                    { title: 'Docker', href: '/get-started/install/docker' },
                    { title: 'OpenShift', href: '/get-started/install/openshift' },
                    { title: 'iOS', href: '/get-started/install/ios' },
                    { title: 'tvOS', href: '/get-started/install/tvos' },
                    { title: 'Android', href: '/get-started/install/android' },
                    { title: 'Android TV', href: '/get-started/install/android-tv' },
                ],
            },
            {
                title: 'Platforms',
                isOpen: false,
                links: [
                    { title: 'Proxmox VE', href: '/get-started/install/proxmox-ve' },
                    { title: 'Synology', href: '/get-started/install/synology' },
                    { title: 'TrueNAS', href: '/get-started/install/truenas' },
                    { title: 'Unraid', href: '/get-started/install/unraid' },
                    { title: 'pfSense', href: '/get-started/install/pfsense' },
                    { title: 'OPNsense', href: '/get-started/install/opnsense' },
                    { title: 'OpenWrt', href: '/get-started/install/openwrt' },
                    { title: 'MikroTik', href: '/get-started/install/mikrotik' },
                    { title: 'Raspberry Pi', href: '/get-started/install/raspberrypi' },
                ],
            },
            { title: 'CLI', href: '/get-started/cli' },
        ],
    },
    {
        title: 'MANAGE NETBIRD',
        links: [
            { title: 'Assistant', href: '/manage/assistant' },
            {
                title: 'Control Center',
                isOpen: false,
                links: [
                    { title: 'Overview', href: '/manage/control-center' },
                    { title: 'Draft Mode', href: '/manage/control-center/draft-mode' },
                ],
            },
            {
                title: 'Peers',
                isOpen: false,
                links: [
                    {
                        title: 'Add Peers',
                        href: '/manage/peers/add-machines-to-your-network',
                    },
                    {
                        title: 'Setup Keys',
                        href: '/manage/peers/register-machines-using-setup-keys',
                    },
                    {
                        title: 'Bootstrap via Config File',
                        href: '/manage/peers/bootstrap-via-config-file',
                    },
                    {
                        title: 'MDM Deployment',
                        isOpen: false,
                        links: [
                            {
                                title: 'MDM Integration',
                                href: '/client/mdm-integration',
                            },
                            {
                                title: 'Enforce Settings on Windows',
                                href: '/manage/peers/mdm-deployment/windows-mdm-policy',
                            },
                            {
                                title: 'Enforce Settings on macOS',
                                href: '/manage/peers/mdm-deployment/macos-mdm-policy',
                            },
                            {
                                title: 'Enforce Settings on iOS',
                                href: '/manage/peers/mdm-deployment/ios-mdm-policy',
                            },
                            {
                                title: 'Enforce Settings on Android',
                                href: '/manage/peers/mdm-deployment/android-mdm-policy',
                            },
                            {
                                title: 'Deploy with Group Policy (GPO)',
                                href: '/manage/peers/mdm-deployment/windows-gpo-deployment',
                            },
                            {
                                title: 'macOS CLI-Only .pkg',
                                href: '/manage/peers/mdm-deployment/macos-cli-pkg-deployment',
                            },
                            {
                                title: 'Deploy with Jamf Pro',
                                href: '/manage/peers/mdm-deployment/jamf-pro-netbird-integration',
                            },
                            {
                                title: 'Deploy with Kandji',
                                href: '/manage/peers/mdm-deployment/kandji-netbird-integration',
                            },
                            {
                                title: 'Deploy with Intune',
                                href: '/manage/peers/mdm-deployment/intune-netbird-integration',
                            },
                        ],
                    },
                    {
                        title: 'Browser Client',
                        isOpen: false,
                        links: [
                            { title: 'Overview', href: '/manage/peers/browser-client' },
                            {
                                title: 'Architecture',
                                href: '/manage/peers/browser-client/architecture',
                            },
                        ],
                    },
                    { title: 'Approve Peers', href: '/manage/peers/approve-peers' },
                    { title: 'SSH', href: '/manage/peers/ssh' },
                    { title: 'VNC', href: '/manage/peers/vnc' },
                    { title: 'Lazy Connections', href: '/manage/peers/lazy-connection' },
                    { title: 'Remote Jobs', href: '/manage/peers/remote-jobs' },
                    { title: 'Auto Update', href: '/manage/peers/auto-update' },
                ],
            },
            {
                title: 'Access Control',
                isOpen: false,
                links: [
                    { title: 'Groups & Policies', href: '/manage/access-control' },
                    {
                        title: 'Manage Access',
                        href: '/manage/access-control/manage-network-access',
                    },
                    {
                        title: 'Posture Checks',
                        href: '/manage/access-control/posture-checks',
                        isOpen: false,
                        links: [
                            {
                                title: 'Understanding Posture Checks',
                                href: '/manage/access-control/posture-checks',
                            },
                            {
                                title: 'Disable route when in the office',
                                href: '/manage/access-control/posture-checks/connecting-from-the-office',
                            },
                            {
                                title: 'Requiring a device certificate',
                                href: '/manage/access-control/posture-checks/device-certificates',
                            },
                        ],
                    },
                    {
                        title: 'Integrate MDM & EDR',
                        href: '/manage/access-control/endpoint-detection-and-response',
                        isOpen: false,
                        links: [
                            {
                                title: 'CrowdStrike Falcon',
                                href: '/manage/access-control/endpoint-detection-and-response/crowdstrike-edr',
                            },
                            {
                                title: 'FleetDM',
                                href: '/manage/access-control/endpoint-detection-and-response/fleetdm-edr',
                            },
                            {
                                title: 'Huntress',
                                href: '/manage/access-control/endpoint-detection-and-response/huntress-edr',
                            },
                            {
                                title: 'Microsoft Intune',
                                href: '/manage/access-control/endpoint-detection-and-response/intune-mdm',
                            },
                            {
                                title: 'SentinelOne Singularity',
                                href: '/manage/access-control/endpoint-detection-and-response/sentinelone-edr',
                            },
                            {
                                title: 'Grace Period',
                                href: '/manage/access-control/endpoint-detection-and-response/grace-period',
                            },
                            {
                                title: 'Bypass Compliance',
                                href: '/manage/access-control/endpoint-detection-and-response/bypass-compliance',
                            },
                        ],
                    },
                ],
            },
            {
                title: 'Network Routing',
                isOpen: false,
                links: [
                    {
                        title: 'Networks',
                        isOpen: false,
                        links: [
                            { title: 'Overview', href: '/manage/networks' },
                            {
                                title: 'How Routing Peers Work',
                                href: '/manage/networks/how-routing-peers-work',
                            },
                            {
                                title: 'Sizing Routing Peers',
                                href: '/manage/networks/sizing-routing-peers',
                            },
                            {
                                title: 'Masquerade',
                                href: '/manage/networks/masquerade',
                            },
                        ],
                    },
                    {
                        title: 'Exit Nodes',
                        isOpen: false,
                        links: [
                            { title: 'Overview', href: '/manage/exit-nodes' },
                            {
                                title: 'Create and Manage',
                                href: '/manage/exit-nodes/create-and-manage',
                            },
                            {
                                title: 'Auto Apply and Client Selection',
                                href: '/manage/exit-nodes/auto-apply-and-client-selection',
                            },
                            {
                                title: 'Deployment Patterns',
                                href: '/manage/exit-nodes/deployment-patterns',
                            },
                            {
                                title: 'Security, DNS and Performance',
                                href: '/manage/exit-nodes/security-dns-and-performance',
                            },
                            {
                                title: 'Migrate from Network Routes',
                                href: '/manage/exit-nodes/migrate-from-network-routes',
                            },
                        ],
                    },
                    {
                        title: 'Routes',
                        isOpen: false,
                        links: [
                            { title: 'Overview', href: '/manage/network-routes' },
                            {
                                title: 'Site-to-Site (legacy)',
                                href: '/manage/network-routes/use-cases/site-to-site',
                            },
                            {
                                title: 'Access Control',
                                href: '/manage/network-routes/access-control',
                            },
                            {
                                title: 'Overlapping Routes',
                                href: '/manage/network-routes/overlapping-routes',
                            },
                            {
                                title: 'Advanced Configuration',
                                href: '/manage/network-routes/advanced-configuration',
                            },
                        ],
                    },
                ],
            },
            {
                title: 'Reverse Proxy',
                isOpen: false,
                links: [
                    { title: 'Overview', href: '/manage/reverse-proxy' },
                    {
                        title: 'Bring Your Own Proxy',
                        href: '/manage/reverse-proxy/bring-your-own-proxy',
                    },
                    {
                        title: 'OpenShift',
                        href: '/manage/reverse-proxy/openshift',
                    },
                    {
                        title: 'Custom Domains',
                        href: '/manage/reverse-proxy/custom-domains',
                    },
                    {
                        title: 'Authentication',
                        href: '/manage/reverse-proxy/authentication',
                    },
                    { title: 'Access Logs', href: '/manage/reverse-proxy/access-logs' },
                    {
                        title: 'Service Configuration',
                        href: '/manage/reverse-proxy/service-configuration',
                    },
                    {
                        title: 'Expose from CLI',
                        href: '/manage/reverse-proxy/expose-from-cli',
                    },
                    {
                        title: 'Troubleshooting',
                        href: '/manage/reverse-proxy/troubleshooting',
                    },
                ],
            },
            {
                title: 'DNS',
                isOpen: false,
                links: [
                    { title: 'Overview', href: '/manage/dns' },
                    {
                        title: 'Internal DNS Servers',
                        href: '/manage/dns/internal-dns-servers',
                    },
                    { title: 'DNS Settings', href: '/manage/dns/dns-settings' },
                    { title: 'Custom Zones', href: '/manage/dns/custom-zones' },
                    {
                        title: 'Extra DNS Labels',
                        href: '/manage/dns/extra-dns-labels',
                    },
                    {
                        title: 'DNS Aliases for Routed Networks',
                        href: '/manage/dns/dns-aliases-for-routed-networks',
                    },
                    { title: 'Troubleshooting', href: '/manage/dns/troubleshooting' },
                ],
            },
            {
                title: 'Team',
                isOpen: false,
                links: [
                    {
                        title: 'Add Users to Your Network',
                        href: '/manage/team/add-users-to-your-network',
                    },
                    { title: 'User Roles', href: '/manage/team/user-roles' },
                    { title: 'Approve Users', href: '/manage/team/approve-users' },
                    {
                        title: 'Enable NetBird for Entra ID',
                        href: '/manage/team/entra-id-app-enablement',
                    },
                    {
                        title: 'Provision Users & Groups',
                        href: '/manage/team/idp-sync',
                        isOpen: false,
                        links: [
                            {
                                title: 'Microsoft Entra ID (API)',
                                href: '/manage/team/idp-sync/microsoft-entra-id-sync',
                            },
                            {
                                title: 'Microsoft Entra ID (SCIM)',
                                href: '/manage/team/idp-sync/microsoft-entra-id-scim-sync',
                            },
                            { title: 'Okta', href: '/manage/team/idp-sync/okta-sync' },
                            {
                                title: 'Google Workspace',
                                href: '/manage/team/idp-sync/google-workspace-sync',
                            },
                            {
                                title: 'JumpCloud',
                                href: '/manage/team/idp-sync/jumpcloud-sync',
                            },
                            {
                                title: 'Keycloak',
                                href: '/manage/team/idp-sync/keycloak-sync',
                            },
                            {
                                title: 'IIJ ID',
                                href: '/manage/team/idp-sync/iij-id-sync',
                            },
                        ],
                    },
                    {
                        title: 'Auto-Offboard Users',
                        href: '/manage/team/auto-offboard-users',
                        isOpen: false,
                    },
                    {
                        title: 'Single Sign-On',
                        href: '/manage/team/single-sign-on',
                        isOpen: false,
                        //                        links: [
                        //                            { title: 'Authentik', href: '/manage/team/single-sign-on/authentik' },
                        //                            { title: 'Keycloak', href: '/manage/team/single-sign-on/keycloak' },
                        //                            { title: 'Auth0', href: '/manage/team/single-sign-on/auth0' },
                        //                            { title: 'JumpCloud', href: '/manage/team/single-sign-on/jumpcloud' },
                        //                        ]
                    },
                    {
                        title: 'Sign-in Domains',
                        href: '/manage/team/sign-in-domains',
                    },
                ],
            },
            {
                title: 'Activity',
                links: [
                    { title: 'Audit Events Logging', href: '/manage/activity' },
                    {
                        title: 'Traffic Events Logging',
                        href: '/manage/activity/traffic-events-logging',
                    },
                    {
                        title: 'Stream Activity Events',
                        href: '/manage/activity/event-streaming',
                        isOpen: false,
                        links: [
                            {
                                title: 'Datadog',
                                href: '/manage/activity/event-streaming/datadog',
                            },
                            {
                                title: 'Amazon S3',
                                href: '/manage/activity/event-streaming/amazon-s3',
                            },
                            {
                                title: 'Amazon Firehose',
                                href: '/manage/activity/event-streaming/amazon-firehose',
                            },
                            {
                                title: 'SentinelOne Data Lake',
                                href: '/manage/activity/event-streaming/sentinelone-data-lake',
                            },
                            {
                                title: 'Generic HTTP',
                                href: '/manage/activity/event-streaming/generic-http',
                            },
                            {
                                title: 'Wazuh',
                                href: '/manage/activity/event-streaming/wazuh',
                            },
                            {
                                title: 'Splunk',
                                href: '/manage/activity/event-streaming/splunk',
                            },
                        ],
                    },
                ],
            },
            {
                title: 'Settings',
                isOpen: false,
                links: [
                    {
                        title: 'Authentication',
                        isOpen: false,
                        links: [
                            {
                                title: 'Peer Session Expiration',
                                href: '/manage/settings/enforce-periodic-user-authentication',
                            },
                            {
                                title: 'Multi-Factor Authentication',
                                href: '/manage/settings/multi-factor-authentication',
                            },
                        ],
                    },
                    {
                        title: 'Permissions',
                        href: '/manage/settings/permissions',
                    },
                    {
                        title: 'Groups',
                        href: '/manage/settings/groups',
                    },
                    {
                        title: 'Networks',
                        isOpen: false,
                        links: [
                            {
                                title: 'Network Settings',
                                href: '/manage/settings/networks',
                            },
                            {
                                title: 'IPv6 Overlay Addressing',
                                href: '/manage/settings/ipv6',
                            },
                        ],
                    },
                    {
                        title: 'Clients',
                        href: '/manage/settings/clients',
                    },
                    {
                        title: 'Metrics',
                        href: '/manage/client-metrics',
                    },
                    {
                        title: 'Notifications',
                        href: '/manage/settings/notifications',
                    },
                    {
                        title: 'Plans and Billing',
                        href: '/manage/settings/plans-and-billing',
                    },
                    { title: 'Delete Account', href: '/manage/settings/delete-account' },
                ],
            },
            {
                title: 'Public API',
                isOpen: false,
                links: [{ title: 'Access Public API', href: '/manage/public-api' }],
            },
            {
                title: 'MCP Server',
                isOpen: false,
                links: [
                    { title: 'Overview', href: '/manage/mcp-server' },
                    {
                        title: 'Connect AI Clients',
                        href: '/manage/mcp-server/connect-clients',
                    },
                    {
                        title: 'Self-Hosted Setup',
                        href: '/selfhosted/maintenance/mcp-server',
                    },
                ],
            },
            {
                title: 'For Partners',
                isOpen: false,
                links: [
                    {
                        title: 'MSP Portal',
                        href: '/manage/for-partners/msp-portal',
                    },
                    {
                        title: 'Distributor Portal',
                        href: '/manage/for-partners/distributor-portal',
                    },
                    {
                        title: 'Deploy with Acronis',
                        href: '/manage/for-partners/acronis-integration',
                    },
                ],
            },
        ],
    },
    {
        title: 'AGENT NETWORK',
        // Featured highlight: any group with `featured: true` is pinned to the
        // top of the sidebar, with an optional `badge` pill. isOpen:false keeps
        // it collapsed by default, while the other top-level sections start
        // expanded. To spotlight a different product later, move these lines to
        // its group; remove them to drop the highlight entirely.
        featured: true,
        badge: 'New',
        isOpen: false,
        links: [
            {
                title: 'Getting Started',
                href: '/agent-network',
                isOpen: true,
                links: [
                    { title: 'What is Agent Network?', href: '/agent-network' },
                    { title: 'How It Works', href: '/agent-network/how-it-works' },
                    { title: 'Quickstart', href: '/agent-network/quickstart' },
                    {
                        title: 'Existing Self-Hosted Deployment',
                        href: '/agent-network/existing-self-hosted',
                    },
                    { title: 'Providers', href: '/agent-network/providers' },
                    { title: 'Clusters', href: '/agent-network/clusters' },
                    { title: 'Control Center', href: '/agent-network/control-center' },
                ],
            },
            {
                title: 'Policies',
                href: '/agent-network/policies',
                links: [
                    {
                        title: 'Token & Budget Limits',
                        href: '/agent-network/policies/limits',
                    },
                    { title: 'Guardrails', href: '/agent-network/policies/guardrails' },
                ],
            },
            {
                title: 'Usage & Logs',
                href: '/agent-network/usage-and-logs',
                links: [
                    {
                        title: 'Usage Overview',
                        href: '/agent-network/usage-and-logs/usage-overview',
                    },
                    {
                        title: 'Access Logs',
                        href: '/agent-network/usage-and-logs/access-logs',
                    },
                    {
                        title: 'Log Collection & Retention',
                        href: '/agent-network/usage-and-logs/log-collection',
                    },
                    { title: 'Global Limits', href: '/agent-network/global-limits' },
                ],
            },
            {
                title: 'Integrations',
                href: '/agent-network/integrations',
                links: [
                    {
                        title: 'Claude Code',
                        href: '/agent-network/integrations/claude-code',
                    },
                    { title: 'Codex', href: '/agent-network/integrations/codex' },
                    { title: 'LiteLLM', href: '/agent-network/integrations/litellm' },
                    {
                        title: 'agentgateway',
                        href: '/agent-network/integrations/agentgateway',
                    },
                    { title: 'vLLM', href: '/agent-network/integrations/vllm' },
                    {
                        title: 'Google Vertex AI',
                        href: '/agent-network/integrations/vertex-ai',
                    },
                    { title: 'AWS Bedrock', href: '/agent-network/integrations/bedrock' },
                    {
                        title: 'Kimi (Moonshot AI)',
                        href: '/agent-network/integrations/kimi',
                    },
                ],
            },
        ],
    },
    {
        title: 'SELF-HOST NETBIRD',
        links: [
            { title: 'Quickstart Guide', href: '/selfhosted/selfhosted-quickstart' },
            { title: 'Automated Setup', href: '/selfhosted/automated-setup' },
            { title: 'Kubernetes (Helm)', href: '/selfhosted/helm' },
            {
                title: 'Commercial License',
                isOpen: false,
                links: [
                    {
                        title: 'Overview',
                        href: '/selfhosted/enterprise',
                    },
                    {
                        title: 'Getting Started',
                        href: '/selfhosted/enterprise/getting-started',
                    },
                    {
                        title: 'Kubernetes (Helm)',
                        href: '/selfhosted/enterprise/helm',
                    },
                    {
                        title: 'Return to Community Edition',
                        href: '/selfhosted/enterprise/return-to-community',
                    },
                    {
                        title: 'High Availability',
                        href: '/selfhosted/maintenance/scaling/high-availability',
                    },
                    {
                        title: 'External Relays (Licensed)',
                        href: '/selfhosted/enterprise/external-relays',
                    },
                    {
                        title: 'Grafana Dashboard',
                        href: '/selfhosted/enterprise/grafana-dashboard',
                    },
                    {
                        title: 'Integrations with Private Endpoints',
                        href: '/selfhosted/enterprise/private-destinations',
                    },
                ],
            },
            {
                title: 'Infrastructure as Code',
                isOpen: false,
                links: [
                    { title: 'Ansible', href: '/selfhosted/iac/ansible' },
                ],
            },
            {
                title: 'Cloud Marketplaces',
                isOpen: false,
                links: [
                    { title: 'Overview', href: '/selfhosted/marketplaces' },
                    { title: 'Vultr', href: '/selfhosted/marketplaces/vultr' },
                ],
            },
            {
                title: 'Maintenance',
                isOpen: false,
                links: [
                    {
                        title: 'Configuration Files',
                        href: '/selfhosted/maintenance/configuration-files',
                    },
                    {
                        title: 'Environment Variables',
                        href: '/selfhosted/environment-variables',
                    },
                    {
                        title: 'Admin CLI',
                        href: '/selfhosted/maintenance/admin-cli',
                    },
                    {
                        title: 'Peer Authentication',
                        href: '/selfhosted/maintenance/peer-authentication',
                    },
                    {
                        title: 'MCP Server',
                        href: '/selfhosted/maintenance/mcp-server',
                    },
                    {
                        title: 'Scaling Your Deployment',
                        href: '/selfhosted/maintenance/scaling/scaling-your-self-hosted-deployment',
                        isOpen: false,
                        links: [
                            {
                                title: 'Set Up External Relays',
                                href: '/selfhosted/maintenance/scaling/set-up-external-relays',
                            },
                            {
                                title: 'Hairpin NAT and Split DNS',
                                href: '/selfhosted/maintenance/scaling/hairpin-nat-and-split-dns',
                            },
                            {
                                title: 'Migrate SQLite to PostgreSQL',
                                href: '/selfhosted/maintenance/scaling/migrate-sqlite-to-postgresql',
                            },
                            {
                                title: 'Set Up External Signal',
                                href: '/selfhosted/maintenance/scaling/set-up-external-signal',
                            },
                            {
                                title: 'Multiple Proxy Instances',
                                href: '/selfhosted/maintenance/scaling/multiple-proxy-instances',
                            },
                        ],
                    },
                    { title: 'Backup', href: '/selfhosted/maintenance/backup' },
                    { title: 'Upgrade', href: '/selfhosted/maintenance/upgrade' },
                    { title: 'Remove', href: '/selfhosted/maintenance/remove' },
                    { title: 'Reverse Proxy', href: '/selfhosted/reverse-proxy' },
                    {
                        title: 'Private Dashboard and API',
                        href: '/selfhosted/maintenance/private-management-plane',
                    },
                    {
                        title: 'Management SQLite Store',
                        href: '/selfhosted/maintenance/sqlite-store',
                    },
                    {
                        title: 'Management Postgres Store',
                        href: '/selfhosted/maintenance/postgres-store',
                    },
                    {
                        title: 'Activity Events Postgres Store',
                        href: '/selfhosted/maintenance/activity-postgres-store',
                    },
                    {
                        title: 'Geolocation Database',
                        href: '/selfhosted/maintenance/geo-support',
                    },
                    {
                        title: 'CrowdSec IP Reputation',
                        href: '/selfhosted/maintenance/crowdsec',
                    },
                    {
                        title: 'CrowdSec AppSec',
                        href: '/selfhosted/maintenance/crowdsec-dashboard',
                    },
                ],
            },
            {
                title: 'Observability',
                isOpen: false,
                links: [
                    { title: 'Overview', href: '/selfhosted/observability' },
                    { title: 'Management', href: '/selfhosted/observability/management' },
                    { title: 'Signal', href: '/selfhosted/observability/signal' },
                    { title: 'Relay', href: '/selfhosted/observability/relay' },
                    { title: 'Proxy', href: '/selfhosted/observability/proxy' },
                    { title: 'Combined', href: '/selfhosted/observability/combined' },
                    { title: 'Dashboards', href: '/selfhosted/observability/dashboards' },
                ],
            },
            {
                title: 'Authentication',
                isOpen: false,
                links: [
                    {
                        title: 'Authentication and IdPs',
                        href: '/selfhosted/identity-providers',
                    },
                    {
                        title: 'Local Users',
                        isOpen: false,
                        links: [
                            {
                                title: 'Local User Management',
                                href: '/selfhosted/identity-providers/local',
                            },
                            {
                                title: 'Disable Local Auth',
                                href: '/selfhosted/identity-providers/disable-local-authentication',
                            },
                            {
                                title: 'Enable MFA for local users',
                                href: '/selfhosted/identity-providers/enable-local-mfa',
                            },
                        ],
                    },
                    {
                        title: 'Identity Provider Connectors',
                        isOpen: false,
                        links: [
                            {
                                title: 'Self-hosted IdPs',
                                isOpen: true,
                                links: [
                                    {
                                        title: 'Generic OIDC',
                                        href: '/selfhosted/identity-providers/generic-oidc',
                                    },
                                    {
                                        title: 'Zitadel',
                                        href: '/selfhosted/identity-providers/zitadel',
                                    },
                                    {
                                        title: 'Authentik',
                                        href: '/selfhosted/identity-providers/authentik',
                                    },
                                    {
                                        title: 'Keycloak',
                                        href: '/selfhosted/identity-providers/keycloak',
                                    },
                                    {
                                        title: 'PocketID',
                                        href: '/selfhosted/identity-providers/pocketid',
                                    },
                                    {
                                        title: 'AD FS',
                                        href: '/selfhosted/identity-providers/adfs',
                                    },
                                ],
                            },
                            {
                                title: 'Managed IdPs',
                                isOpen: true,
                                links: [
                                    {
                                        title: 'Google Workspace',
                                        href: '/selfhosted/identity-providers/managed/google-workspace',
                                    },
                                    {
                                        title: 'Microsoft Entra ID',
                                        href: '/selfhosted/identity-providers/managed/microsoft-entra-id',
                                    },
                                    {
                                        title: 'JumpCloud',
                                        href: '/selfhosted/identity-providers/managed/jumpcloud',
                                    },
                                    {
                                        title: 'Auth0',
                                        href: '/selfhosted/identity-providers/managed/auth0',
                                    },
                                    {
                                        title: 'Duo',
                                        href: '/selfhosted/identity-providers/managed/duo',
                                    },
                                    {
                                        title: 'Okta',
                                        href: '/selfhosted/identity-providers/managed/okta',
                                    },
                                ],
                            },
                        ],
                    },
                    {
                        title: 'Provision Users & Groups',
                        isOpen: false,
                        links: [
                            {
                                title: 'Microsoft Entra ID (API)',
                                href: '/manage/team/idp-sync/embedded/microsoft-entra-id-sync',
                            },
                            {
                                title: 'Microsoft Entra ID (SCIM)',
                                href: '/manage/team/idp-sync/embedded/microsoft-entra-id-scim-sync',
                            },
                            {
                                title: 'Google Workspace',
                                href: '/manage/team/idp-sync/embedded/google-workspace-sync',
                            },
                            {
                                title: 'JumpCloud',
                                href: '/manage/team/idp-sync/embedded/jumpcloud-sync',
                            },
                            {
                                title: 'Keycloak',
                                href: '/manage/team/idp-sync/embedded/keycloak-sync',
                            },
                        ],
                    },
                ],
            },
            { title: 'Advanced Guide', href: '/selfhosted/selfhosted-guide' },
            {
                title: 'Troubleshooting',
                isOpen: false,
                links: [
                    { title: 'Overview', href: '/selfhosted/troubleshooting' },
                    {
                        title: 'Installation',
                        href: '/selfhosted/troubleshooting/installation',
                    },
                    {
                        title: 'Embedded IdP',
                        href: '/selfhosted/troubleshooting/identity-provider',
                    },
                    { title: 'Dashboard', href: '/selfhosted/troubleshooting/dashboard' },
                    {
                        title: 'Certificates',
                        href: '/selfhosted/troubleshooting/certificates',
                    },
                    {
                        title: 'Connectivity',
                        href: '/selfhosted/troubleshooting/connectivity',
                    },
                    { title: 'Database', href: '/selfhosted/troubleshooting/database' },
                ],
            },
            {
                title: 'Migration Guides',
                isOpen: false,
                links: [
                    {
                        title: 'Coturn to Embedded STUN',
                        href: '/selfhosted/migration/coturn-to-stun-migration',
                    },
                    {
                        title: 'Combined Container Setup',
                        href: '/selfhosted/migration/combined-container',
                    },
                    {
                        title: 'Enable Reverse Proxy',
                        href: '/selfhosted/migration/enable-reverse-proxy',
                    },
                    {
                        title: 'External IdP to Embedded IdP',
                        href: '/selfhosted/migration/external-to-embedded-idp',
                    },
                    {
                        title: 'MySQL to PostgreSQL',
                        href: '/selfhosted/migration/mysql-to-postgresql',
                    },
                ],
            },
        ],
    },
    {
        title: 'CLIENT',
        links: [
            { title: 'Desktop App', href: '/client/desktop-app' },
            { title: 'nblink', href: '/client/nblink' },
            { title: 'Profiles', href: '/client/profiles' },
            { title: 'Profile Ownership', href: '/client/profile-ownership' },
            { title: 'gRPC Daemon Socket', href: '/client/grpc-socket' },
            { title: 'HTTP/JSON Daemon Socket', href: '/client/json-socket' },
            { title: 'Environment Variables', href: '/client/environment-variables' },
            { title: 'Configuration File Reference', href: '/client/configuration-file' },
            { title: 'Local Metrics Endpoint', href: '/client/local-metrics' },
            { title: 'MDM Integration', href: '/client/mdm-integration' },
            {
                title: 'Settings',
                isOpen: false,
                links: [
                    {
                        title: 'Block Inbound Connections',
                        href: '/client/block-inbound-connections',
                    },
                    {
                        title: 'Connect on Startup',
                        href: '/client/connect-on-startup',
                    },
                    {
                        title: 'Disable Firewall Configuration',
                        href: '/client/disable-firewall',
                    },
                    {
                        title: 'Enable Quantum-Resistance',
                        href: '/client/post-quantum-key-exchange',
                    },
                    {
                        title: 'Allow SSH',
                        href: '/client/allow-ssh',
                    },
                    {
                        title: 'Enable Lazy Connections',
                        href: '/client/enable-lazy-connections',
                    },
                ],
            },
        ],
    },
    {
        title: 'USE CASES',
        links: [
            { title: 'Overview', href: '/use-cases' },
            {
                title: 'Remote Access',
                isOpen: false,
                links: [
                    { title: 'Overview', href: '/use-cases/remote-access' },
                    {
                        title: 'Access Home Devices',
                        href: '/use-cases/remote-access/access-home-devices',
                    },
                    {
                        title: 'Active Directory & Windows File Shares',
                        href: '/use-cases/remote-access/active-directory',
                    },
                    {
                        title: 'Clientless Access to LLM APIs via Reverse Proxy',
                        href: '/use-cases/remote-access/clientless-llm-api-access',
                    },
                    {
                        title: 'Clientless RDP for Third Parties',
                        href: '/use-cases/remote-access/clientless-rdp',
                    },
                    {
                        title: 'Cloud to On-Premise',
                        href: '/use-cases/remote-access/cloud-to-on-premise',
                    },
                    {
                        title: 'Exit Nodes',
                        href: '/manage/exit-nodes',
                    },
                    {
                        title: 'Overlapping IPs for Resources',
                        href: '/use-cases/remote-access/overlapping-ips-for-resources',
                    },
                    {
                        title: 'Reach Services on the Routing Peer',
                        href: '/use-cases/remote-access/reach-services-on-the-routing-peer',
                    },
                    {
                        title: 'Reverse Proxy to an Internal Domain Name',
                        href: '/use-cases/remote-access/expose-internal-domain',
                    },
                    {
                        title: 'Site-to-Site',
                        href: '/use-cases/remote-access/site-to-site',
                    },
                    {
                        title: 'Site-to-VPN',
                        href: '/use-cases/remote-access/site-to-vpn',
                    },
                ],
            },
            {
                title: 'Cloud',
                isOpen: false,
                links: [
                    { title: 'Overview', href: '/use-cases/cloud' },
                    {
                        title: 'AWS ECS',
                        href: '/use-cases/cloud/aws-ecs-terraform',
                    },
                    {
                        title: 'Serverless (FaaS)',
                        href: '/use-cases/cloud/netbird-on-faas',
                    },
                    {
                        title: 'Distributed Multi-Cloud AI',
                        href: '/use-cases/cloud/distributed-multi-cloud-ai',
                    },
                ],
            },
            {
                title: 'Kubernetes',
                isOpen: false,
                links: [
                    { title: 'Getting Started', href: '/use-cases/kubernetes' },
                    {
                        title: 'Routing Peer',
                        href: '/use-cases/kubernetes/routing-peer',
                    },
                    {
                        title: 'Client Sidecar',
                        href: '/use-cases/kubernetes/client-sidecar',
                    },
                    {
                        title: 'API Server Proxy',
                        href: '/use-cases/kubernetes/api-server-proxy',
                    },
                    {
                        title: 'Gateway API',
                        href: '/use-cases/kubernetes/gateway-api',
                    },
                    {
                        title: 'Route to a Kubernetes Service',
                        href: '/use-cases/kubernetes/route-to-a-kubernetes-service',
                    },
                    {
                        title: 'Deploy Routing Peers to a Cluster',
                        href: '/use-cases/kubernetes/routing-peers-and-kubernetes',
                    },
                ],
            },
            {
                title: 'Security',
                isOpen: false,
                links: [
                    { title: 'Overview', href: '/use-cases/security' },
                    {
                        title: 'Implement Zero Trust',
                        href: '/use-cases/security/implement-zero-trust',
                    },
                    {
                        title: 'Private Proxy Without Inbound Ports',
                        href: '/use-cases/security/private-no-inbound',
                    },
                    {
                        title: 'Private Proxy with LEGO',
                        href: '/use-cases/security/private-proxy-with-lego',
                    },
                ],
            },
            {
                title: 'Deployment',
                isOpen: false,
                links: [
                    {
                        title: 'Roll Out with MDM',
                        href: '/use-cases/deployment/mdm-rollout',
                    },
                ],
            },
            { title: 'Homelab', href: '/use-cases/homelab' },
        ],
    },
    {
        title: 'CONCEPTS',
        links: [
            {
                title: 'Post-Quantum Key Exchange',
                href: '/concepts/post-quantum-key-exchange',
            },
        ],
    },
    {
        title: 'GET MORE HELP',
        links: [
            {
                title: 'Troubleshooting',
                isOpen: false,
                links: [
                    { title: 'Overview', href: '/help/troubleshooting' },
                    {
                        title: 'NetBird Client',
                        isOpen: false,
                        links: [
                            { title: 'Overview', href: '/help/troubleshooting-client' },
                            { title: 'Linux', href: '/help/troubleshooting-client/linux' },
                            {
                                title: 'Windows',
                                href: '/help/troubleshooting-client/windows',
                            },
                            { title: 'macOS', href: '/help/troubleshooting-client/macos' },
                            {
                                title: 'Android',
                                href: '/help/troubleshooting-client/android',
                            },
                            { title: 'iOS', href: '/help/troubleshooting-client/ios' },
                            {
                                title: 'Antivirus & EDR Alerts',
                                href: '/help/troubleshooting-client/antivirus-alerts',
                            },
                        ],
                    },
                    {
                        title: 'Self-hosted',
                        isOpen: false,
                        links: [
                            { title: 'Overview', href: '/selfhosted/troubleshooting' },
                            {
                                title: 'Installation',
                                href: '/selfhosted/troubleshooting/installation',
                            },
                            {
                                title: 'Embedded IdP',
                                href: '/selfhosted/troubleshooting/identity-provider',
                            },
                            {
                                title: 'Dashboard',
                                href: '/selfhosted/troubleshooting/dashboard',
                            },
                            {
                                title: 'Certificates',
                                href: '/selfhosted/troubleshooting/certificates',
                            },
                            {
                                title: 'Connectivity',
                                href: '/selfhosted/troubleshooting/connectivity',
                            },
                            {
                                title: 'Database',
                                href: '/selfhosted/troubleshooting/database',
                            },
                        ],
                    },
                    {
                        title: 'Cloud & identity',
                        isOpen: false,
                        links: [
                            {
                                title: 'Pending approval',
                                href: '/help/troubleshooting-account-access',
                            },
                            {
                                title: 'User in another account',
                                href: '/help/troubleshooting-user-in-another-account',
                            },
                            { title: 'IdP & SSO setup', href: '/manage/team/single-sign-on' },
                            { title: 'User provisioning', href: '/manage/team/idp-sync' },
                            {
                                title: 'Plan limits & quotas',
                                href: '/manage/settings/plans-and-billing',
                            },
                        ],
                    },
                    {
                        title: 'Connectivity',
                        isOpen: false,
                        links: [
                            {
                                title: 'Relayed Connections',
                                href: '/help/troubleshooting-relayed-connections',
                            },
                            {
                                title: 'Resource Connectivity',
                                href: '/help/troubleshooting-resource-connectivity',
                            },
                            {
                                title: 'Performance',
                                href: '/help/troubleshooting-performance',
                            },
                            {
                                title: 'Connection Drops',
                                href: '/help/troubleshooting-connection-drops',
                            },
                            {
                                title: 'Reverse Proxy',
                                href: '/manage/reverse-proxy/troubleshooting',
                            },
                            {
                                title: 'NAT & Connectivity',
                                href: '/about-netbird/understanding-nat-and-connectivity',
                            },
                            {
                                title: 'Ports & Firewalls',
                                href: '/about-netbird/ports-and-firewalls',
                            },
                        ],
                    },
                    {
                        title: 'Access control',
                        isOpen: false,
                        links: [
                            { title: 'Policies', href: '/manage/access-control' },
                            {
                                title: 'Posture checks',
                                href: '/manage/access-control/posture-checks',
                            },
                            {
                                title: 'Groups',
                                href: '/manage/access-control#understanding-groups',
                            },
                        ],
                    },
                    {
                        title: 'Report a bug',
                        isOpen: false,
                        links: [
                            {
                                title: 'Overview',
                                href: '/help/report-bug-issues',
                                isOpen: false,
                                links: [
                                    {
                                        title: 'Community Support',
                                        href: '/help/community-support',
                                    },
                                    {
                                        title: 'NetBird Support',
                                        href: '/help/netbird-support',
                                    },
                                ],
                            },
                            { title: 'Record a HAR file', href: '/help/recording-a-har-file' },
                        ],
                    },
                ],
            },
            {
                title: 'Support Matrix',
                isOpen: false,
                links: [
                    { title: 'Overview', href: '/help/support-matrix' },
                    {
                        title: 'NetBird Client',
                        href: '/help/support-matrix/netbird-client',
                        isOpen: false,
                        links: [
                            {
                                title: 'Linux',
                                href: '/help/support-matrix/netbird-client/linux',
                            },
                            {
                                title: 'Windows',
                                href: '/help/support-matrix/netbird-client/windows',
                            },
                            {
                                title: 'macOS',
                                href: '/help/support-matrix/netbird-client/macos',
                            },
                            {
                                title: 'iOS',
                                href: '/help/support-matrix/netbird-client/ios',
                            },
                            {
                                title: 'Android',
                                href: '/help/support-matrix/netbird-client/android',
                            },
                            {
                                title: 'Android TV',
                                href: '/help/support-matrix/netbird-client/android-tv',
                            },
                            {
                                title: 'tvOS',
                                href: '/help/support-matrix/netbird-client/tvos',
                            },
                        ],
                    },
                    {
                        title: 'Kubernetes Operator',
                        href: '/help/support-matrix/kubernetes-operator',
                    },
                    {
                        title: 'Terraform Provider',
                        href: '/help/support-matrix/terraform-provider',
                    },
                    {
                        title: 'Self-Hosted',
                        href: '/help/support-matrix/self-hosted',
                    },
                ],
            },
        ],
    },
]

export function NavigationDocs({ className }) {
    return (
        <nav className={className}>
            <ul role="list">
                <TopLevelNavItem href="https://netbird.io/">Home</TopLevelNavItem>
                <TopLevelNavItem href="/">Docs</TopLevelNavItem>
                <TopLevelNavItem href="/api">API</TopLevelNavItem>
                <TopLevelNavItem href="https://netbird.io/knowledge-hub/">
                    Learn
                </TopLevelNavItem>
                <TopLevelNavItem href="https://github.com/netbirdio/netbird">
                    Github
                </TopLevelNavItem>
                <TopLevelNavItem href="/help/community-support">Support</TopLevelNavItem>
                {docsNavigation.map((group, groupIndex) =>
                    group.featured ? (
                        <NavigationStateProvider key={group.title} index={groupIndex}>
                            <NavigationGroup group={group} index={groupIndex} className="mb-6 md:mt-0" />
                        </NavigationStateProvider>
                    ) : null
                )}
                {docsNavigation.map((group, groupIndex) =>
                    group.featured ? null : (
                        <NavigationStateProvider key={group.title} index={groupIndex}>
                            <NavigationGroup
                                group={group}
                                index={groupIndex}
                                className={groupIndex === 0 && 'md:mt-0'}
                            />
                        </NavigationStateProvider>
                    )
                )}
                <li className="sticky bottom-0 z-10 mt-6 min-[416px]:hidden">
                    <Button
                        href="https://app.netbird.io/"
                        variant="filled"
                        className="w-full"
                    >
                        Sign in
                    </Button>
                </li>
            </ul>
        </nav>
    )
}

const findActiveGroupIndex = (group, pathname) => {
    let activeIndex = -1
    group.links.forEach((link, index) => {
        if (link.href === pathname) {
            activeIndex = index
        } else if (link.links) {
            const childIndex = findActiveGroupIndex(link, pathname)
            if (childIndex !== -1) {
                activeIndex = index
            }
        }
    })
    return activeIndex
}

function NavigationGroup({ group, className, hasChildren }) {
    let router = useRouter()
    let isActiveGroup =
        group.href === router.pathname ||
        findActiveGroupIndex(group, router.pathname) !== -1
    const [isOpen, setIsOpen] = useState(
        (group.isOpen ?? !hasChildren) || isActiveGroup
    )
    useEffect(() => {
        if (isActiveGroup) setIsOpen(true)
    }, [router.pathname, isActiveGroup])
    const [, setActiveHighlight] = useNavigationState()
    const isInsideMobileNavigation = useIsInsideMobileNavigation()
    const isFeatured = !!group.featured
    // Show a dropdown chevron on every collapsible menu (top-level sections,
    // nested groups, and the featured card), so it is obvious they expand.
    const showChevron = (group.links?.length ?? 0) > 0

    return (
        <li className={clsx('relative', className, hasChildren ? '' : 'mt-6')}>
            <motion.h2
                // layout={"size"}
                className={clsx(
                    'group flex items-center justify-between gap-2',
                    isFeatured
                        ? '-mx-[9px] cursor-pointer select-none rounded-md border border-netbird/20 px-2 py-1.5 text-xs font-semibold text-zinc-900 transition hover:bg-netbird/5 dark:text-white'
                        : hasChildren
                        ? 'cursor-pointer select-none py-1 pr-3 text-sm font-medium text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white'
                        : 'cursor-pointer select-none text-xs font-semibold text-zinc-900 dark:text-white',
                    group.href === router.pathname && 'text-zinc-900 dark:text-white'
                )}
                onClick={() => {
                    if (group.href) {
                        if (!isOpen) setIsOpen(true)
                        if (group.href !== router.pathname) router.push(group.href)
                        setActiveHighlight()
                        return
                    }
                    setIsOpen(!isOpen)
                    if (!isOpen) {
                        if (
                            !isActiveGroup &&
                            !isInsideMobileNavigation &&
                            group.links[0]?.href
                        )
                            router.push(group.links[0].href)
                        setActiveHighlight()
                    } else {
                        setActiveHighlight(group.title)
                    }
                }}
                data-nb-link={group.title}
                data-nb-active={hasChildren && isActiveGroup ? '1' : '0'}
            >
                {group.title}
                <span className="flex items-center gap-2">
                    {isFeatured && group.badge && (
                        <span className="rounded-full bg-netbird px-2 py-0.5 text-[10px] font-bold uppercase leading-none text-white">
                            {group.badge}
                        </span>
                    )}
                    {showChevron && (
                        <button
                            type="button"
                            aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${group.title}`}
                            aria-expanded={isOpen}
                            className="-m-1 flex cursor-pointer items-center justify-center p-1"
                            onClick={(e) => {
                                e.preventDefault()
                                e.stopPropagation()
                                setIsOpen(!isOpen)
                                if (isOpen) {
                                    setActiveHighlight(group.title)
                                } else {
                                    setActiveHighlight()
                                }
                            }}
                        >
                            <ChevronDownIcon
                                className={clsx(
                                    isFeatured
                                        ? 'fill-netbird'
                                        : 'fill-zinc-500 group-hover:fill-zinc-900 dark:fill-zinc-400 dark:group-hover:fill-white',
                                    'transition-transform duration-200',
                                    isOpen ? 'rotate-180 transform' : ''
                                )}
                                size={12}
                            />
                        </button>
                    )}
                </span>
            </motion.h2>
            <div className={clsx('relative', hasChildren ? '' : 'mt-3 pl-2')}>
                {!hasChildren && isOpen && (
                    <>
                        <AnimatePresence>
                            {isActiveGroup && (
                                <VisibleSectionHighlight
                                    group={group}
                                    pathname={router.pathname}
                                />
                            )}
                        </AnimatePresence>
                        <motion.div
                            // layout
                            className="absolute inset-y-0 left-2 w-px bg-zinc-900/10 dark:bg-white/5"
                        />
                        <AnimatePresence initial={false}>
                            {isActiveGroup && (
                                <ActivePageMarker group={group} pathname={router.pathname} />
                            )}
                        </AnimatePresence>
                    </>
                )}

                <AnimatePresence mode={'wait'} initial={false}>
                    {isOpen && (
                        <motion.ul
                            role="list"
                            initial={{ opacity: 0 }}
                            animate={{
                                opacity: 1,
                                transition: { delay: 0.05 },
                            }}
                            exit={{
                                opacity: 0,
                                transition: { duration: 0.15 },
                            }}
                            className="border-l border-transparent"
                        >
                            {group.links.map((link) => {
                                return link.links ? (
                                    <NavigationGroup
                                        className={'ml-4'}
                                        key={link.title}
                                        group={link}
                                        hasChildren={true}
                                    />
                                ) : (
                                    <motion.li key={link.href} className="relative">
                                        <NavLink
                                            href={link.href}
                                            active={link.href === router.pathname}
                                        >
                                            {link.title}
                                        </NavLink>
                                    </motion.li>
                                )
                            })}
                        </motion.ul>
                    )}
                </AnimatePresence>
            </div>
        </li>
    )
}
