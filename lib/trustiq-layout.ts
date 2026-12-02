import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';

/** The Nexapp TrustIQ handbook's layout options, kept apart from the other handbooks (app/trustiq/layout.tsx adds the rest). */
export function trustiqOptions(): BaseLayoutProps {
  return {
    nav: {
      title: 'Nexapp TrustIQ',
    },
  };
}
