import { Diagram, Edge, Icon, Label, Node, Zone } from './Diagram'

export function KeyExchange() {
  return (
    <Diagram
      title="ML-KEM key exchange"
      height={396}
      description="Peer A sends the public encapsulation key. Peer B sends back a ciphertext. Peer A uses its private key to recover the same secret as Peer B."
    >
      <Zone x={28} y={28} width={226} height={340} title="Peer A" />
      <Zone x={506} y={28} width={226} height={340} title="Peer B" />
      <Edge d="M232 104H528" accent />
      <Edge d="M528 212H232" accent />
      <Edge d="M141 134V182" />
      <Edge d="M619 134V182" />
      <Edge d="M141 242V290" />
      <Edge d="M619 242V290" />
      <Node x={141} y={104} width={182} icon="key" title="Key pair" />
      <Node x={619} y={104} width={182} icon="key" title="Public key" />
      <Label x={380} y={83}>
        1. Send public key
      </Label>
      <Node x={141} y={212} width={182} icon="lock" title="Decapsulate" />
      <Node x={619} y={212} width={182} icon="lock" title="Encapsulate" />
      <Label x={380} y={191}>
        2. Return ciphertext
      </Label>
      <Label x={141} y={159} quiet size={14} plate>
        Use private key
      </Label>
      <Label x={619} y={159} quiet size={14} plate>
        Use randomness
      </Label>
      <Node
        x={141}
        y={320}
        width={182}
        icon="check"
        title="Shared secret"
        accent
      />
      <Node
        x={619}
        y={320}
        width={182}
        icon="check"
        title="Shared secret"
        accent
      />
      <Label x={380} y={308}>
        3. Both peers hold
      </Label>
      <Label x={380} y={330}>
        the same secret
      </Label>
    </Diagram>
  )
}

const tables = [
  ['peers', 'account_id'],
  ['users', 'account_id'],
  ['policies', 'account_id'],
  ['routes', 'account_id'],
  ['groups', 'account_id'],
  ['setup_keys', 'account_id'],
  ['posture_checks', 'account_id'],
  ['name_server_groups', 'account_id'],
]

// Selected core tables from the Management models (NetBird v0.86.0), not the
// complete schema. Solid edges are associations declared in the Go models;
// the dashed peers edge has no declared association. Neither style claims
// that SQLite enforces a foreign key at runtime.
export function Schema() {
  return (
    <Diagram
      title="SQLite core tables (selected)"
      height={560}
      width={880}
      description="Selected core tables, not the complete schema. The account ID links peers, users, policies, routes, groups, setup keys, posture checks and nameserver groups to accounts. Tokens belong to users and rules belong to policies. Group membership is stored in group_peers, one row per group and peer: the link from groups is an association declared in the models, and the link from peers is conceptual, with no association declared. Installations are independent."
    >
      <Node
        x={440}
        y={56}
        width={182}
        title="accounts"
        icon="database"
        detail="id"
        accent
      />
      <Edge
        d="M440 86V119H128V161M440 119H752V161M336 119V161M544 119V161"
        arrow="none"
        accent
      />
      <Edge
        d="M128 119H19V473H128V447M752 119H861V473H752V447M128 473H336V447M752 473H544V447"
        arrow="none"
        accent
      />
      {tables.map(([name, key], index) => (
        <Node
          key={name}
          x={128 + (index % 4) * 208}
          y={index < 4 ? 191 : 417}
          width={190}
          title={name}
          detail={key}
        />
      ))}
      <Edge d="M336 221V280" />
      <Edge d="M544 221V250H645V280" />
      <Node
        x={336}
        y={304}
        width={204}
        height={48}
        title="personal_access_tokens"
        detail="user_id"
      />
      <Node
        x={645}
        y={304}
        width={204}
        height={48}
        title="policy_rules"
        detail="policy_id"
      />
      {/* groups.GroupPeers declares the association; peers declares none. */}
      <Edge d="M128 387V326" />
      <Edge d="M128 221V282" dashed />
      <Label x={138} y={252} size={12} mono quiet anchor="start">
        peer_id
      </Label>
      <Label x={138} y={357} size={12} mono quiet anchor="start">
        group_id
      </Label>
      <Node
        x={128}
        y={304}
        width={172}
        height={44}
        title="group_peers"
        detail="group_id, peer_id"
      />
      <Node
        x={440}
        y={515}
        width={190}
        height={50}
        title="installations"
        detail="id"
      />
      <Edge d="M40 515H80" arrow="none" />
      <Label x={92} y={515} size={13} quiet anchor="start">
        Association declared in the models
      </Label>
      <Edge d="M560 515H590" arrow="none" dashed />
      <Label x={600} y={515} size={13} quiet anchor="start">
        Conceptual link, no association declared
      </Label>
    </Diagram>
  )
}

const clusters = [
  ['Canada', 'do-toronto'],
  ['Germany', 'aws-germany'],
  ['Singapore', 'gcp-singapore'],
  ['Poland', 'scaleway-poland'],
  ['United States', 'lambda-us-west'],
  ['Japan', 'vast-japan-tokio'],
]

export function EdgeClusters() {
  return (
    <Diagram
      title="Argo CD and the GPU clusters"
      width={820}
      height={430}
      description="Argo CD manages workloads on six MicroK8s clusters across Canada, Germany, Singapore, Poland, the United States and Japan over Netbird."
    >
      <Label x={410} y={36} mono quiet size={13}>
        MICROK8S · GPU WORKLOADS
      </Label>
      <Edge
        d="M306 215H328M514 215H492M306 94H410V185M514 94H410M306 336H410V245M514 336H410"
        accent
        arrow="none"
      />
      <Node
        x={410}
        y={215}
        width={164}
        title="Argo CD"
        detail="Control plane"
        accent
      />
      {clusters.map(([location, host], index) => {
        const x = index < 3 ? 165 : 655
        const y = 94 + (index % 3) * 121
        return (
          <g key={location}>
            <rect
              x={x - 141}
              y={y - 36}
              width={282}
              height={72}
              fill="var(--raised)"
              stroke="var(--quiet)"
            />
            <Icon name="server" x={x - 110} y={y - 12} size={18} />
            <Label x={x - 92} y={y - 12} anchor="start" size={16}>
              {location}
            </Label>
            <Label x={x} y={y + 14} size={12} mono quiet>
              {host}-cluster.netbird.cloud
            </Label>
          </g>
        )
      })}
      <Label x={410} y={399} quiet mono size={13}>
        argocd-app-0.netbird.cloud
      </Label>
    </Diagram>
  )
}

export function GeoRouting() {
  return (
    <Diagram
      title="Geographic DNS routing"
      height={362}
      description="Users resolve the same hostname to a nearby healthy endpoint. The American request reaches Lambda US West and the European request reaches Scaleway Poland."
    >
      <Node
        x={380}
        y={58}
        width={232}
        icon="globe"
        title="Cloud DNS"
        detail="mega-mesh.net"
        accent
      />
      {['North America', 'Europe'].map((region, i) => {
        const x = i ? 565 : 195
        return (
          <g key={region}>
            <Zone x={x - 166} y={104} width={332} height={232} title={region} />
            <Edge d={i ? 'M496 58H565V144' : 'M264 58H195V144'} dashed />
            <Node
              x={x}
              y={171}
              width={190}
              height={54}
              title="Client"
              icon="laptop"
            />
            <Edge d={`M${x} 198V249`} accent />
            <Label x={x + 17} y={223} size={14} anchor="start" quiet>
              Nearest cluster
            </Label>
            <Node
              x={x}
              y={281}
              height={64}
              width={304}
              title={i ? 'MicroK8s · Poland' : 'MicroK8s · US West'}
              detail={
                i
                  ? 'scaleway-poland-cluster.netbird.cloud'
                  : 'lambda-us-west-cluster.netbird.cloud'
              }
            />
          </g>
        )
      })}
    </Diagram>
  )
}
