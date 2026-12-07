import React from 'react';
import {
  ArrowRight,
  Boxes,
  Braces,
  BriefcaseBusiness,
  Code2,
  DollarSign,
  Mail,
  MonitorCog,
  SlidersHorizontal,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { GITHUB_URL, LINKEDIN_URL } from '../profile';

const highlights = [
  {
    number: '01',
    category: 'Open source · Linux kernel',
    title: 'Fixed a gadgetfs use-after-free',
    description:
      'Contributed and had accepted a one-line ownership fix that prevents stale cleanup from freeing an already released USB device.',
    path: '/contributions/linux',
    proof: 'Accepted upstream · 1 file changed',
    icon: Braces,
  },
  {
    number: '02',
    category: 'Systems · Simulation',
    title: 'Linux Digital Twin',
    description:
      'Interactive process scheduling, memory, syscall, and fault-injection model with deterministic runtime metrics.',
    path: '/linux',
    proof: 'React · deterministic simulation · tests',
    icon: MonitorCog,
  },
  {
    number: '03',
    category: 'Graphics · 3D',
    title: 'Procedural City Drive',
    description:
      'A browser-based driving environment with seeded generation, traffic, signals, collision, transit, and pedestrian systems.',
    path: '/drive',
    proof: 'Three.js · procedural systems · physics',
    icon: Boxes,
  },
  {
    number: '04',
    category: 'Markets · Interactive systems',
    title: 'Market Microstructure Lab',
    description:
      'Synthetic agents, order matching, live price formation, and call/put expiry scenarios in a browser-only trading terminal.',
    path: '/market',
    proof: 'Matching engine · charting · options payoffs',
    icon: SlidersHorizontal,
  },
];

export default function PortfolioHome() {
  return (
    <div className="-mt-4 space-y-20">
      <header className="grid min-h-[68vh] content-center gap-10 border-b border-line pb-16 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end">
        <div>
          <p className="text-xs font-bold uppercase text-teal">
            Senior Software Engineer · Distributed systems &amp; applied AI
          </p>
          <h1 className="mt-5 max-w-4xl text-5xl font-bold leading-[0.98] text-ink sm:text-6xl lg:text-7xl">
            Rafael A. Diaz Cruz
          </h1>
          <p className="mt-7 max-w-3xl text-xl leading-8 text-muted sm:text-2xl">
            I build LLM-powered agents, distributed systems, and cloud-native services, with 7+ years at
            American Express and General Motors.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/aboutme"
              className="inline-flex items-center gap-2 bg-teal px-5 py-3 font-bold text-paper"
            >
              Experience &amp; education <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <a
              href="#selected-work"
              className="inline-flex items-center gap-2 border border-line px-5 py-3 font-bold text-ink hover:border-teal hover:text-teal"
            >
              View selected work
            </a>
          </div>
        </div>
        <aside className="border-l-2 border-teal pl-5">
          <p className="text-xs font-bold uppercase text-muted">Currently</p>
          <p className="mt-2 text-lg font-bold text-ink">Full Stack Software Engineer at American Express</p>
          <p className="mt-2 text-sm leading-6 text-muted">
            LLM agents · microservices · Kafka · Kubernetes · NoSQL
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="border border-line px-2 py-1 text-xs text-muted">7+ years</span>
            <span className="border border-line px-2 py-1 text-xs text-muted">M.S. CS, UC Davis</span>
            <span className="border border-line px-2 py-1 text-xs text-muted">Linux contributor</span>
          </div>
        </aside>
      </header>

      <section aria-labelledby="evidence-heading" className="grid gap-8 lg:grid-cols-[16rem_1fr]">
        <div>
          <p className="text-xs font-bold uppercase text-teal">Credibility</p>
          <h2 id="evidence-heading" className="mt-2 text-3xl font-bold text-ink">
            Evidence over adjectives.
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            The work is interactive, source-backed, and built in the open wherever possible.
          </p>
        </div>
        <div className="grid gap-px bg-line sm:grid-cols-3">
          <div className="bg-panel p-6">
            <BriefcaseBusiness className="text-teal" size={22} aria-hidden="true" />
            <p className="mt-8 text-3xl font-bold text-ink">7+ years</p>
            <p className="mt-2 text-sm text-muted">
              Full stack engineering at American Express, General Motors, and as a consultant
            </p>
          </div>
          <div className="bg-panel p-6">
            <DollarSign className="text-teal" size={23} aria-hidden="true" />
            <p className="mt-8 text-3xl font-bold text-ink">$250K / yr</p>
            <p className="mt-2 text-sm text-muted">
              Licensing cost eliminated by leading an RDBMS-to-Couchbase migration, with 2x faster performance
            </p>
          </div>
          <div className="bg-panel p-6">
            <Code2 className="text-teal" size={22} aria-hidden="true" />
            <p className="mt-8 text-3xl font-bold text-ink">10 patches</p>
            <p className="mt-2 text-sm text-muted">
              Submitted to the upstream Linux kernel, including an accepted fix with an interactive
              walkthrough
            </p>
          </div>
        </div>
      </section>

      <section id="selected-work" aria-labelledby="selected-work-heading">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase text-teal">Selected work</p>
            <h2 id="selected-work-heading" className="mt-2 text-4xl font-bold text-ink">
              Built to be inspected.
            </h2>
          </div>
          <Link
            to="/workbench"
            className="inline-flex items-center gap-2 text-sm font-bold text-muted hover:text-teal"
          >
            Open all experiments <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-8 divide-y divide-line border-y border-line">
          {highlights.map(({ number, category, title, description, path, proof, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              className="group grid gap-5 py-7 transition-colors hover:bg-panel sm:grid-cols-[3rem_minmax(0,1fr)_20rem_auto] sm:items-center sm:px-4"
            >
              <span className="font-mono text-xs text-muted">{number}</span>
              <div>
                <p className="text-xs font-bold uppercase text-teal">{category}</p>
                <h3 className="mt-2 text-2xl font-bold text-ink group-hover:text-teal">{title}</h3>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{description}</p>
              </div>
              <p className="flex items-center gap-2 text-xs text-muted">
                <Icon size={16} className="shrink-0 text-teal" aria-hidden="true" />
                {proof}
              </p>
              <ArrowRight
                className="text-line transition-colors group-hover:text-teal"
                size={22}
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="skills-heading"
        className="grid gap-8 border-t border-line pt-16 lg:grid-cols-[16rem_1fr]"
      >
        <div>
          <p className="text-xs font-bold uppercase text-teal">Technical range</p>
          <h2 id="skills-heading" className="mt-2 text-3xl font-bold text-ink">
            From platform to interaction.
          </h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          {[
            ['AI, LLMs & Agents', 'LangChain, LangGraph, MCP, FastAPI, PyTorch, llama.cpp, Transformers.js'],
            [
              'Backend & Distributed Systems',
              'Java, Spring Boot, Python, REST, microservices, Kafka, Couchbase, PostgreSQL',
            ],
            ['Cloud & DevOps', 'Docker, Kubernetes, Helm, GitHub Actions, Jenkins, Azure Pipelines'],
            ['Frontend & Systems', 'React, Three.js, Jest, Cypress, Linux kernel, C/C++, CUDA, MPI, OpenMP'],
          ].map(([title, skills]) => (
            <div key={title} className="border-l border-line pl-4">
              <h3 className="font-bold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{skills}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-8 border-t border-line py-12 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <p className="text-xs font-bold uppercase text-teal">Let’s talk</p>
          <h2 className="mt-2 text-3xl font-bold text-ink">
            Building complex systems that people can understand and use.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
            For software engineering opportunities, collaborations, or technical conversations.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 bg-accent px-4 py-3 font-bold text-paper"
          >
            <Mail size={17} aria-hidden="true" /> Email Rafael
          </Link>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="border border-line p-3 text-ink hover:border-teal hover:text-teal"
          >
            <Code2 size={19} aria-hidden="true" />
          </a>
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
            className="border border-line p-3 text-ink hover:border-teal hover:text-teal"
          >
            <BriefcaseBusiness size={19} aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
