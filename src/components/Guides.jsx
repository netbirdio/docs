import { Tiles } from '@/components/Tiles'

const guides = [
  {
    href: '/api/guides/quickstart',
    name: 'Quickstart',
    description: 'Make your first API request with cURL.',
  },
  {
    href: '/api/guides/authentication',
    name: 'Authentication',
    description: 'Use an OAuth2 bearer token or a personal access token.',
  },
  {
    href: '/api/guides/errors',
    name: 'Errors',
    description: 'Read HTTP status codes and troubleshoot failed requests.',
  },
  {
    href: '/api/guides/msp-api-access',
    name: 'MSP API access',
    description: 'Scope a request to a specific tenant in your MSP account.',
  },
]

export function Guides() {
  return <Tiles items={guides} />
}
