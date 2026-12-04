import React from 'react';
import { Typography, Box, Paper, List, ListItem } from '@mui/material';
import WorkIcon from '@mui/icons-material/Work';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import {
  paperStyles,
  timelineIconStyles,
  achievementIconStyles,
} from './ExperienceStyles';

const ExperienceEntry = ({ company, years, title, description, achievements }) => (
  <Paper
    elevation={3}
    sx={{
      ...paperStyles,
      border: '1px solid',
      borderLeft: '4px solid',
      borderColor: 'primary.main',
      boxShadow: 'none',
    }}
  >
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 1.4fr)' }, gap: { xs: 3, md: 5 } }}>
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <Box sx={timelineIconStyles} aria-hidden>
            <WorkIcon fontSize="small" />
          </Box>
          <Box>
            <Typography component="h3" variant="h5">{company}</Typography>
            <Typography variant="body2" color="text.secondary">{years} {years === '1' ? 'year' : 'years'}</Typography>
          </Box>
        </Box>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>{title}</Typography>
        <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>{description}</Typography>
      </Box>
      <Box sx={{ borderTop: { xs: '1px solid', md: 0 }, borderLeft: { md: '1px solid' }, borderColor: 'divider', pt: { xs: 3, md: 0 }, pl: { md: 4 } }}>
        <Typography variant="overline" sx={{ color: 'text.secondary', fontWeight: 700 }}>Key achievements</Typography>
        <List disablePadding sx={{ mt: 1 }}>
          {achievements.map((item) => (
            <ListItem key={item} disableGutters sx={{ alignItems: 'flex-start', gap: 1.5, py: 0.75 }}>
              <CheckCircleIcon aria-hidden="true" sx={{ ...achievementIconStyles, flexShrink: 0, mt: 0.4 }} />
              <Typography variant="body1" sx={{ lineHeight: 1.65 }}>{item}</Typography>
            </ListItem>
          ))}
        </List>
      </Box>
    </Box>
  </Paper>
);

export default ExperienceEntry;