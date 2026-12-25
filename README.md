# The Netbird documentation

This repository contains assets required to build the [documentation website for Netbird](https://docs.netbird.io/). It is built using [Next.js](https://nextjs.org/) with MDX support, a modern React framework for building static and dynamic websites.

We're glad that you want to contribute!

- [Reporting bugs and requesting features](#reporting-bugs-and-requesting-features)
- [Contributing to the docs](#contributing-to-the-docs)

## Reporting bugs and requesting features

Netbird uses a discussion-first workflow across all its repositories. Bug reports and
feature requests for the docs start in
[netbird Discussions](https://github.com/netbirdio/netbird/discussions), not as issues here.

| What you want to do | Where to go |
| --- | --- |
| Report a bug, regression, or unexpected behavior | [Issue Triage](https://github.com/netbirdio/netbird/discussions/new?category=issue-triage) |
| Request a feature or share an idea | [Ideas & Feature Requests](https://github.com/netbirdio/netbird/discussions/new?category=ideas-feature-requests) |
| Ask about setup, configuration, or self-hosting | [Q&A / Support](https://github.com/netbirdio/netbird/discussions/new?category=q-a-support) |
| Report a security vulnerability | [Security policy](https://github.com/netbirdio/netbird/security/policy), never a public thread |

Our team triages each discussion. Validated reports become issues in this repository,
linked back to the discussion. See
[How to use Discussions, Issues, and Pull Requests](https://github.com/netbirdio/netbird/discussions/6075)
for the full workflow.

Small fixes like typos, broken links, or documentation corrections can go straight to a
[pull request](#contributing-to-the-docs).

### Requirements
* node 20.9+
* npm 8+

### Installation

```
$ npm install
```

### Local Development

```
$ npm run dev
```

This command starts a local development server and opens up a browser window. Most changes are reflected live without having to restart the server.

## Contributing to the docs

You can click the **Fork** button in the upper-right area of the screen to create a copy of this repository in your GitHub account. This copy is called a _fork_. Make any changes you want in your fork, and when you are ready to send those changes to us, go to your fork and create a new pull request to let us know about it.

Once your pull request is created, a Netbird reviewer will take responsibility for providing clear, actionable feedback. As the owner of the pull request, **it is your responsibility to modify your pull request to address the feedback that has been provided to you by the Netbird reviewer.**

Also, note that you may end up having more than one Netbird reviewer provide you feedback or you may end up getting feedback from a Netbird reviewer that is different than the one initially assigned to provide you feedback.

Furthermore, in some cases, one of your reviewers might ask for a technical review from a Netbird author when needed. Reviewers will do their best to provide feedback in a timely fashion but response time can vary based on circumstances.

### Spelling the product name

The site shows the product name as "Netbird", so type it that way. The build converts any remaining "NetBird" in page text, headings and image alt text, but not in these places:

- `description` exports
- Component props, such as tile names and descriptions
- Sidebar titles in `src/components/NavigationDocs.jsx` and `src/components/NavigationAPI.jsx`
- Text inside diagrams

Put names that have to match the product in inline code, such as dashboard labels, notifications and file paths. Code always keeps the spelling you type:

```mdx
Select `NetBird SSH` as the protocol.
```

Don't respell "NetBird" in an existing heading. Section links come from the spelling in the file (`#net-bird-client-setup`), so changing it breaks links to that section.

## Code of conduct

Participation in the Netbird community is governed by the [Netbird Code of Conduct](https://github.com/netbirdio/netbird/blob/main/CODE_OF_CONDUCT.md).

## Components and Use

This documentation uses several custom MDX components. Here's a guide to the most commonly used components:

### Alert Components

Use these components to highlight important information:

#### Note
Displays informational content with an orange theme:

```mdx
import {Note} from "@/components/mdx"

<Note>
    Netbird is an **[open-source](https://github.com/netbirdio/netbird)** project and can be self-hosted.
    See a comparison between the self-hosted and cloud-hosted versions [here](/selfhosted/self-hosted-vs-cloud-netbird).
</Note>
```

#### Warning
Displays warning content with a red theme:

```mdx
import {Warning} from "@/components/mdx"

<Warning>
    The API is still in Beta state so some errors might not be handled properly yet.
</Warning>
```

#### Success
Displays success messages with a green theme:

```mdx
import {Success} from "@/components/mdx"

<Success>
    Your configuration has been successfully applied.
</Success>
```

### Tiles Component

Displays a grid of clickable cards with hover effects. Perfect for listing related resources or guides:

```mdx
import {Tiles} from "@/components/Tiles"

<Tiles 
  title="About Netbird" 
  id="about-netbird" 
  items={[
    {
      href: '/about-netbird/how-netbird-works',
      name: 'How Netbird Works',
      description: 'Learn about Netbird concepts, architecture, protocols, and how it creates secure networks.',
    },
    {
      href: '/about-netbird/netbird-vs-traditional-vpn',
      name: 'Netbird vs. Traditional VPN',
      description: 'Discover how Netbird compares to traditional VPNs and understand the advantages of Zero Trust networking.',
    },
  ]} 
/>
```

**Props:**
- `title` (string, required): The heading title for the tiles section
- `id` (string, optional): Optional id for the heading anchor
- `items` (array, required): Array of objects with `href`, `name`, and `description`
- `buttonText` (string, optional): Button text (defaults to "Read more" - currently unused as cards are fully clickable)

### YouTube Component

Embeds YouTube videos with customizable parameters:

```mdx
import {YouTube} from "@/components/YouTube"

<YouTube videoId="CFa7SY4Up9k" />

// With custom parameters
<YouTube 
  videoId="CFa7SY4Up9k" 
  title="Video Title"
  start={175}
  color="white"
  modestbranding={1}
  rel={1}
/>

// Or use a URL instead of videoId
<YouTube url="https://www.youtube.com/watch?v=CFa7SY4Up9k" />
```

**Props:**
- `videoId` (string): YouTube video ID
- `url` (string): YouTube URL (alternative to videoId)
- `title` (string, optional): Video title
- `start` (number, optional): Start time in seconds
- `color` (string, optional): Progress bar color - `'white'` or `'red'` (default: `'white'`)
- `modestbranding` (number, optional): Reduces YouTube branding - `0` or `1` (default: `1`)
- `controls` (number, optional): Show/hide controls - `0`, `1`, or `2` (default: `1`)
- `rel` (number, optional): Show related videos - `0` or `1` (default: `1`)

The video loads only after the reader clicks play. To show a preview image, add a 320×180 JPEG at `public/docs-static/img/youtube/<videoId>.jpg`.

### Diagrams

All diagrams open in a larger view when clicked. There are three ways to add one.

#### Mermaid
Works well for flowcharts and sequence diagrams. Fenced `mermaid` blocks render automatically:

````mdx
```mermaid
flowchart LR
  A[Laptop] --> B[Routing peer] --> C[Database]
```
````

#### Text diagrams
Add a `diagram` title to a code block that contains a box-drawing diagram. Without the title, it shows as a plain code block:

````mdx
```{{ diagram: 'Reaching a server through a routing peer' }}
┌────────┐       ┌──────────────┐       ┌────────┐
│ Laptop │ ────► │ Routing peer │ ────► │ Server │
└────────┘       └──────────────┘       └────────┘
```
````

#### Drawn diagrams
These are components in `src/components/diagrams/` that you import into a page:

```mdx
import { Signal } from '@/components/diagrams/Architecture'

<Signal />
```

To add one, export a 7680×4320 PNG to `public/docs-static/img/diagrams/` and wrap it in `DiagramImage`:

```jsx
export function Signal() {
  return (
    <DiagramImage
      file="SignalNew.png"
      title="Signal and STUN"
      description="Each peer discovers its public IP address and port through STUN. The peers exchange encrypted connection candidates through Signal and then establish a direct WireGuard tunnel."
    />
  )
}
```

Include the title in the image itself, because the page doesn't show it separately. `description` is the alt text, so explain what the diagram shows. For simpler drawings, build an SVG from `Diagram`, `Node` and `Edge` instead, as `src/components/diagrams/Examples.jsx` does.

### Button Component

Creates styled buttons with multiple variants:

```mdx
import {Button} from "@/components/Button"

// Primary button (default)
<Button href="https://app.netbird.io/install" arrow="right">
  Get started
</Button>

// Secondary button
<Button href="/path" variant="secondary">
  Learn more
</Button>

// Outline button
<Button href="/path" variant="outline">
  Explore
</Button>

// Text button
<Button href="/path" variant="text" arrow="right">
  Read more
</Button>

// With left arrow
<Button href="/path" arrow="left">
  Back
</Button>
```

**Props:**
- `variant` (string, optional): Button style - `'primary'`, `'secondary'`, `'filled'`, `'outline'`, or `'text'` (default: `'primary'`)
- `href` (string, optional): Link URL (creates a link if provided, otherwise renders as button)
- `arrow` (string, optional): Arrow icon - `'left'` or `'right'`
- `children` (required): Button text content

### Other Common Components

#### Row and Col
Create two-column layouts:

```mdx
import {Row, Col} from "@/components/mdx"

<Row>
  <Col>
    Left column content
  </Col>
  <Col sticky>
    Right column content (sticky on scroll)
  </Col>
</Row>
```

#### Properties and Property
Define API properties or configuration options:

```mdx
import {Properties, Property} from "@/components/mdx"

<Properties>
  <Property name="apiKey" type="string" required>
    Your API key for authentication.
  </Property>
  <Property name="timeout" type="number" min={0} max={300}>
    Request timeout in seconds (default: 30).
  </Property>
</Properties>
```

#### Badge
Displays small status badges:

```mdx
import {Badge} from "@/components/mdx"

<Badge>New</Badge>
<Badge variant="secondary">Beta</Badge>
```

#### Code Blocks
Code syntax highlighting (automatically available):

```mdx
\`\`\`bash
npm install
npm run dev
\`\`\`

// Or use code groups for multiple languages
<CodeGroup>
  ```bash title="Installation"
  npm install
  ```
  ```yarn title="Installation"
  yarn install
  ```
</CodeGroup>
```

## Thank you

Netbird thrives on community participation, and we appreciate your contributions to our website and our documentation!