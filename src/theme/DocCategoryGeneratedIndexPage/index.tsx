import React, {type ReactNode} from 'react';
import GeneratedIndexPage from '@theme-original/DocCategoryGeneratedIndexPage';
import {PageMetadata} from '@docusaurus/theme-common';

import type {Props} from '@theme/DocCategoryGeneratedIndexPage';

// The `description` in _category_.json does double duty: it is the intro text
// rendered on the category page *and* the meta description. Good intro copy runs
// several paragraphs, which search engines truncate (Bing flags anything past
// ~160 characters). These overrides keep the page copy intact and give each
// category page a meta description that fits in a search result.
const META_DESCRIPTIONS: Record<string, string> = {
  '/docs/category/the-story':
    'The story behind Open Nexus: why an open source RISC-V operating system written in Rust exists, what it aims at, and what already runs today in QEMU.',
  '/docs/category/architecture':
    'How the Open Nexus RISC-V operating system is built: a small Rust microkernel, thin userspace services, and security expressed in the architecture itself.',
  '/docs/category/get-involved':
    'How work on Open Nexus happens and how to take part — a RISC-V operating system built in public, where a sharp question counts for more than volume.',
  '/docs/category/for-industry':
    'Open Nexus for organizations building RISC-V devices: a small trusted base, auditability and hardware control, backed by published work and running code.',
  '/docs/category/development':
    'Build the Open Nexus RISC-V operating system from source: clone the repository, install the Rust toolchain, and watch the NEURON microkernel boot in QEMU.',
  '/docs/category/working-together':
    'How Open Nexus makes decisions, reviews changes and stays open — the governance that keeps a public RISC-V operating system project coherent as it grows.',
};

export default function DocCategoryGeneratedIndexPageWrapper(
  props: Props,
): ReactNode {
  const description = META_DESCRIPTIONS[props.categoryGeneratedIndex.permalink];
  return (
    <>
      <GeneratedIndexPage {...props} />
      {/* Rendered after the original, so react-helmet keeps this one. */}
      {description && <PageMetadata description={description} />}
    </>
  );
}
