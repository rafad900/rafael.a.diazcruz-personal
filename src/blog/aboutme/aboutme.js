import { Box, Button, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import React from 'react';
import ExperienceEntry from './experience';
import { GITHUB_URL, LINKEDIN_URL } from '../profile';

const education = [
  {
    school: 'UC Davis',
    degree: 'Master of Science in Computer Science',
    graduated: 'June 2025',
    gpa: '3.5',
  },
  {
    school: 'Sonoma State University',
    degree: 'Bachelor of Science in Computer Science',
    graduated: 'June 2020',
    gpa: '3.2',
  },
];

const experience = [
  {
    company: 'American Express',
    period: 'May 2022 – Present',
    title: 'Full Stack Software Engineer',
    description:
      'Building LLM-powered agents, distributed systems, and cloud-native services for customer and merchant platforms.',
    achievements: [
      'Built LLM agents with LangChain, LangGraph, and FastAPI, including a customer card-application agent that calls REST APIs through MCP',
      'Led a migration from a legacy RDBMS to Couchbase NoSQL for ~1M customer records, delivering 2x faster performance and eliminating $250K in annual licensing costs',
      'Decomposed monolithic Java Spring applications into microservices, converting SOAP endpoints to REST APIs used daily by ~1,000 merchants across multiple countries',
      'Built a Kafka pipeline delivering travel-benefit notices across 10 countries, and deployed Spring Boot services to Kubernetes with Helm and GitHub Actions',
    ],
  },
  {
    company: 'General Motors',
    period: 'Feb 2021 – May 2022',
    title: 'Full Stack Software Engineer',
    description:
      'Built customer-facing React applications and Spring Boot APIs for vehicle visualization products.',
    achievements: [
      'Built React UI features with 90–95% automated UI test coverage using Jest and Cypress',
      'Delivered full integration test coverage across frontend and backend APIs serving ~10,000 daily users, validated to sustain ~100,000 during nationwide sales events',
      'Resolved 300+ bugs across UI components and legacy systems within one year',
    ],
  },
  {
    company: 'Independent Consultant',
    period: 'Jan 2019 – Feb 2021',
    title: 'Full Stack Software Engineer',
    description: 'Designed and shipped full-stack applications for businesses and individuals.',
    achievements: [
      'Built customer-facing and internal React apps deployed on Heroku for ~30 clients',
      'Developed FastAPI and Spring Boot backends ranging from public APIs to data ingestion',
      'Built full-stack Next.js applications with server-side or client-side rendering',
    ],
  },
];

const projects = [
  {
    name: 'Linux Kernel Patch Submissions',
    stack: 'C · QEMU · syzbot · KASAN',
    description:
      'Submitted 10 patches to the upstream Linux kernel across USB (gadgetfs, serial), I2C core, WiFi (rtl8xxxu), ext4, JFS, and x86 tools, iterating through up to 5 revisions per patch in public maintainer review.',
  },
  {
    name: 'gem5 Simulator Performance Benchmarking',
    stack: 'C++ · CUDA · MPI · OpenMP · ROCm',
    description:
      'M.S. project benchmarking gem5 with the NASA Advanced Supercomputing Parallel Benchmarks, and running QMCPACK to evaluate simulated multicore and GPU execution under large-memory workloads.',
  },
];

const skills = [
  ['Languages', 'Java, Python, JavaScript/TypeScript, C/C++, SQL'],
  [
    'AI, LLMs & Agents',
    'LangChain, LangGraph, FastAPI, MCP, Hermes, PyTorch, llama.cpp, Haystack, Claude, Codex',
  ],
  ['Backend & Architecture', 'Spring Boot, Node.js, Express, Django, REST, microservices, Kafka'],
  [
    'Cloud & DevOps',
    'Docker, Kubernetes, Helm, Azure, Jenkins, GitHub Actions, XLR, JFrog, Maven, Gradle, Git',
  ],
  ['Data', 'Couchbase (NoSQL), PostgreSQL, MySQL'],
  ['Frontend', 'React, Jest, Cypress'],
  ['Systems & HPC', 'Linux, Linux kernel, QEMU, CUDA, MPI, OpenMP, ROCm'],
];

const demos = [
  ['Kernel contribution walkthrough', '/contributions/linux'],
  ['Local AI chat (in-browser LLM)', '/chat'],
  ['Multi-agent debate', '/debate'],
  ['Linux digital twin', '/linux'],
  ['Market microstructure lab', '/market'],
];

const AboutMe = () => (
  <Box sx={{ width: '100%', py: { xs: 2, md: 4 } }}>
    <Box component="header" sx={{ pb: { xs: 5, md: 7 }, borderBottom: '1px solid', borderColor: 'divider' }}>
      <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 700 }}>
        Senior Software Engineer · Distributed Systems & Applied AI
      </Typography>
      <Typography component="h1" variant="h1" sx={{ mt: 1, mb: 3, letterSpacing: 0 }}>
        About Me
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.4fr) minmax(0, 1fr)' },
          gap: { xs: 3, md: 6 },
        }}
      >
        <Box>
          <Typography variant="h5" sx={{ mb: 2, lineHeight: 1.45 }}>
            7+ years building scalable systems and LLM-powered agents.
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1rem', lineHeight: 1.8 }}>
            I'm a full stack software engineer with experience at American Express and General Motors,
            designing enterprise applications, distributed systems, cloud-native infrastructure, and AI
            agents. Outside of work I contribute patches to the Linux kernel and explore high performance
            computing, machine learning, and finance. I'm always eager to learn more about the many ways
            computer science can be applied.
          </Typography>
        </Box>
        <Box
          component="aside"
          aria-label="Contact"
          sx={{ pl: 3, borderLeft: '2px solid', borderColor: 'primary.main', alignSelf: 'center' }}
        >
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Full Stack Software Engineer at American Express · M.S. CS, UC Davis
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
            <Button variant="contained" component={RouterLink} to="/contact">
              Contact me
            </Button>
            <Button variant="outlined" href={LINKEDIN_URL} target="_blank" rel="noreferrer">
              LinkedIn
            </Button>
            <Button variant="outlined" href={GITHUB_URL} target="_blank" rel="noreferrer">
              GitHub
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>

    <Box component="section" aria-labelledby="experience-heading" sx={{ py: { xs: 5, md: 7 } }}>
      <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 700 }}>
        Career
      </Typography>
      <Typography component="h2" variant="h3" id="experience-heading" sx={{ mt: 0.5 }}>
        Experience
      </Typography>
      {experience.map((job) => (
        <ExperienceEntry key={job.company} {...job} />
      ))}
    </Box>

    <Box
      component="section"
      aria-labelledby="projects-heading"
      sx={{ py: { xs: 5, md: 7 }, borderTop: '1px solid', borderColor: 'divider' }}
    >
      <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 700 }}>
        Open source & research
      </Typography>
      <Typography component="h2" variant="h3" id="projects-heading" sx={{ mt: 0.5, mb: 4 }}>
        Projects
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
          gap: { xs: 4, md: 5 },
        }}
      >
        {projects.map(({ name, stack, description }) => (
          <Box component="article" key={name}>
            <Typography component="h3" variant="h5" sx={{ mb: 0.5 }}>
              {name}
            </Typography>
            <Typography variant="body2" sx={{ color: 'primary.main', fontWeight: 600, mb: 1.5 }}>
              {stack}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
              {description}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>

    <Box
      component="section"
      aria-labelledby="skills-heading"
      sx={{ py: { xs: 5, md: 7 }, borderTop: '1px solid', borderColor: 'divider' }}
    >
      <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 700 }}>
        Toolbox
      </Typography>
      <Typography component="h2" variant="h3" id="skills-heading" sx={{ mt: 0.5, mb: 4 }}>
        Skills
      </Typography>
      <Box
        component="dl"
        sx={{
          m: 0,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'minmax(0, 14rem) minmax(0, 1fr)' },
          columnGap: 4,
          rowGap: { xs: 0.5, sm: 2 },
        }}
      >
        {skills.map(([category, list]) => (
          <React.Fragment key={category}>
            <Typography component="dt" variant="subtitle1" sx={{ fontWeight: 600, mt: { xs: 1.5, sm: 0 } }}>
              {category}
            </Typography>
            <Typography component="dd" variant="body1" color="text.secondary" sx={{ m: 0, lineHeight: 1.7 }}>
              {list}
            </Typography>
          </React.Fragment>
        ))}
      </Box>
    </Box>

    <Box
      component="section"
      aria-labelledby="demos-heading"
      sx={{ py: { xs: 5, md: 7 }, borderTop: '1px solid', borderColor: 'divider' }}
    >
      <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 700 }}>
        Proof of work
      </Typography>
      <Typography component="h2" variant="h3" id="demos-heading" sx={{ mt: 0.5, mb: 3 }}>
        See the work
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
        {demos.map(([label, path]) => (
          <Button key={path} component={RouterLink} to={path} variant="outlined">
            {label}
          </Button>
        ))}
      </Box>
    </Box>

    <Box
      component="section"
      aria-labelledby="education-heading"
      sx={{ pt: { xs: 5, md: 7 }, borderTop: '1px solid', borderColor: 'divider' }}
    >
      <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 700 }}>
        Background
      </Typography>
      <Typography component="h2" variant="h3" id="education-heading" sx={{ mt: 0.5, mb: 4 }}>
        Education
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
          gap: { xs: 4, md: 5 },
        }}
      >
        {education.map(({ school, degree, graduated, gpa }) => (
          <Box component="article" key={school}>
            <Typography component="h3" variant="h5" sx={{ mb: 0.5 }}>
              {school}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.6 }}>
              {degree}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {graduated}
            </Typography>
            <Typography variant="body2" sx={{ mt: 1, fontWeight: 600 }}>
              GPA: {gpa}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  </Box>
);

export default AboutMe;
