import React from 'react';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';
import CardContent from '@mui/material/CardContent';
import PropTypes from 'prop-types';
import Avatar from '@mui/material/Avatar';
import AvatarGroup from '@mui/material/AvatarGroup';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import { useNavigate } from 'react-router-dom'; // Import useNavigate

function Author({ authors, publishedDate }) {
  const date = new Date(publishedDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'row',
        gap: 2,
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px',
      }}
    >
      <Box
        sx={{ display: 'flex', flexDirection: 'row', gap: 1, alignItems: 'center' }}
      >
        <AvatarGroup max={3}>
          {authors.map((author, index) => (
            <Avatar
              key={index}
              alt={author.name}
              src={author.avatar}
              sx={{ width: 24, height: 24 }}
            />
          ))}
        </AvatarGroup>
        <Typography variant="caption">
          {authors.map((author) => author.name).join(', ')}
        </Typography>
      </Box>
      <Typography variant="caption" color="text.secondary">{date}</Typography>
    </Box>
  );
}

Author.propTypes = {
  authors: PropTypes.arrayOf(
    PropTypes.shape({
      avatar: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
    }),
  ).isRequired,
  publishedDate: PropTypes.string.isRequired,
};


const StyledCard = styled(Card)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  padding: 0,
  height: '100%',
  backgroundColor: 'transparent',
  '&:hover': {
    backgroundColor: 'rgba(104, 214, 189, 0.05)',
    borderColor: theme.palette.primary.main,
    cursor: 'pointer',
    transform: 'translateY(-2px)',
  },
  transition: 'transform 180ms ease, border-color 180ms ease, background-color 180ms ease',
  '&:focus-visible': {
    outline: '3px solid',
    outlineColor: 'hsla(210, 98%, 48%, 0.5)',
    outlineOffset: '2px',
  },
}));

const StyledCardContent = styled(CardContent)({
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  padding: 16,
  flexGrow: 1,
  '&:last-child': {
    paddingBottom: 16,
  },
});

const StyledTypography = styled(Typography)({
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: 2,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});

export default function ContentCard({ cardData, focusedCardIndex, handleFocus, handleBlur }) {
  const navigate = useNavigate(); // Use useNavigate hook

  return (
    <Grid size={{ xs: 12, md: 6 }}>
      <StyledCard
        variant="outlined"
        onFocus={() => handleFocus(0)}
        onBlur={handleBlur}
        tabIndex={0}
        className={focusedCardIndex === 0 ? 'Mui-focused' : ''}
        onClick={() => {
          navigate('/blog', { state: cardData }); // Navigate to the blog post
        }}
      >
        <CardMedia
          component="img"
          alt={cardData.title}
          image={cardData.img}
          sx={{
            aspectRatio: '16 / 9',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        />
        <StyledCardContent>
          <Typography gutterBottom variant="caption" component="div">
            {cardData.tag}
          </Typography>
          <Typography gutterBottom variant="h6" component="div">
            {cardData.title}
          </Typography>
          <StyledTypography variant="body2" color="text.secondary" gutterBottom>
            {cardData.description}
          </StyledTypography>
          </StyledCardContent>
        <Author authors={cardData.authors} publishedDate={cardData.published_date} />
        </StyledCard>
    </Grid>
  )
};