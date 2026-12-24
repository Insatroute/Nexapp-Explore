'use client';
/**
 * Fumadocs' own page breadcrumb and previous/next footer, put back through DocsPage `slots` with a `tq-noprint` wrapper, so a printed
 * page or PDF of the TrustIQ manual carries only the document (the print header and footer say where the page sits).
 */
import { PageBreadcrumb, PageFooter } from 'fumadocs-ui/layouts/docs/page';
import type { ComponentProps } from 'react';
import Link from 'next/link';
import { NcUserMenu } from '@/components/controller-user-menu';
import { House } from 'lucide-react';

export function TqBreadcrumb(props: ComponentProps<typeof PageBreadcrumb>) {
  return (
    /* the way back to the manual's front page comes first (owner, 2 Dec, after a Cato knowledge-base article) */
    <div className="tq-noprint nc-topbar">
      <div className="tq-crumbs">
        <Link href="/trustiq" prefetch={false} className="tq-crumbs__home" aria-label="Manual home" title="Manual home"><House size={14} /></Link>
        <span className="tq-crumbs__sep" aria-hidden="true">›</span>
        <PageBreadcrumb {...props} />
      </div>
      {/* who is reading, the same in every handbook */}
      <NcUserMenu />
    </div>
  );
}

export function TqPageFooter(props: ComponentProps<typeof PageFooter>) {
  return (
    <div className="tq-noprint">
      <PageFooter {...props} />
    </div>
  );
}
