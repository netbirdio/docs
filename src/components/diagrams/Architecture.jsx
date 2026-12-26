import { DiagramImage } from './DiagramImage'

export function Architecture() {
  return (
    <DiagramImage
      file="HighLevelArchitecture.png"
      lightFile="HighLevelArchitecture-light.png"
      title="Netbird architecture"
      description="An identity provider authenticates the client. Both peers maintain control channels with Netbird and exchange encrypted traffic directly over WireGuard."
    />
  )
}

export function MeshTopology() {
  return (
    <DiagramImage
      file="PeerToPeerMesh.png"
      lightFile="PeerToPeerMesh-light.png"
      title="Peer-to-peer mesh"
      description="A computer, server, phone, and database each connect directly to the other three peers over six encrypted WireGuard tunnels."
    />
  )
}

export function Management() {
  return (
    <DiagramImage
      file="ManagementService.png"
      lightFile="ManagementService-light.png"
      title="Management service"
      description="A peer authenticates with an identity provider and registers with Management. An administrator configures access in the dashboard. Management stores the network state and sends updates to the peer, which keeps its private key locally."
    />
  )
}

export function Signal() {
  return (
    <DiagramImage
      file="SignalAndStun.png"
      lightFile="SignalAndStun-light.png"
      title="Signal and STUN"
      description="Each peer discovers its public IP address and port through STUN. The peers exchange encrypted connection candidates through Signal and then establish a direct WireGuard tunnel."
    />
  )
}

export function Relay() {
  return (
    <DiagramImage
      file="RelayService.png"
      lightFile="RelayService-light.png"
      title="Relay service"
      description="When a direct connection fails, the Relay service forwards WireGuard traffic between the peers. The traffic stays encrypted end to end."
    />
  )
}
