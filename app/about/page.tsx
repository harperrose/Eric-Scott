import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import portrait from "./images/eric-daniel.png";
import archive from "./images/family-archive.png";
import coOp from "./images/university-co-op.png";
import styles from "./about.module.css";

export const metadata: Metadata = {
  title: "About Eric Daniel",
  description: "About Eric Daniel, his approach to design, and selected awards.",
};

const sections = [
  ["welcome", "Welcome"],
  ["briefed", "Briefed"],
  ["top-lined", "Top-lined"],
  ["awarded", "Awarded"],
] as const;

const principles = [
  ["Top-line oriented.", "Optimistic. Curiosity is a hallmark. Asking ‘Why’, ‘What if’, and ‘Why not’ furthers the conversation and creates opportunities to listen and learn."],
  ["Listening", "is the most powerful design tool and is essential in gaining client confidence."],
  ["Pragmatic", "and proudly practical. An advocate for inclusive and comprehensive experiences. Physical, human, and digital elements make for memorable, successful experiences."],
  ["Design Thinking", "and design are strategic tools to invent and improve experiences essential to better business."],
  ["Better business", "is more empathetic, experiential, scalable, and profitable."],
] as const;

const awards = [
  { year: 2026, title: "Shop! Design Gold Award", project: "University Co-op" },
  { year: 2021, title: "Transform Awards, Best Brand Experience", project: "M&M’s Mall of America" },
  { year: 2019, title: "48th International Design Awards, RDI, Best in Class", project: "T-Mobile Signature Store, Las Vegas" },
  { year: 2018, title: "WPPed Cream, Highly Commended", project: "Sprouts Farmers Market" },
] as const;

export default function AboutPage() {
  return (
    <main className={styles.page}>
      <div className={styles.sheet}>
        <h1 className={styles.visuallyHidden}>About Eric Daniel</h1>
        <header className={styles.header}>
          <Link className={styles.brand} href="/">Eric Daniel</Link>
          <nav className={styles.index} aria-label="About sections">
            {sections.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
          </nav>
          <nav className={styles.views} aria-label="Portfolio views">
            <Link href="/">Image</Link>
            <Link href="/?view=list">List</Link>
          </nav>
          <Link className={styles.contact} href="/?view=contact">
            Customer Service <span aria-hidden="true">→</span>
          </Link>
        </header>

        <section id="welcome" className={`${styles.grid} ${styles.welcome}`} aria-labelledby="welcome-title">
          <h2 id="welcome-title" className={styles.visuallyHidden}>Welcome</h2>
          <Image
            src={portrait}
            className={styles.portrait}
            alt="Black-and-white portrait of Eric Daniel"
            loading="eager"
          />
          <p>
            The work here represents collaborations, craft, and the skills of the many individuals I have had
            the pleasure of working with. Creativity is an essential part of life, and that this “business”
            is our “work” is a true gift.
          </p>
        </section>

        <div className={`${styles.grid} ${styles.profile}`}>
          <div className={styles.rightRail}>
            <section id="briefed" aria-labelledby="briefed-title">
              <h2 id="briefed-title" className={styles.visuallyHidden}>Briefed</h2>
              <p>
                Creative concept developer and team leader with 5D skills (2D graphics as well as 3D
                environments, flows, and experiences). I develop beautiful, scalable, functional concepts,
                communications, places, and media to improve brand performance by engaging users.
              </p>
              <div className={styles.archiveRow}>
                <figure>
                  <Image src={archive} className={styles.accentPhoto} alt="Archival photograph of Eric’s grandfather at work" />
                  <figcaption>Retail and experience are in my genes. My grandfather at work.</figcaption>
                </figure>
                <div>
                  <p>
                    The people we serve crave what we deliver: joy. It’s my joy to share this bite-sized
                    site with you. Glance through or dig in as you like. I love questions. Thanks for your
                    consideration, and I look forward to speaking soon.
                  </p>
                  <p>
                    Ultimately, the shopping and consuming public is our client and customer. We owe them our
                    best creative solutions out of respect and gratitude for allowing us to engage and do business with them.
                  </p>
                </div>
              </div>
            </section>

            <section id="top-lined" className={styles.topLined} aria-labelledby="top-lined-title">
              <h2 id="top-lined-title" className={styles.visuallyHidden}>Top-lined</h2>
              <ul>
                {principles.map(([lead, copy]) => (
                  <li key={lead}><strong>{lead}</strong> {copy}</li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        <section id="awarded" className={`${styles.grid} ${styles.awarded}`} aria-labelledby="awarded-title">
          <h2 id="awarded-title" className={styles.visuallyHidden}>Awarded</h2>
          <ul className={styles.awardList}>
            {awards.map(({ year, title, project }) => (
              <li key={year}>
                <div>{title}<span className={styles.awardProject}>{project}</span></div>
                <time dateTime={`${year}`}>{year}</time>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${styles.grid} ${styles.feature}`} aria-labelledby="feature-title">
          <Image
            src={coOp}
            className={styles.accentPhoto}
            alt="Large hanging installation at the University Co-op"
          />
          <div className={styles.featureCopy}>
            <time dateTime="2015">2015</time>
            <div>
              <h2 id="feature-title">University Co-op, University of Texas at Austin</h2>
              <p>Steering a Texas icon since 1896 into the 21st century and beyond by designing on purpose.</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
