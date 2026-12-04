import React from 'react';

import Box from '@mui/material/Box';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import AvatarGroup from '@mui/material/AvatarGroup';
import { Container } from '@mui/material';
import { useLocation } from 'react-router-dom'; // To demonstrate reading state
import PostContentRenderer from './PostContentRenderer';
import SourceCodeButton from './SourceCodeButton';

const mathArticleSources = {
  'ai-applications-math': 'src/blog/blogcontent/AI.js',
  'how-i-built-this-website': 'src/blog/blogcontent/FirstBlog.js',
  'exploring-qmcpack-powerful-simulation': 'src/blog/blogcontent/QMCPackBlog.js',
  'algo-trading-compute-challenge': 'src/blog/blogcontent/AlgoTrading.js',
};

export default function BlogPost() {

  const location = useLocation();
  const stateFromNavigation = location.state;
  const containsMath = stateFromNavigation.content_blocks.some((block) => block.type === 'latex');
  const sourcePath = containsMath ? mathArticleSources[stateFromNavigation.id] : null;

  return (
    <Container maxWidth="lg" sx={{ my: 8 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
          <Typography variant="h1" gutterBottom sx={{ flex: '1 1 560px', minWidth: 0 }}>
            {stateFromNavigation.title}
          </Typography>
          {sourcePath && <SourceCodeButton sourcePath={sourcePath} />}
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'row', gap: 2, alignItems: 'center' }}>
          <AvatarGroup max={3}>
            {stateFromNavigation.authors.map((author, index) => (
              <Avatar key={index} alt={author.name} src={author.avatar} sx={{ width: 24, height: 24 }} />
            ))}
          </AvatarGroup>
          <Typography variant="caption">{stateFromNavigation.authors.map(author => author.name).join(', ')}</Typography>
        </Box>
        <CardMedia component="img" image={stateFromNavigation.img} alt={stateFromNavigation.title} />
        <CardContent>
            <PostContentRenderer blocks={stateFromNavigation.content_blocks} />
        </CardContent>
      </Box>
    </Container>
  )
}