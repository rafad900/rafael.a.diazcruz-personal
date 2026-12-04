import React from 'react';
import { Accordion, AccordionDetails, AccordionSummary, Alert, AlertTitle, Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

export function QuoteBlock({ data }) {
  return (
    <Box component="figure" sx={{ my: 4, mx: 0, pl: 3, borderLeft: '3px solid', borderColor: 'primary.main' }}>
      <Typography component="blockquote" variant="h6" sx={{ m: 0, fontStyle: 'italic', fontWeight: 400, lineHeight: 1.6 }}>
        {data.text}
      </Typography>
      {data.attribution && <Typography component="figcaption" variant="body2" color="text.secondary" sx={{ mt: 1 }}>{data.attribution}</Typography>}
    </Box>
  );
}

export function CalloutBlock({ data }) {
  const severity = ['info', 'success', 'warning', 'error'].includes(data.severity) ? data.severity : 'info';
  return (
    <Alert severity={severity} role="note" sx={{ my: 3 }}>
      {data.title && <AlertTitle>{data.title}</AlertTitle>}
      {data.text}
    </Alert>
  );
}

export function TableBlock({ data }) {
  return (
    <TableContainer sx={{ my: 3, overflowX: 'auto' }}>
      <Table size="small">
        {data.caption && <caption>{data.caption}</caption>}
        <TableHead>
          <TableRow>{data.columns.map((column, index) => <TableCell component="th" scope="col" key={index}>{column}</TableCell>)}</TableRow>
        </TableHead>
        <TableBody>
          {data.rows.map((row, rowIndex) => (
            <TableRow key={rowIndex}>{data.columns.map((column, columnIndex) => <TableCell key={columnIndex}>{row[columnIndex] ?? ''}</TableCell>)}</TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export function CollapsibleBlock({ data }) {
  const identifier = React.useId();
  return (
    <Accordion sx={{ my: 2 }}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />} id={`${identifier}-header`} aria-controls={`${identifier}-content`}>
        <Typography sx={{ fontWeight: 600 }}>{data.title}</Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>{data.text}</Typography>
      </AccordionDetails>
    </Accordion>
  );
}