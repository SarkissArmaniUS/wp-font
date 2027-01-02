import { BRAND } from '../brand'

// Text version of the diagram: also read by screen readers and shown on narrow screens.
const STEPS = [
  {
    title: 'An editor writes content in WordPress',
    text: 'Posts and Watches are normal WordPress content. The Watch type, its price and color fields, and the reactions table come from a custom plugin.',
  },
  {
    title: 'WordPress publishes it over the REST API',
    text: 'The site reads /wp/v2/posts and /wp/v2/watches. The plugin adds /wpfront/v1/reactions for likes, and Gutenberg blocks for the editor.',
  },
  {
    title: 'React fetches and shows it',
    text: 'Components call hooks, hooks call one small API layer. Post HTML is cleaned with DOMPurify before it is shown.',
  },
  {
    title: 'Three.js draws the watch',
    text: 'The 3D viewer loads lazily. It uses a real .glb file, a lighter copy on a slow connection, or a model built in code as a fallback.',
  },
  {
    title: 'If WordPress is off, a snapshot takes over',
    text: 'The same content is saved as JSON files in the project. The badge in the header shows which source is used.',
  },
  {
    title: 'Every change is checked before it goes live',
    text: 'GitHub runs linting, unit tests, a build and browser tests with a real WebGL canvas. Only green changes reach the public site.',
  },
]

const FEATURES = [
  { title: 'Journal', text: 'Posts with category filter, debounced search and a page for each post that opens from a direct link.' },
  { title: 'Collection', text: 'A custom Watch post type in WordPress: name, price, colors and model files become cards and a 3D viewer.' },
  { title: '3D viewer', text: 'Drag to turn the watch. A real .glb model, or a watch built in code when no file is set. The hands follow real time.' },
  { title: 'Adaptive quality', text: 'On a slow connection or with data saver on, lighter textures load first and the full model follows.' },
  { title: 'Reactions', text: 'A plugin with its own database table, a REST route with validation and rate limiting, cached counters and a block.' },
  { title: 'GitHub block', text: 'A block that asks the GitHub API on the server, caches the answer and shows a repository card.' },
  { title: 'Live and snapshot', text: 'A badge shows the data source. Without WordPress the site still works from saved JSON.' },
  { title: 'SEO', text: 'Title, description, Open Graph tags and JSON-LD for every page, set from the page data.' },
  { title: 'Motion', text: 'GSAP reveals and counters. Everything calms down when the visitor asks for reduced motion.' },
  { title: 'Safe by default', text: 'Post HTML is sanitized, REST input is validated, PHP output is escaped.' },
  { title: 'Tested', text: 'Unit and component tests, browser tests with a real WebGL canvas, PHP coding standards and CI on every change.' },
  { title: 'Documented', text: 'This page, the README and a rules file for the AI assistant that describe how the project is built.' },
]

const REPO = 'https://github.com/SarkissArmaniUS/wp-font'

const PARTS = [
  { name: 'plugin/wp-post-reactions', text: 'PHP plugin: reactions, Watch type, blocks' },
  { name: 'src/api', text: 'The only place that talks to WordPress, with the snapshot fallback' },
  { name: 'src/hooks', text: 'Data and state: posts, watches, reactions, routing, SEO' },
  { name: 'src/components', text: 'Screens and small UI parts' },
  { name: 'src/three', text: 'Watch model, .glb loader, 3D scene' },
  { name: 'tests/e2e', text: 'Browser tests with WordPress mocked' },
  { name: '.github/workflows', text: 'CI: one job for the app, one for the plugin' },
]

// One labelled box of the diagram.
function Box({ x, y, w, h, title, lines, tone = 'plain' }) {
  return (
    <g className={`arch__box arch__box--${tone}`}>
      <rect x={x} y={y} width={w} height={h} rx="8" />
      <text className="arch__title" x={x + 16} y={y + 28}>
        {title}
      </text>
      {lines.map((line, index) => (
        <text key={line} className="arch__line-text" x={x + 16} y={y + 54 + index * 22}>
          {line}
        </text>
      ))}
    </g>
  )
}

function Diagram() {
  return (
    <svg
      className="arch__svg"
      viewBox="0 0 960 470"
      role="img"
      aria-label="Diagram: WordPress with the plugin sends content through the REST API to the React app, which draws it with Three.js. The GitHub API feeds a block in the plugin, model files load on demand, and a snapshot of the content is used when WordPress is off. GitHub checks every change before it goes live."
    >
      <defs>
        <marker id="arch-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <path d="M0 0L10 5L0 10z" className="arch__arrowhead" />
        </marker>
      </defs>

      <Box
        x={16}
        y={20}
        w={270}
        h={150}
        title="WordPress"
        lines={['Posts, categories, media', 'Plugin: Watch type, reactions', 'Gutenberg blocks']}
        tone="wp"
      />
      <Box
        x={345}
        y={20}
        w={270}
        h={150}
        title="REST API"
        lines={['/wp/v2/posts, /watches', '/wpfront/v1/reactions', '/wpfront/v1/github-repo']}
      />
      <Box
        x={674}
        y={20}
        w={270}
        h={150}
        title="React app"
        lines={['api, hooks, components', 'Three.js viewer, GSAP', 'SEO tags, DOMPurify']}
        tone="app"
      />

      <path className="arch__path" d="M286 95H343" markerEnd="url(#arch-arrow)" />
      <path className="arch__path" d="M615 95H672" markerEnd="url(#arch-arrow)" />
      <text className="arch__caption" x={314} y={84} textAnchor="middle">JSON</text>
      <text className="arch__caption" x={643} y={84} textAnchor="middle">fetch</text>

      <Box x={16} y={230} w={270} h={80} title="GitHub API" lines={['Repo data, cached for an hour']} tone="soft" />
      <path className="arch__path" d="M151 230V172" markerEnd="url(#arch-arrow)" />
      <text className="arch__caption" x={164} y={206}>read by the plugin</text>

      <Box x={345} y={230} w={270} h={80} title="Snapshot" lines={['public/*.json, saved content']} tone="soft" />
      <path className="arch__path arch__path--dashed" d="M480 230V200H720V172" markerEnd="url(#arch-arrow)" />
      <text className="arch__caption" x={492} y={192}>if WordPress is off</text>

      <Box x={674} y={230} w={270} h={80} title="Model files" lines={['.glb: full and light version']} tone="soft" />
      <path className="arch__path" d="M875 230V172" markerEnd="url(#arch-arrow)" />
      <text className="arch__caption" x={866} y={218} textAnchor="end">loaded on demand</text>

      <rect className="arch__lane" x={16} y={350} width={928} height={96} rx="8" />
      <text className="arch__title" x={32} y={378}>Delivery</text>
      <g className="arch__steps">
        <text x={32} y={412}>Code on GitHub</text>
        <text x={190} y={412}>→ CI: lint, unit tests, build, browser tests, PHP standards</text>
        <text x={640} y={412}>→ Vercel: public snapshot site</text>
      </g>
    </svg>
  )
}

// Explains how the pieces fit together, from WordPress to the screen.
export default function ArchitecturePage() {
  return (
    <>
      <header className="watches__head">
        <p className="eyebrow">{BRAND} · Architecture</p>
        <h1>How it works</h1>
        <p className="hero__lead">
          A headless WordPress site: WordPress keeps the content, and a React app shows it. This page follows the data
          from the editor to the screen.
        </p>
      </header>

      <section className="arch" aria-label="Architecture diagram">
        <Diagram />
      </section>
      <p className="arch__hint">Swipe sideways to see the whole diagram.</p>

      <section className="arch__section" aria-labelledby="steps-title">
        <h2 id="steps-title" className="section-title">Step by step</h2>
        <ol className="arch__steps-list">
          {STEPS.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="arch__section" aria-labelledby="features-title">
        <h2 id="features-title" className="section-title">Everything in the project</h2>
        <ul className="arch__features">
          {FEATURES.map((feature) => (
            <li key={feature.title}>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="arch__section" aria-labelledby="parts-title">
        <h2 id="parts-title" className="section-title">Where to look in the code</h2>
        <ul className="arch__parts">
          {PARTS.map((part) => (
            <li key={part.name}>
              <code>{part.name}</code>
              <span>{part.text}</span>
            </li>
          ))}
        </ul>
        <p className="arch__links">
          <a className="link" href={REPO} target="_blank" rel="noreferrer">
            Source on GitHub
          </a>
          <a className="link" href="#/watches">
            See the 3D collection
          </a>
        </p>
      </section>
    </>
  )
}
