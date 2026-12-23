'use client';
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogFooter,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  TagsList,
  TagsListItem,
  type SharedProps,
} from 'fumadocs-ui/components/dialog/search';
import { useDocsSearch } from 'fumadocs-core/search/client';
import { staticClient } from 'fumadocs-core/search/client/orama-static';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { searchTagsFor, TRUSTIQ_TAG, tagForPath } from '@/lib/search-tags';
import { trustiqClient } from '@/components/trustiq-search';

// The static counterpart to app/api/search/route.ts: this client fetches the
// prebuilt index and searches in the browser, rather than calling an endpoint.
//
// A tag decides what is searched: always the product the reader is in, which
// the URL decides. Each platform's KB holds one product with its own index, and
// the footer offers only that product's sections (the Controller's handbook and
// API reference), never another product.
export default function StaticSearchDialog(props: SharedProps) {
  const pathname = usePathname();
  // On the KB home there is no handbook in view: search the whole bundle, which holds
  // only the signed-in platform's documentation.
  const onHome = pathname === '/';
  const [tag, setTag] = useState<string | undefined>(() => (onHome ? undefined : tagForPath(pathname)));
  const tags = onHome ? [] : searchTagsFor(pathname);

  // Follow the reader across handbooks. Only while the dialog is closed, so
  // navigating to a result never yanks the filter out from under the results
  // still on screen.
  useEffect(() => {
    if (!props.open) setTag(onHome ? undefined : tagForPath(pathname));
  }, [pathname, props.open, onHome]);

  // Nexapp TrustIQ has an index file of its own (app/trustiq/search.json/route.ts) and its own ranking.
  const client = useMemo(() => (tag === TRUSTIQ_TAG ? trustiqClient() : staticClient({ tag })), [tag]);
  useEffect(() => {
    if (props.open && tag === TRUSTIQ_TAG) trustiqClient().warm();
  }, [props.open, tag]);

  const { search, setSearch, query } = useDocsSearch({ client });

  return (
    <SearchDialog
      search={search}
      onSearchChange={setSearch}
      isLoading={query.isLoading}
      {...props}
    >
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList items={query.data !== 'empty' ? query.data : null} />
        {tags.length > 1 ? (
          <SearchDialogFooter>
            <TagsList tag={tag} onTagChange={(v) => setTag(v && tags.some((t) => t.value === v) ? v : tag)}>
              {tags.map((t) => (
                <TagsListItem key={t.value} value={t.value}>
                  {t.label}
                </TagsListItem>
              ))}
            </TagsList>
          </SearchDialogFooter>
        ) : null}
      </SearchDialogContent>
    </SearchDialog>
  );
}
