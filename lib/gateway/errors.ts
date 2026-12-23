import { IntegrationError } from '../integration/types.ts';

/** An error the gateway answers with: an HTTP status and a stable machine-readable code. */
export class GatewayError extends Error {
  readonly status: number;
  readonly code: string;
  readonly headers: Readonly<Record<string, string>>;

  constructor(status: number, code: string, message: string, headers: Record<string, string> = {}) {
    super(message);
    this.name = 'GatewayError';
    this.status = status;
    this.code = code;
    this.headers = headers;
  }
}

const KEY_ERROR_STATUS: Record<string, number> = {
  invalid_key: 401,
  key_revoked: 401,
  key_expired: 401,
  platform_disabled: 403,
};

/** Maps a registry error met while authenticating to the answer a caller gets. */
export function fromIntegrationError(err: IntegrationError): GatewayError {
  return new GatewayError(KEY_ERROR_STATUS[err.code] ?? 400, err.code, err.message);
}
