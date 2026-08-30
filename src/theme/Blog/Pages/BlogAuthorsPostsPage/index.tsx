import React, {type ReactNode} from 'react';
import BlogAuthorsPostsPage from '@theme-original/Blog/Pages/BlogAuthorsPostsPage';
import {PageMetadata} from '@docusaurus/theme-common';

import type {Props} from '@theme/Blog/Pages/BlogAuthorsPostsPage';

// Same reason as BlogTagsListPage, but the description can name the author.
export default function BlogAuthorsPostsPageWrapper(props: Props): ReactNode {
  return (
    <>
      <BlogAuthorsPostsPage {...props} />
      <PageMetadata
        description={`Posts by ${props.author.name} on Open Nexus — the NEURON RISC-V microkernel, the Rust userspace services and the GPU-composited desktop.`}
      />
    </>
  );
}
