/**
 * The page a handbook gets when this machine could not build it (its source is not here).
 *
 * A static export refuses a route with no pages at all, so without this one missing source
 * stopped every handbook from building — including on the knowledge-base server, which may
 * hold only some of the sources. scripts/publish.sh never publishes a handbook this thin
 * (`--only-built` leaves the live one as it is), so a reader never sees this page.
 */
export function NotBuilt({ name }: { name: string }) {
  return (
    <main style={{ maxWidth: 640, margin: '4rem auto', padding: '0 1rem' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{name}: not built here</h1>
      <p>This handbook&apos;s source was not available when this copy of the site was built.</p>
    </main>
  );
}
