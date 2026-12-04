import React from 'react';
import { Button, Tooltip } from '@mui/material';
import CodeIcon from '@mui/icons-material/Code';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';

const REPOSITORY_URL = 'https://github.com/rafad900/rafael.a.diazcruz-personal/blob/main/';

export default function SourceCodeButton({ sourcePath, label = 'View source code' }) {
  return (
    <Tooltip title="Open the source file on GitHub">
      <Button
        component="a"
        href={`${REPOSITORY_URL}${sourcePath}`}
        target="_blank"
        rel="noopener noreferrer"
        variant="outlined"
        size="small"
        startIcon={<CodeIcon />}
        endIcon={<OpenInNewIcon fontSize="small" />}
      >
        {label}
      </Button>
    </Tooltip>
  );
}
