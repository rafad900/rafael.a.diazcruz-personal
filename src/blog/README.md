# Blog template

## Usage

<!-- #target-branch-reference -->

1. Copy these folders (`blog` and `shared-theme`) into your project, or one of the [example projects](https://github.com/mui/material-ui/tree/master/examples).
2. Make sure your project has the required dependencies: @mui/material, @mui/icons-material, @emotion/styled, @emotion/react, markdown-to-jsx.
3. Import and use the `Blog` component.

## Demo

<!-- #host-reference -->

View the demo at https://mui.com/material-ui/getting-started/templates/blog/.

## Content blocks

Posts use the `content_blocks` array shown in `blogcontent/Template.json`. In
addition to `heading`, `paragraph`, `image`, `code`, `list`, and `latex`, these
blocks are available:

- `quote`: `text` and optional `attribution`.
- `callout`: `text`, optional `title`, and optional `severity` (`info`,
	`success`, `warning`, or `error`; defaults to `info`).
- `table`: `columns` as an array of headings, `rows` as arrays of cells, and an
	optional `caption`. The table scrolls horizontally on narrow screens.
- `collapsible`: `title` and plain-text `text` for an expandable section.

Each block should have a unique `id`. Quote, callout, table, collapsible, and list
text are included in semantic article search.
