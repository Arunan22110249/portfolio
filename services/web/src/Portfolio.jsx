import { useEffect, useState } from 'react';
import { api } from './api/client';
import './styles/portfolio.css';

const NAV_ITEMS = [
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'research', label: 'Research' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
];

function useTheme() {
  const [theme, setTheme] = useState(() => localStorage.getItem('portfolio-theme') || 'dark');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('portfolio-theme', theme);
  }, [theme]);

  return [theme, setTheme];
}

function usePortfolio() {
  const [state, setState] = useState({ status: 'loading', data: null, error: null });

  useEffect(() => {
    let active = true;
    api
      .getPortfolio()
      .then((data) => active && setState({ status: 'ready', data, error: null }))
      .catch((error) => active && setState({ status: 'error', data: null, error }));
    return () => {
      active = false;
    };
  }, []);

  return state;
}

function Section({ id, title, children }) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-title`}>
      <div className="container">
        <h2 id={`${id}-title`} className="section-title">
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}

function Header({ name, links, theme, onToggleTheme }) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#top" className="wordmark" aria-label={`${name}, home`}>
          {name}
        </a>
        <nav aria-label="Primary">
          <ul className="nav-list">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`}>{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="header-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>
      </div>
    </header>
  );
}

function Hero({ identity, contact, links }) {
  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="container">
        <p className="eyebrow">{identity.location}</p>
        <h1 id="hero-title" className="hero-name">
          {identity.name}
        </h1>
        <p className="hero-headline">{identity.headline}</p>
        <p className="hero-intro">{identity.introduction}</p>

        <div className="hero-actions">
          <a className="button primary" href="#projects">
            View projects
          </a>
          <a className="button" href={`mailto:${contact.email}`}>
            Email me
          </a>
        </div>

        <ul className="contact-row" aria-label="Contact details">
          <li>
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
          </li>
          <li>
            <a href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a>
          </li>
          {links.map((link) => (
            <li key={link.label}>
              <a href={link.url} target="_blank" rel="noreferrer">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Metrics({ metrics }) {
  return (
    <section className="metrics" aria-label="Impact summary">
      <div className="container metrics-grid">
        {metrics.map((metric) => (
          <div key={metric.label} className="metric">
            <span className="metric-value">{metric.value}</span>
            <span className="metric-label">{metric.label}</span>
            <span className="metric-context">{metric.context}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Experience({ items }) {
  return (
    <Section id="experience" title="Experience">
      <ol className="timeline">
        {items.map((item) => (
          <li key={`${item.organization}-${item.period}`} className="timeline-item">
            <div className="timeline-head">
              <h3>
                {item.role} <span className="muted">at</span> {item.organization}
              </h3>
              <p className="meta">
                {item.period}
                {item.team ? ` · ${item.team}` : ''}
              </p>
            </div>
            <ul className="bullets">
              {item.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function ProjectCard({ project }) {
  return (
    <article className="card">
      <header>
        <p className="eyebrow">{project.name}</p>
        <h3>{project.headline}</h3>
        <p className="tagline">{project.tagline}</p>
      </header>
      <p>{project.description}</p>
      <h4 className="detail-label">Technical details</h4>
      <ul className="bullets">
        {project.highlights.map((highlight) => (
          <li key={highlight}>{highlight}</li>
        ))}
      </ul>
      <ul className="chips" aria-label="Tech stack">
        {project.stack.map((tech) => (
          <li key={tech} className="chip">
            {tech}
          </li>
        ))}
      </ul>
      <a className="card-link" href={project.github} target="_blank" rel="noreferrer">
        View on GitHub
      </a>
    </article>
  );
}

function Projects({ items }) {
  const featured = items.filter((project) => project.featured);
  const additional = items.filter((project) => !project.featured);

  return (
    <>
      <Section id="projects" title="Featured Projects">
        <div className="card-grid">
          {featured.map((project) => (
            <ProjectCard key={project.name} project={project} />
          ))}
        </div>
      </Section>
      <Section id="additional" title="Additional Projects">
        <div className="card-grid">
          {additional.map((project) => (
            <ProjectCard key={project.name} project={project} />
          ))}
        </div>
      </Section>
    </>
  );
}

function Research({ items }) {
  return (
    <Section id="research" title="Research">
      <div className="card-grid">
        {items.map((paper) => (
          <article key={paper.id} className="card">
            <p className="eyebrow">Research · {paper.status}</p>
            <h3>{paper.title}</h3>
            <p>{paper.plainSummary}</p>
            <ul className="chips" aria-label="Topics">
              {paper.keywords.map((keyword) => (
                <li key={keyword} className="chip">
                  {keyword}
                </li>
              ))}
            </ul>
            <p className="result">{paper.result}</p>
            <p className="meta">{paper.evaluation}</p>
            {paper.note ? <p className="note">{paper.note}</p> : null}
            <a className="card-link" href={paper.url} target="_blank" rel="noreferrer">
              Read paper on arXiv ({paper.id})
            </a>
          </article>
        ))}
      </div>
    </Section>
  );
}

function Skills({ categories }) {
  return (
    <Section id="skills" title="Skills">
      <div className="skills-grid">
        {Object.entries(categories).map(([category, skills]) => (
          <div key={category} className="skill-group">
            <h3>{category}</h3>
            <ul className="chips">
              {skills.map((skill) => (
                <li key={skill} className="chip">
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Education({ education, certifications }) {
  return (
    <Section id="education" title="Education & Certifications">
      <div className="two-col">
        <article className="card">
          <h3>{education.institution}</h3>
          <p>{education.degree}</p>
          <p className="meta">
            {education.period} · CGPA {education.cgpa}
          </p>
          <p className="meta">Relevant coursework: {education.coursework.join(', ')}</p>
        </article>
        <article className="card">
          <h3>Certifications</h3>
          <ul className="bullets">
            {certifications.map((cert) => (
              <li key={cert}>{cert}</li>
            ))}
          </ul>
        </article>
      </div>
    </Section>
  );
}

function Contact({ contact, links }) {
  return (
    <Section id="contact" title="Contact">
      <p className="contact-lead">
        Open to software engineering roles in backend, distributed systems and applied ML. The fastest way to reach me is email.
      </p>
      <div className="contact-actions">
        <a className="button primary" href={`mailto:${contact.email}`}>
          {contact.email}
        </a>
        {links.map((link) => (
          <a key={link.label} className="button" href={link.url} target="_blank" rel="noreferrer">
            {link.label}
          </a>
        ))}
      </div>
    </Section>
  );
}

function Footer({ name }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <p>
          © {new Date().getFullYear()} {name}
        </p>
      </div>
    </footer>
  );
}

export default function Portfolio() {
  const [theme, setTheme] = useTheme();
  const { status, data, error } = usePortfolio();

  if (status === 'loading') {
    return (
      <div className="state" role="status">
        Loading portfolio…
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="state" role="alert">
        Could not load portfolio content. {error?.message}
      </div>
    );
  }

  const { identity, contact, links, metrics, experience, projects, research, skills, education, certifications } = data;

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header
        name={identity.name}
        links={links}
        theme={theme}
        onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      />
      <main id="main">
        <Hero identity={identity} contact={contact} links={links} />
        <Metrics metrics={metrics} />
        <Experience items={experience} />
        <Projects items={projects} />
        <Research items={research} />
        <Skills categories={skills} />
        <Education education={education} certifications={certifications} />
        <Contact contact={contact} links={links} />
      </main>
      <Footer name={identity.name} />
    </>
  );
}
