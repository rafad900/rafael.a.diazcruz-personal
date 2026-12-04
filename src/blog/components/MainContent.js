import * as React from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import SearchIcon from '@mui/icons-material/Search';
import ContentCard from './ContentCard';
import blog_posts from '../blogcontent/BlogCollector';
import { searchArticles } from './semanticSearch';

export default function MainContent() {
  const [focusedCardIndex, setFocusedCardIndex] = React.useState(null);
  const [query, setQuery] = React.useState('');
  const [results, setResults] = React.useState(null);
  const [searchedQuery, setSearchedQuery] = React.useState('');
  const [searching, setSearching] = React.useState(false);
  const [searchError, setSearchError] = React.useState(false);

  const handleSearch = async (event) => {
    event.preventDefault();
    const trimmedQuery = query.trim();
    if (!trimmedQuery || searching) return;
    setSearching(true);
    setSearchError(false);
    try {
      const ranked = await searchArticles(blog_posts, trimmedQuery);
      setResults(ranked);
      setSearchedQuery(trimmedQuery);
    } catch (error) {
      setSearchError(true);
    } finally {
      setSearching(false);
    }
  };

  const handleFocus = (index) => {
    setFocusedCardIndex(index);
  };

  const handleBlur = () => {
    setFocusedCardIndex(null);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', textAlign: 'center' }}>
      
      <Typography variant="h1" gutterBottom>Articles</Typography>
      <Box component="form" onSubmit={handleSearch} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, width: '100%', maxWidth: 720, mx: 'auto', mt: 3, mb: 3 }}>
        <TextField
          label="Search articles by meaning"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          disabled={searching}
          size="small"
          sx={{ flex: '1 1 240px' }}
        />
        <Button type="submit" variant="contained" startIcon={searching ? <CircularProgress size={16} color="inherit" /> : <SearchIcon />} disabled={searching || !query.trim()}>
          Search
        </Button>
        {results && (
          <Button type="button" onClick={() => { setResults(null); setQuery(''); setSearchError(false); }} disabled={searching}>
            Clear
          </Button>
        )}
      </Box>
      <Box aria-live="polite" sx={{ mb: 2 }}>
        {!searching && !results && !searchError && <Typography variant="body2" color="text.secondary">Search runs in your browser. The first search downloads a model of about 23 MB.</Typography>}
        {searching && <Typography color="text.secondary">Preparing search. The first search downloads a small model.</Typography>}
        {!searching && results && <Typography color="text.secondary">Closest matches for “{searchedQuery}”</Typography>}
        {searchError && <Alert severity="error">Search could not load. Check your connection and try again.</Alert>}
      </Box>
      <Grid container spacing={2} columns={12}>
        {(results || blog_posts).map((card, index) => (
          <ContentCard cardData={card} key={card.title} 
            focusedCardIndex={focusedCardIndex}
            handleFocus={() => handleFocus(index)}
            handleBlur={handleBlur}
          />
        ))}
      </Grid>
    </Box>
  );
}
