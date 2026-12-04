import { Box, Typography } from '@mui/material';
import React from 'react';
import ExperienceEntry from './experience';

const education = [
  {
    school: 'UC Davis',
    degree: 'Masters of Science in Computer Science',
    gpa: '3.5',
    image: 'https://theaggie.org/wp-content/uploads/2021/10/rankings_ca_-1920x1280.jpg',
  },
  {
    school: 'Sonoma State University',
    degree: 'Bachelors of Science in Computer Science',
    gpa: '3.2',
    image: 'https://dehayf5mhw1h7.cloudfront.net/wp-content/uploads/sites/1436/2025/03/28162040/ssu-library_rp.webp',
  },
];

const AboutMe = () => (
  <Box sx={{ width: '100%', py: { xs: 2, md: 4 } }}>
    <Box component="header" sx={{ pb: { xs: 5, md: 7 }, borderBottom: '1px solid', borderColor: 'divider' }}>
      <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 700 }}>
        Software engineer
      </Typography>
      <Typography component="h1" variant="h1" sx={{ mt: 1, mb: 3, letterSpacing: 0 }}>
        About Me
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.4fr) minmax(0, 1fr)' }, gap: { xs: 3, md: 6 } }}>
        <Box>
          <Typography variant="h5" sx={{ mb: 2, lineHeight: 1.45 }}>
            Exploring the many applications of computer science.
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1rem', lineHeight: 1.8 }}>
            I'm a software engineer working across web and mobile development, machine learning,
            high performance computing, cybersecurity, operating systems, and finance. As I've
            gained experience, my interests have expanded beyond computer science itself to the
            many ways it can be applied. It's been an exciting journey, and I'm always eager to
            learn more.
          </Typography>
        </Box>
        <Box component="blockquote" sx={{ m: 0, pl: 3, borderLeft: '2px solid', borderColor: 'primary.main', alignSelf: 'center' }}>
          <Typography variant="h6" sx={{ fontWeight: 400, fontStyle: 'italic', lineHeight: 1.6 }}>
            “It ain’t what you don’t know that gets you into trouble. It’s what you know for sure that just ain’t so.“
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>– Mark Twain</Typography>
        </Box>
      </Box>
    </Box>

    <Box component="section" aria-labelledby="experience-heading" sx={{ py: { xs: 5, md: 7 } }}>
      <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 700 }}>Career</Typography>
      <Typography component="h2" variant="h3" id="experience-heading" sx={{ mt: 0.5 }}>Experience</Typography>
      <ExperienceEntry
        company="American Express"
        years="3"
        title="Software Engineer"
        description="Working on AMEX's Cloud Communications Platform"
        achievements={[
          'Implemented new databases for customer facing applications',
          'Converted SOAP to REST API with Spring Boot and Spring Security',
          'Selected for two presentations about High Performance Computing and vulnerability analysis automation',
        ]}
      />
      <ExperienceEntry
        company="General Motors"
        years="1"
        title="Software Engineer"
        description="Member of GM's Visualization Products Team"
        achievements={[
          'Worked on implementing visualizers using React',
          'Implemented automated testing framework with Jest and Cypress',
        ]}
      />
    </Box>

    <Box component="section" aria-labelledby="education-heading" sx={{ pt: { xs: 5, md: 7 }, borderTop: '1px solid', borderColor: 'divider' }}>
      <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 700 }}>Background</Typography>
      <Typography component="h2" variant="h3" id="education-heading" sx={{ mt: 0.5, mb: 4 }}>Education</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: { xs: 4, md: 5 } }}>
        {education.map(({ school, degree, gpa, image }) => (
          <Box component="article" key={school}>
            <Box component="img" src={image} alt={`${school} campus`} loading="lazy" sx={{ display: 'block', width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', borderRadius: 1, mb: 2 }} />
            <Typography component="h3" variant="h5" sx={{ mb: 0.5 }}>{school}</Typography>
            <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.6 }}>{degree}</Typography>
            <Typography variant="body2" sx={{ mt: 1, fontWeight: 600 }}>GPA: {gpa}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  </Box>
);

export default AboutMe;