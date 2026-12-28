import { Tiles } from '@/components/Tiles'

const resources = [
  {
    href: '/api/resources/accounts',
    name: 'Accounts',
    description: 'List accounts and update their settings.',
  },
  {
    href: '/api/resources/users',
    name: 'Users',
    description: 'Create, list, update, and delete users.',
  },
  {
    href: '/api/resources/tokens',
    name: 'Tokens',
    description: 'Create, retrieve, and delete personal access tokens.',
  },
  {
    href: '/api/resources/peers',
    name: 'Peers',
    description: 'List connected devices and manage individual peers.',
  },
  {
    href: '/api/resources/setup-keys',
    name: 'Setup keys',
    description: 'Manage the keys that register new peers.',
  },
  {
    href: '/api/resources/groups',
    name: 'Groups',
    description: 'Organize peers and resources into groups.',
  },
  {
    href: '/api/resources/networks',
    name: 'Networks',
    description: 'Configure networks, resources, and routing peers.',
  },
  {
    href: '/api/resources/policies',
    name: 'Policies',
    description: 'Manage rules that control access to your network.',
  },
  {
    href: '/api/resources/routes',
    name: 'Routes',
    description: 'Manage existing network routes.',
  },
  {
    href: '/api/resources/dns',
    name: 'DNS',
    description: 'Configure nameserver groups and DNS settings.',
  },
  {
    href: '/api/resources/dns-zones',
    name: 'DNS zones',
    description: 'Manage DNS zones and their records.',
  },
  {
    href: '/api/resources/events',
    name: 'Events',
    description:
      'Retrieve audit events, traffic events, and proxy access logs.',
  },
]

export function Resources() {
  return <Tiles items={resources} />
}
