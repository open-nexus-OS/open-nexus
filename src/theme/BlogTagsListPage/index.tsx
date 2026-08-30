import React, {type ReactNode} from 'react';
import BlogTagsListPage from '@theme-original/BlogTagsListPage';
import {PageMetadata} from '@docusaurus/theme-common';

import type {Props} from '@theme/BlogTagsListPage';

// The theme sets only a title here, so the page falls back to the site-wide
// description and ends up a duplicate of every other fallback page.
export default function BlogTagsListPageWrapper(props: Props): ReactNode {
  return (
    <>
      <BlogTagsListPage {...props} />
      <PageMetadata description="Browse the Open Nexus blog by topic — microkernel design, RISC-V, Rust, capability security, IPC, storage, performance and project updates." />
    </>
  );
}
