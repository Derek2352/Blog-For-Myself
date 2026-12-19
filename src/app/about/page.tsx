import type { Metadata } from 'next';
import { ArrowUpRight, Download } from 'lucide-react';
import { site, resume } from '@/data/site';
import { personSchema } from '@/lib/schema';
import { HARBOUR_ABOUT_ART } from '@/lib/editorial-art';
import { SITE_URL } from '@/lib/site-url';
import PageWash from '../_chrome/PageWash';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Who I am: YUNG Ming Yin (Derek), Financial Analysis & FinTech undergraduate in Hong Kong and AI-creative practitioner.',
  alternates: { canonical: '/about/' },
};

const LEVELS: [RegExp, number][] = [
  [/\bnative\b/i, 5],
  [/\bfluent\b/i, 4],
  [/\b(upper[- ])?intermediate\b/i, 3],
  [/\b(elementary|basic)\b/i, 1],
];

function language(line: string) {
  const [name, rest = ''] = line.split(/\s+[—-]\s+/);
  const level = LEVELS.find(([re]) => re.test(rest))?.[1];
  return { name, rest, level };
}

export default function AboutPage() {
  const linkedin: string = site.linkedin;
  const { education, certifications, languages, tools } = resume;

  return (
    <>
      <PageWash hue={32} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personSchema(new URL(SITE_URL))).replace(/</g, '\\u003c'),
        }}
      />
      <div className="wrap astra-inner" data-pagefind-body>
        <article className="astra-article">
          <header>
            <h1 className="astra-page-h1">{site.title}</h1>
            <p className="astra-article-sub">
              {site.name} · Hong Kong
            </p>
            <p className="astra-page-lede">
              I’m a Financial Analysis &amp; FinTech undergraduate at The Hang Seng University of
              Hong Kong and an AI-creative practitioner. This is the director’s cut of my CV: the
              projects, competitions, study trips, and how they felt.
            </p>
            <div className="astra-hero-buttons">
              <a href={site.cvPath} className="astra-primary" download>
                Download CV <Download size={17} aria-hidden="true" />
              </a>
              <a className="astra-secondary-link" href={`mailto:${site.email}`}>
                Email me <ArrowUpRight size={17} aria-hidden="true" />
              </a>
              <a
                className="astra-secondary-link"
                href={site.github}
                target="_blank"
                rel="noopener"
              >
                GitHub <ArrowUpRight size={17} aria-hidden="true" />
              </a>
              {linkedin && (
                <a
                  className="astra-secondary-link"
                  href={linkedin}
                  target="_blank"
                  rel="noopener"
                >
                  LinkedIn <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              )}
            </div>
          </header>

          <figure className="astra-figure">
            <img
              className="astra-scene"
              src={HARBOUR_ABOUT_ART.image.src}
              alt={HARBOUR_ABOUT_ART.alt}
              width={HARBOUR_ABOUT_ART.image.width}
              height={HARBOUR_ABOUT_ART.image.height}
              loading="eager"
            />
          </figure>

          <div className="prose-reflection about-body astra-prose">
            <p className="about-lede">
              Two registers, one habit: reading numbers carefully and composing frames deliberately.
              The finance side and the creative side feed each other. The research pipelines I build
              borrow the discipline of financial analysis; the way I present work borrows the eye I
              trained on film and design.
            </p>
            <p>
              Each entry on this site ends with a written reflection covering the honest questions a
              one-page CV never asks. That is the reason this archive exists.
            </p>

            <h2>Education</h2>
            <div className="about-school">
              <p className="about-school-name">{education.school}</p>
              <p>{education.degree}</p>
              <p className="rail">
                {education.dates} · {education.gpa}
              </p>
            </div>

            <h2>Certifications</h2>
            <ol className="about-badges">
              {certifications.map((c, i) => (
                <li key={c}>
                  <span className="about-badge-n" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {c}
                </li>
              ))}
            </ol>

            <h2>Languages</h2>
            <ul className="about-langs">
              {languages.map((l) => {
                const { name, rest, level } = language(l);
                return (
                  <li key={l}>
                    <span className="about-lang-name">{name}</span>
                    <span className="about-lang-level">{rest}</span>
                    {level && (
                      <span className="about-meter" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <span key={n} data-on={n <= level ? '' : undefined} />
                        ))}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>

            <h2>Tools</h2>
            <ul className="about-tools">
              {tools.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </article>
      </div>
    </>
  );
}
