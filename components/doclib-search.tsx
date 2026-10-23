'use client';

/**
 * The lookup field on the handbook's front page.
 *
 * It is a button dressed as a search box, not an input: typing into a second
 * search field that then hands off to the real dialog would lose the first
 * keystrokes and give the reader two places to search from. This opens the
 * one search the rest of the site uses, so results, tags and keyboard
 * behaviour are identical wherever it is reached from.
 */
import { useSearchContext } from 'fumadocs-ui/contexts/search';

export function DocLookup({ placeholder = 'Search the handbook…' }: { placeholder?: string }) {
  const { setOpenSearch } = useSearchContext();
  return (
    <div className="dl-lookup">
      <button type="button" className="dl-lookup__field" onClick={() => setOpenSearch(true)}>
        <svg className="dl-lookup__icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span className="dl-lookup__ph">{placeholder}</span>
        <kbd className="dl-lookup__kbd">Ctrl K</kbd>
      </button>
      <button type="button" className="dl-lookup__go" onClick={() => setOpenSearch(true)}>
        Lookup
      </button>
    </div>
  );
}
