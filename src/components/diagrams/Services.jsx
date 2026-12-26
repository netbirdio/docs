import { Diagram, Edge, Icon, Label, Node, Zone } from './Diagram'
import { DiagramImage } from './DiagramImage'

// Both agent paths share identity and policy checks. Only LLM calls use the proxy.
function AgentControlPlane({ gateway = false }) {
  return (
    <>
      <Zone x={426} y={28} width={306} height={110} title="Control plane" />
      <Edge d="M304 82H426" dashed />
      <Edge d="M104 260V118" dashed />
      <Edge d="M576 138V200H164V260" dashed />
      <Edge branch d={gateway ? 'M370 200V260' : 'M576 200H642V260'} dashed />
      <Node
        x={166}
        y={82}
        width={276}
        height={72}
        icon="key"
        title="Identity provider"
        detail={gateway ? 'Okta · Google · Entra' : 'Okta, Google, Entra, OIDC'}
      />
      <Icon x={453} y={78} name="settings" size={22} />
      <Label x={475} y={78} size={17} anchor="start" sans>
        Netbird management
      </Label>
      <Label x={579} y={112} size={14} quiet sans>
        Providers · Policies · Limits · Usage · Logs
      </Label>
      <Label x={365} y={65} size={12}>
        Sync identities
      </Label>
      <Label x={365} y={101} size={12}>
        and groups
      </Label>
      <Label x={104} y={170} plate>
        Authenticate
      </Label>
      <Label x={370} y={181} quiet>
        Control channel
      </Label>
      <Node
        x={112}
        y={294}
        width={168}
        height={68}
        title="User or agent"
        detail="100.92.0.14"
        icon="user"
      />
      <Label x={112} y={350} size={14} quiet>
        Netbird peer
      </Label>
    </>
  )
}

export function AgentResources() {
  return (
    <Diagram
      title="Access to internal resources"
      height={390}
      description="Management distributes identity-based policies to both peers. An agent at 100.92.0.14 and a database at 100.92.0.31 communicate directly through an encrypted WireGuard tunnel."
    >
      <AgentControlPlane />
      <Edge d="M196 294H552" arrow="both" accent />
      <Label x={374} y={274} accent>
        Peer-to-peer WireGuard tunnel
      </Label>
      <Label x={374} y={316} size={14} quiet>
        Encrypted in both directions
      </Label>
      <Node
        x={642}
        y={294}
        width={180}
        height={68}
        title="Database"
        detail="100.92.0.31"
        icon="database"
      />
      <Label x={642} y={350} size={14} quiet>
        Netbird peer
      </Label>
    </Diagram>
  )
}

export function AgentGateway() {
  return (
    <Diagram
      title="Access to LLM APIs and gateways"
      height={390}
      description="An agent at 100.92.0.14 connects to the proxy peer at 100.92.0.21 over WireGuard. The proxy checks policy with management, adds the provider key and optional identity metadata, and forwards the request over HTTPS."
    >
      <AgentControlPlane gateway />
      <Edge d="M196 294H284" accent />
      <Edge d="M456 294H552" accent />
      <Label x={240} y={276} size={14} accent>
        WireGuard
      </Label>
      <Label x={504} y={276} size={14} accent>
        HTTPS
      </Label>
      <Label x={504} y={314} size={13} quiet sans>
        Key + identity
      </Label>
      <Node
        x={370}
        y={294}
        width={172}
        height={68}
        icon="proxy"
        title="Proxy peer"
        detail="100.92.0.21"
        accent
      />
      <Node
        x={642}
        y={294}
        width={180}
        height={68}
        title="LLM APIs"
        detail="AI gateways"
        icon="cloud"
      />
      <Label x={370} y={350} size={14} quiet>
        LLM endpoint
      </Label>
      <Label x={642} y={350} size={14} quiet>
        External or self-hosted
      </Label>
    </Diagram>
  )
}

export function PeerEvents() {
  return (
    <DiagramImage
      file="TrafficEventsPeerToPeer.png"
      lightFile="TrafficEventsPeerToPeer-light.png"
      title="Peer-to-peer traffic events"
      description="Alice requests a connection to the CRM on TCP 443. Alice reports the request to the flow receiver. The CRM peer reports whether it received or blocked the connection."
    />
  )
}

export function RoutedEvents() {
  return (
    <DiagramImage
      file="TrafficEventsRouted.png"
      lightFile="TrafficEventsRouted-light.png"
      title="Routed traffic events"
      description="Alice requests a connection to a CRM resource on TCP 443. Alice reports the request to the flow receiver. The routing peer reports whether it forwarded or blocked the connection."
    />
  )
}

export function DirectUpstream() {
  return (
    <DiagramImage
      file="ReverseProxyDirectUpstream.png"
      lightFile="ReverseProxyDirectUpstream-light.png"
      title="Reverse proxy with a direct upstream"
      description="The device reaches a private proxy over WireGuard. The proxy checks group membership, denies unauthorized requests with HTTP 403, and forwards authorized requests directly over the host network to the service."
    />
  )
}

export function ReverseProxy() {
  return (
    <DiagramImage
      file="ReverseProxy.png"
      lightFile="ReverseProxy-light.png"
      title="Reverse proxy traffic flow"
      description="The user connects over HTTPS to the proxy. It terminates TLS, checks authentication with Management, and uses a WireGuard tunnel to reach a peer or a routing peer in front of a network resource."
    />
  )
}

export function ServiceOptions() {
  return (
    <DiagramImage
      file="ReverseProxyServiceOptions.png"
      lightFile="ReverseProxyServiceOptions-light.png"
      title="Per-service proxy settings"
      description="HTTP settings control the forwarded Host header and rewrite redirects on responses. Layer 4 settings let TCP and TLS backends receive the client IP and set a timeout for idle UDP sessions."
    />
  )
}

export function HighAvailability() {
  return (
    <DiagramImage
      file="HighAvailability.png"
      lightFile="HighAvailability-light.png"
      title="High availability"
      description="Peers connect to individual relays directly and reach the Management and Signal pools through load balancers. Management replicas share PostgreSQL and Redis. Both pools connect to a three-node NATS cluster with JetStream."
    />
  )
}
