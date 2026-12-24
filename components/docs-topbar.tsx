'use client';
/**
 * The SDWAN Lite handbook's top bar, as every handbook has it: the way home and Fumadocs' breadcrumb on the
 * left, who is reading on the right (components/controller-user-menu.tsx). Put in through DocsPage `slots`.
 */
import { PageBreadcrumb } from 'fumadocs-ui/layouts/docs/page';
import type { ComponentProps } from 'react';
import Link from 'next/link';
import { House } from 'lucide-react';
import { NcUserMenu } from '@/components/controller-user-menu';

export function DocsTopbar(props: ComponentProps<typeof PageBreadcrumb>) {
  return (
    <div className="nc-topbar">
      <div className="kb-crumbs">
        <Link href="/docs" prefetch={false} className="kb-crumbs__home" aria-label="Handbook home" title="Handbook home"><House size={14} /></Link>
        <span className="kb-crumbs__sep" aria-hidden="true">›</span>
        <PageBreadcrumb {...props} />
      </div>
      <NcUserMenu />
    </div>
  );
}
