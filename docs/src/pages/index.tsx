import type { ReactNode } from "react";

import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import Heading from "@theme/Heading";
import Layout from "@theme/Layout";
import ThemedImage from "@theme/ThemedImage";

import styles from "./index.module.css";

type Feature = {
  /** Where the feature lives, shown above the headline. */
  eyebrow: string;
  title: string;
  body: ReactNode;
  link: { to: string; label: string };
  caption: string;
  /** One or more pictures from /img/home, drawn by `kind`. */
  images: { src: string; alt: string; width: number; height: number }[];
  /** How the pictures are arranged. */
  kind?: "window" | "pair" | "phones";
};

const FEATURES: Feature[] = [
  {
    eyebrow: "Readers",
    title: "Comics, manga, ebooks and PDFs, each read the way it should be",
    body: (
      <>
        One reader for <strong>CBZ</strong> and <strong>CBR</strong> with
        paged, double-page, right-to-left and webtoon modes, one for{" "}
        <strong>EPUB</strong> with themes and typography, and one for{" "}
        <strong>PDF</strong>. Reading settings can be kept per series, so a
        manga stays right-to-left without touching anything else.
      </>
    ),
    link: { to: "/docs/reader-settings", label: "Reader settings" },
    caption: "The comic reader in double-page mode.",
    images: [{ src: "reader.webp", width: 1600, height: 900, alt: "Comic reader showing two pages" }],
  },
  {
    eyebrow: "Library",
    title: "Point it at your folders and get series, not files",
    body: (
      <>
        Codex scans your folders, groups books into series and reads the
        metadata already inside them. Each library picks its own scanning
        strategy, so a folder of comics, a manga collection and a shelf of
        novels can each be organized the way they are stored on disk.
      </>
    ),
    link: { to: "/docs/libraries", label: "Libraries and scanning" },
    caption: "A series page: progress, summary, details and its books.",
    images: [{ src: "series.webp", width: 1600, height: 900, alt: "Series detail page" }],
  },
  {
    eyebrow: "Plugins",
    title: "Metadata you approve before it is written",
    body: (
      <>
        Metadata plugins search external sources for a series and show every
        field they would change next to what you have now. Untick what you do
        not want, lock the fields you edited by hand, and apply the rest. Other
        plugins sync reading progress with a tracker or recommend what to read
        next.
      </>
    ),
    link: { to: "/docs/plugins", label: "Plugins" },
    caption: "Previewing a plugin's changes, field by field.",
    images: [
      { src: "metadata.webp", width: 1600, height: 1056, alt: "Preview of metadata changes from a plugin" },
    ],
  },
  {
    eyebrow: "Release tracking",
    title: "Know when the next volume is out",
    body: (
      <>
        Track a series and Codex polls release sources for new chapters and
        volumes, in the languages you read. New releases land in one inbox to
        mark, dismiss or open. It tells you; it does not download anything.
      </>
    ),
    link: { to: "/docs/release-tracking", label: "Release tracking" },
    caption: "The releases inbox, filtered to what is new.",
    images: [{ src: "releases.webp", width: 1600, height: 900, alt: "Releases inbox" }],
  },
  {
    eyebrow: "Search",
    title: "Filters you can stack, save and share",
    body: (
      <>
        Search across every library with fuzzy matching, then narrow it with
        conditions on genres, tags, read status, format, dates and more,
        grouped with <em>all of</em> or <em>any of</em>. Save a set of filters
        as a preset, or send the URL to someone else.
      </>
    ),
    link: { to: "/docs/filtering", label: "Filtering and search" },
    caption: "Advanced search, on the Books tab.",
    images: [{ src: "search.webp", width: 1600, height: 792, alt: "Advanced search results" }],
  },
  {
    eyebrow: "Appearance",
    title: "Your palette, your Home page",
    body: (
      <>
        Every user picks a light or dark theme and one of eight palettes, or
        builds their own from any accent color. Home is yours to arrange too:
        reorder the sections, set them side by side or hide the ones you never
        use. Both follow your account to every browser.
      </>
    ),
    link: { to: "/docs/appearance", label: "Appearance" },
    caption: "The same Home page in Teal (light) and Charcoal and Ember (dark).",
    kind: "pair",
    images: [
      { src: "theme-light.webp", width: 1400, height: 875, alt: "Home in the Teal palette, light theme" },
      {
        src: "theme-dark.webp", width: 1400, height: 875,
        alt: "Home in the Charcoal and Ember palette, dark theme",
      },
    ],
  },
  {
    eyebrow: "Phone and offline",
    title: "Install it, download a series, read on the train",
    body: (
      <>
        Codex is a progressive web app. Add it to your home screen and it runs
        full screen, with a layout made for one hand. Save single books or a
        whole series to the device and keep reading with no connection;
        progress syncs when you are back.
      </>
    ),
    link: { to: "/docs/offline-reading", label: "Offline reading" },
    caption: "Home, a library and search at phone width.",
    kind: "phones",
    images: [
      { src: "phone-home.webp", width: 585, height: 996, alt: "Home on a phone" },
      { src: "phone-series.webp", width: 585, height: 996, alt: "Series list on a phone" },
      { src: "phone-search.webp", width: 585, height: 996, alt: "Search on a phone" },
    ],
  },
];

const ALSO: { title: string; body: string; to: string }[] = [
  {
    title: "Works with the apps you already use",
    body: "OPDS 1.2 and 2.0 catalogs, a Komga-compatible API for apps built for Komga, and KOReader progress sync.",
    to: "/docs/third-party-apps",
  },
  {
    title: "Per-user access",
    body: "Accounts with roles and permissions, access groups, sharing tags, API keys and OIDC single sign-on.",
    to: "/docs/users",
  },
  {
    title: "Collections and read lists",
    body: "Shared collections of series, ordered read lists that span series, and a private Want to Read queue.",
    to: "/docs/collections-readlists",
  },
  {
    title: "Re-read history",
    body: "Progress says where you are now; history keeps every time you finished a book, so a re-read does not erase the first.",
    to: "/docs/reading-progress",
  },
  {
    title: "SQLite or PostgreSQL",
    body: "One file for a homelab, PostgreSQL when you outgrow it. The server is stateless and scales horizontally.",
    to: "/docs/deployment/database",
  },
  {
    title: "An API for everything",
    body: "The web app uses the same documented REST API you can call, with an OpenAPI spec and live updates over SSE.",
    to: "/docs/api",
  },
];

function Picture({
  src,
  alt,
  width,
  height,
  className,
}: {
  src: string;
  alt: string;
  /** Intrinsic size, so the page keeps its shape while the picture loads. */
  width: number;
  height: number;
  className?: string;
}) {
  return (
    <img
      className={className}
      src={useBaseUrl(`/img/home/${src}`)}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
    />
  );
}

/**
 * A hero picture that follows the site theme: Codex in its light theme on
 * the light site, in its dark theme on the dark one.
 */
function HeroPicture({
  name,
  alt,
  width,
  height,
  className,
}: {
  name: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
}) {
  return (
    <ThemedImage
      className={className}
      sources={{
        light: useBaseUrl(`/img/home/${name}-light.webp`),
        dark: useBaseUrl(`/img/home/${name}-dark.webp`),
      }}
      alt={alt}
      width={width}
      height={height}
    />
  );
}

function Hero() {
  const { siteConfig } = useDocusaurusContext();
  return (
    <header className={styles.hero}>
      <div className={styles.heroInner}>
        <p className={styles.heroKicker}>Self-hosted, open source, built in Rust</p>
        <Heading as="h1" className={styles.heroTitle}>
          {siteConfig.title}
        </Heading>
        <p className={styles.heroTagline}>
          A library server for your comics, manga and ebooks. It organizes the
          files you already have, remembers where you stopped on every device,
          and gets out of the way when you read.
        </p>
        <div className={styles.buttons}>
          <Link className={styles.primaryButton} to="/docs/getting-started">
            Get started
          </Link>
          <Link className={styles.secondaryButton} to="/docs/deployment/docker">
            Docker setup
          </Link>
          <Link className={styles.secondaryButton} to="/docs/showcase">
            Take the tour
          </Link>
        </div>
        <div className={styles.heroCode}>
          <code>docker pull ghcr.io/ashdevfr/codex:latest</code>
        </div>
      </div>
      <div className={styles.heroShots}>
        <HeroPicture
          className={styles.heroDesktop}
          name="hero-desktop"
          width={1920}
          height={1080}
          alt="Codex Home page with Keep Reading and recently added series and books"
        />
        <HeroPicture
          className={styles.heroPhone}
          name="hero-phone"
          width={585}
          height={996}
          alt="Codex Home page on a phone"
        />
      </div>
    </header>
  );
}

function FeatureSection({ feature, flipped }: { feature: Feature; flipped: boolean }) {
  const kind = feature.kind ?? "window";
  return (
    <section className={`${styles.feature} ${flipped ? styles.flipped : ""}`}>
      <div className={styles.featureText}>
        <p className={styles.eyebrow}>{feature.eyebrow}</p>
        <Heading as="h2" className={styles.featureTitle}>
          {feature.title}
        </Heading>
        <p className={styles.featureBody}>{feature.body}</p>
        <Link className={styles.featureLink} to={feature.link.to}>
          {feature.link.label} <span aria-hidden="true">→</span>
        </Link>
      </div>
      <figure className={`${styles.figure} ${styles[kind]}`}>
        <div className={styles.shots}>
          {feature.images.map((image) => (
            <Picture key={image.src} className={styles.shot} {...image} />
          ))}
        </div>
        <figcaption className={styles.caption}>{feature.caption}</figcaption>
      </figure>
    </section>
  );
}

function AndAlso() {
  return (
    <section className={styles.also}>
      <Heading as="h2" className={styles.alsoTitle}>
        And also
      </Heading>
      <div className={styles.alsoGrid}>
        {ALSO.map((item) => (
          <Link key={item.title} to={item.to} className={styles.alsoItem}>
            <span className={styles.alsoItemTitle}>{item.title}</span>
            <span className={styles.alsoItemBody}>{item.body}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className={styles.closing}>
      <Heading as="h2" className={styles.closingTitle}>
        One container, and your library is online
      </Heading>
      <div className={styles.buttons}>
        <Link className={styles.primaryButton} to="/docs/getting-started">
          Get started
        </Link>
        <Link className={styles.secondaryButton} to="/docs/configuration">
          Configuration
        </Link>
        <Link className={styles.secondaryButton} to="/docs/api">
          API reference
        </Link>
      </div>
    </section>
  );
}

export default function Home(): ReactNode {
  const { siteConfig } = useDocusaurusContext();
  return (
    <Layout
      title={`${siteConfig.title} - Digital Library Server`}
      description="A self-hosted library server for comics, manga and ebooks, built in Rust"
    >
      <Hero />
      <main className={styles.main}>
        {FEATURES.map((feature, index) => (
          <FeatureSection key={feature.eyebrow} feature={feature} flipped={index % 2 === 1} />
        ))}
        <AndAlso />
      </main>
      <Closing />
    </Layout>
  );
}
