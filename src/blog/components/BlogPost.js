import React from 'react';
import { Avatar, AvatarGroup, Box, Button, Chip, IconButton, LinearProgress, Stack, Tooltip, Typography } from '@mui/material';
import CenterFocusStrongIcon from '@mui/icons-material/CenterFocusStrong';
import CloseFullscreenIcon from '@mui/icons-material/CloseFullscreen';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { useLocation } from 'react-router-dom';
import PostContentRenderer from './PostContentRenderer';
import SourceCodeButton from './SourceCodeButton';

const mathArticleSources = {
  'ai-applications-math': 'src/blog/blogcontent/AI.js',
  'how-i-built-this-website': 'src/blog/blogcontent/FirstBlog.js',
  'exploring-qmcpack-powerful-simulation': 'src/blog/blogcontent/QMCPackBlog.js',
  'algo-trading-compute-challenge': 'src/blog/blogcontent/AlgoTrading.js',
};

function collectWords(blocks) {
  return blocks.reduce((total, block) => {
    const data = block.data || {};
    const text = [
      data.text,
      data.title,
      data.caption,
      ...(data.items || []).map((item) => item.text),
      ...(data.columns || []),
      ...(data.rows || []).flat(),
    ].filter(Boolean).join(' ');
    return total + (text.match(/\b[\w'-]+\b/g)?.length || 0);
  }, 0);
}

export default function BlogPost() {
  const location = useLocation();
  const article = location.state;
  const articleRef = React.useRef(null);
  const [readingProgress, setReadingProgress] = React.useState(0);
  const [activeSection, setActiveSection] = React.useState(null);
  const [focusMode, setFocusMode] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const containsMath = article.content_blocks.some((block) => block.type === 'latex');
  const sourcePath = containsMath ? mathArticleSources[article.id] : null;
  const sections = React.useMemo(
    () => article.content_blocks.filter((block) => block.type === 'heading' && block.data.level <= 4),
    [article.content_blocks]
  );
  const readingMinutes = Math.max(1, Math.ceil(collectWords(article.content_blocks) / 220));
  const published = new Date(article.published_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  React.useEffect(() => {
    const updateProgress = () => {
      const container = articleRef.current;
      if (!container) return;
      const start = container.getBoundingClientRect().top + window.scrollY;
      const available = Math.max(container.offsetHeight - window.innerHeight, 1);
      setReadingProgress(Math.min(100, Math.max(0, ((window.scrollY - start) / available) * 100)));
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [focusMode]);

  React.useEffect(() => {
    const elements = sections.map((section) => document.getElementById(`article-${section.id}`)).filter(Boolean);
    if (!elements.length || !('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]) setActiveSection(visible[0].target.id);
    }, { rootMargin: '-18% 0px -65% 0px' });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [sections]);

  const copyLink = async () => {
    await navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <Box ref={articleRef} sx={{ width: '100%' }}>
      <LinearProgress variant="determinate" value={readingProgress} aria-label="Article reading progress" sx={{ position: 'fixed', zIndex: 1300, top: 0, left: 0, right: 0, height: 3, bgcolor: 'transparent', '& .MuiLinearProgress-bar': { bgcolor: 'primary.main' } }} />

      {focusMode ? (
        <Box sx={{ maxWidth: 780, mx: 'auto', mb: 5 }}>
          <Typography component="h1" variant="h3" sx={{ fontWeight: 750 }}>{article.title}</Typography>
        </Box>
      ) : (
        <Box component="header" sx={{ position: 'relative', minHeight: { xs: 390, md: 480 }, mb: 5, overflow: 'hidden', bgcolor: 'background.paper' }}> 
          <Box component="img" src={article.img} alt="" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.66 }} />
          <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(13,18,16,.08) 0%, rgba(13,18,16,.18) 35%, rgba(13,18,16,.96) 100%)' }} />
          <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', p: { xs: 3, sm: 5, md: 7 }, maxWidth: 1050 }}>
            <Chip label={article.tag} size="small" sx={{ alignSelf: 'flex-start', mb: 2, color: 'primary.contrastText', bgcolor: 'primary.main', fontWeight: 750 }} />
            <Typography component="h1" variant="h2" sx={{ maxWidth: 900, fontWeight: 750, lineHeight: 1.02, textShadow: '0 2px 20px rgba(0,0,0,.45)' }}>{article.title}</Typography>
            <Typography sx={{ maxWidth: 820, mt: 2, color: 'grey.300', fontSize: { xs: 16, md: 18 }, lineHeight: 1.65 }}>{article.description}</Typography>
          </Box>
        </Box>
      )}

      <Box sx={{ maxWidth: 1120, mx: 'auto' }}>
        <Stack direction="row" flexWrap="wrap" alignItems="center" justifyContent="space-between" gap={2} sx={{ mb: 4 }}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <AvatarGroup max={3}>{article.authors.map((author) => <Avatar key={author.name} alt={author.name} src={author.avatar} sx={{ width: 38, height: 38, border: '2px solid', borderColor: 'background.default' }} />)}</AvatarGroup>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>{article.authors.map((author) => author.name).join(', ')}</Typography>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Typography variant="caption" color="text.secondary">{published}</Typography>
                <Stack direction="row" alignItems="center" spacing={0.5}><AccessTimeIcon sx={{ fontSize: 15, color: 'text.secondary' }} /><Typography variant="caption" color="text.secondary">{readingMinutes} min read</Typography></Stack>
              </Stack>
            </Box>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            {sourcePath && <SourceCodeButton sourcePath={sourcePath} />}
            <Tooltip title={copied ? 'Copied' : 'Copy article link'}><IconButton aria-label={copied ? 'Copied article link' : 'Copy article link'} onClick={copyLink}><ContentCopyIcon fontSize="small" /></IconButton></Tooltip>
            <Tooltip title={focusMode ? 'Leave focus mode' : 'Focus reading'}><IconButton aria-label={focusMode ? 'Leave focus mode' : 'Focus reading'} onClick={() => setFocusMode((value) => !value)}>{focusMode ? <CloseFullscreenIcon fontSize="small" /> : <CenterFocusStrongIcon fontSize="small" />}</IconButton></Tooltip>
          </Stack>
        </Stack>

        <Box sx={{ display: 'grid', gridTemplateColumns: focusMode || !sections.length ? 'minmax(0, 1fr)' : { xs: '1fr', lg: 'minmax(180px, 230px) minmax(0, 780px)' }, gap: { xs: 4, lg: 6 }, alignItems: 'start' }}>
          {!focusMode && sections.length > 0 && (
            <Box component="aside" aria-label="Article contents" sx={{ position: 'sticky', top: 112, borderLeft: '1px solid', borderColor: 'divider', pl: 2 }}>
              <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>On this page</Typography>
              <Stack component="nav" spacing={0.5} sx={{ mt: 1 }}>
                {sections.map((section) => {
                  const target = `article-${section.id}`;
                  const active = activeSection === target;
                  return <Button key={section.id} size="small" onClick={() => document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' })} sx={{ justifyContent: 'flex-start', textAlign: 'left', lineHeight: 1.35, px: 1, py: 0.8, color: active ? 'primary.main' : 'text.secondary', bgcolor: active ? 'action.selected' : 'transparent', '&:hover': { bgcolor: 'action.hover' } }}>{section.data.text}</Button>;
                })}
              </Stack>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>{Math.round(readingProgress)}% read</Typography>
            </Box>
          )}
          <Box component="article" sx={{ minWidth: 0, maxWidth: focusMode ? 780 : 'none', mx: focusMode ? 'auto' : 0, '& > div > *': { scrollMarginTop: 120 }, '& img': { width: '100%', height: 'auto', objectFit: 'cover' } }}>
            <PostContentRenderer blocks={article.content_blocks} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}