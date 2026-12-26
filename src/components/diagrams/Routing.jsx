import { Diagram, Edge, Icon, Label, Node, Zone } from './Diagram'
import { DiagramImage } from './DiagramImage'

// The same peer has an address on each side of the tunnel.
function Gateway({ x, y, overlay = '100.64.x.x', lan = '192.168.x.x' }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x={-82}
        y={-44}
        width={164}
        height={88}
        fill="var(--raised)"
        stroke="var(--accent)"
        strokeWidth={1.25}
      />
      <Icon x={-59} y={-22} name="router" size={21} accent />
      <Label x={-38} y={-22} anchor="start" size={16} fontWeight={500}>
        Routing peer
      </Label>
      <Label x={-38} y={3} anchor="start" size={13} mono>
        {overlay}
      </Label>
      <Label x={-38} y={23} anchor="start" size={13} mono quiet>
        {lan}
      </Label>
    </g>
  )
}

function PacketPath({ y, enabled }) {
  const source = enabled ? '192.168.0.1' : '100.64.0.92'
  return (
    <g transform={`translate(0 ${y})`}>
      <Zone
        x={28}
        y={0}
        width={704}
        height={190}
        title={enabled ? 'Masquerade on' : 'Masquerade off'}
      />
      <Label x={716} y={21} anchor="end" quiet>
        {enabled
          ? 'The routing peer replaces the source IP.'
          : 'The client keeps its source IP.'}
      </Label>
      <Edge d="M192 84 H274" accent />
      <Edge d="M438 84 H560" accent />
      {enabled ? (
        <Edge d="M560 112 H438" />
      ) : (
        <>
          <Edge d="M560 112 H513 M485 112 H438" dashed />
          <Icon x={499} y={110} name="router" size={18} />
        </>
      )}
      <Edge d="M274 112 H192" />
      <Node
        x={118}
        y={98}
        width={148}
        icon="laptop"
        title="Client"
        detail="100.64.0.92"
      />
      <Gateway x={356} y={98} overlay="100.64.0.1" lan="192.168.0.1" />
      <Node
        x={638}
        y={98}
        icon="monitor"
        title="LAN device"
        detail="192.168.0.44"
      />
      <Label x={233} y={67} size={14}>
        Request
      </Label>
      <Label x={233} y={129} size={14} quiet>
        Reply
      </Label>
      <Label x={499} y={67} size={12} mono accent>
        src {source}
      </Label>
      <Label x={499} y={129} size={12} mono quiet>
        dst {source}
      </Label>
      <Label x={380} y={165}>
        {enabled
          ? 'The LAN device can reply directly to 192.168.0.1.'
          : 'On the default gateway, add a return route to 100.64.0.92 via 192.168.0.1.'}
      </Label>
    </g>
  )
}

export function Masquerade() {
  return (
    <Diagram
      title="Masquerade and return routes"
      description="The client at 100.64.0.92 contacts 192.168.0.44 through the routing peer at 100.64.0.1. With masquerade on, the LAN device replies to 192.168.0.1. With it off, the gateway needs a return route to the original client."
      height={454}
    >
      <PacketPath y={28} enabled />
      <PacketPath y={236} />
    </Diagram>
  )
}

function OverlayPeers({ end }) {
  const devices = [
    ['monitor', 'Desktop'],
    ['user', 'User device'],
    ['server', 'Server'],
  ]
  return (
    <>
      <Edge d="M192 116 H218 V316 H192" arrow="none" />
      <Edge d={`M192 216 H${end}`} accent />
      {devices.map(([icon, title], i) => (
        <Node
          key={icon}
          x={118}
          y={116 + i * 100}
          width={148}
          icon={icon}
          title={title}
          detail="100.64.x.x"
        />
      ))}
    </>
  )
}

function Availability({ x }) {
  return (
    <Label x={x} y={418} quiet>
      Add a second routing peer for high availability.
    </Label>
  )
}

export function NetworkRoutes() {
  return (
    <Diagram
      title="Routes between two networks"
      description="Devices on the Netbird mesh use a routing peer with both a 100.64.x.x overlay address and a 192.168.x.x LAN address to reach the private network. Multiple routing peers support high availability."
      height={454}
    >
      <Zone x={28} y={28} width={254} height={356} title="Netbird mesh" />
      <Zone
        x={478}
        y={28}
        width={254}
        height={356}
        title="Private network (VPC/LAN)"
      />
      <OverlayPeers end={298} />
      <Edge d="M462 216 H516 M516 96 V336" arrow="none" />
      <Gateway x={380} y={216} />
      <Label x={380} y={142} quiet>
        WireGuard tunnel
      </Label>
      {['Database', 'IoT device', 'Printer', 'Server'].map((title, i) => (
        <g key={title} transform={`translate(0 ${96 + i * 80})`}>
          <Edge branch d="M516 0 H552" />
          <Node
            x={634}
            y={0}
            width={164}
            icon={['database', 'box', 'printer', 'server'][i]}
            title={title}
            detail="192.168.x.x"
          />
        </g>
      ))}
      <Availability x={380} />
    </Diagram>
  )
}

export function NetworkResources() {
  return (
    <DiagramImage
      file="RoutingPeerPrivateNetwork.png"
      lightFile="RoutingPeerPrivateNetwork-light.png"
      title="Resource access policies"
      description="Peers reach a private network through a routing peer over WireGuard. Policies allow database traffic on TCP 5432, web traffic on TCP 443, and RDP on TCP or UDP 3389. No policy allows access to the printer."
    />
  )
}

export function ExitNode() {
  return (
    <DiagramImage
      file="ExitNodeFlow.png"
      lightFile="ExitNodeFlow-light.png"
      height={3880}
      title="Exit node traffic flow"
      description="NetBird Management sends the Remote Worker, a member of the Remote Workers group, a default route 0.0.0.0/0 because the policy US Egress Access allows it. The Remote Worker sends all internet traffic to the exit node US Egress, whose primary peer is us-central-egress-01 with metric 100. The traffic leaves for the internet with the exit node's public IP. If the primary is unavailable, traffic goes through us-central-egress-02, metric 200, the failover peer."
    />
  )
}

export function RoutingPeer() {
  return (
    <DiagramImage
      file="RoutingPeerThroughOrTo.png"
      lightFile="RoutingPeerThroughOrTo-light.png"
      title="Traffic to and through a routing peer"
      description="A network resource policy in the forward chain allows TCP 443 through the routing peer to a web app. A separate peer-to-peer policy in the input chain allows SSH on TCP 22 to the routing peer itself."
    />
  )
}

export function Dns() {
  return (
    <DiagramImage
      file="DnsQueryRouting.png"
      lightFile="DnsQueryRouting-light.png"
      title="How peers route DNS queries"
      description="Management assigns overlay IPs and distributes DNS settings by group. The peer’s local resolver sends matching domains to internal or cloud nameservers and other queries to the primary nameserver."
    />
  )
}

export function DnsResolution() {
  return (
    <DiagramImage
      file="DnsInternalNameResolution.png"
      lightFile="DnsInternalNameResolution-light.png"
      title="Who resolves the internal name?"
      description="For a domain resource, the client asks the routing peer’s DNS forwarder on port 22054 to resolve the name. With a match domain, the client queries the internal nameserver on port 53 through the routing peer."
    />
  )
}

export function Kubernetes() {
  return (
    <Diagram
      title="Highly available routing peers"
      description="A Netbird client can reach the nginx service through any of three routing-peer pods. Each runs on a different Kubernetes node so clients can fail over when a pod or node goes down."
      height={400}
    >
      <Zone x={28} y={28} width={200} height={300} title="Netbird overlay" />
      <Zone
        x={260}
        y={28}
        width={472}
        height={300}
        title="Kubernetes cluster"
      />
      <Edge d="M210 192 H244 M244 100 V284" arrow="none" />
      <Edge d="M513 100 V284" arrow="none" />
      <Edge branch d="M513 192 H554" accent />
      <Node
        x={128}
        y={192}
        width={164}
        icon="laptop"
        title="Your laptop"
        detail="Netbird client"
      />
      {[1, 2, 3].map((n) => (
        <g key={n} transform={`translate(0 ${n * 92 + 8})`}>
          <Edge branch d="M244 0 H282" />
          <Edge d="M484 0 H513" arrow="none" />
          <Node
            x={383}
            y={0}
            width={202}
            icon="box"
            title="Routing peer pod"
            detail={`node-${n}`}
          />
        </g>
      ))}
      <Node
        x={635}
        y={192}
        width={162}
        icon="app"
        title="Service"
        detail="nginx"
        accent
      />
      <Label x={380} y={364} quiet>
        If a pod or node fails, the client switches to a healthy routing peer.
      </Label>
    </Diagram>
  )
}
