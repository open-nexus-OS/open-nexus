import React, {type ReactNode} from 'react';
import BlogAuthorsListPage from '@theme-original/Blog/Pages/BlogAuthorsListPage';
import {PageMetadata} from '@docusaurus/theme-common';

import type {Props} from '@theme/Blog/Pages/BlogAuthorsListPage';

// Same reason as BlogTagsListPage: title only, so the description would fall
// back to the site-wide one and duplicate it.
export default function BlogAuthorsListPageWrapper(props: Props): ReactNode {
  return (
    <>
      <BlogAuthorsListPage {...props} />
      <PageMetadata description="The people writing the Open Nexus blog: development updates on the NEURON RISC-V microkernel, the Rust userspace services and the desktop stack." />
    </>
  );
}
