/** Platform and bundle identifiers: they appear in URLs and directory names. */
export const ID_PATTERN = /^[a-z][a-z0-9-]{1,49}$/;

const LABEL = '[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?';
const DOMAIN_PATTERN = new RegExp(`^${LABEL}(?:\\.${LABEL})*(?::(\\d{1,5}))?$`);

/** A lower-case host name, optionally with a port. No scheme, path or wildcard. */
export function isValidDomain(domain: string): boolean {
  if (domain.length > 253) return false;
  const match = DOMAIN_PATTERN.exec(domain);
  if (!match) return false;
  const port = match[1];
  return port === undefined || (Number(port) >= 1 && Number(port) <= 65535);
}

export function normalizeDomain(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const domain = raw.trim().toLowerCase();
  return isValidDomain(domain) ? domain : undefined;
}

export function isIsoDate(value: unknown): value is string {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value)) && /^\d{4}-\d{2}-\d{2}T/.test(value);
}
