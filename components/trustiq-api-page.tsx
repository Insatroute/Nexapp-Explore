'use client';
import { createOpenAPIPage } from 'fumadocs-openapi/ui';

/* The TrustIQ API reference shows each call with its parameters, body, answers and code samples, but no "Send" button: the
   console takes calls only with its own session cookie, which a browser cannot send from the manual's site. Scripts follow the
   samples against the reader's own console (the address in the samples is a placeholder). */
export const TqOpenAPIPage = createOpenAPIPage({ playground: { enabled: false } });
