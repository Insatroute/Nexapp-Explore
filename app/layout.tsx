import './global.css';
import localFont from 'next/font/local';
import { Provider } from './provider';

// The controller's own face (Eina 01, frontend/src/assets/fonts in
// nexapp-controller-new-ui), so a guide opened in the console's Guide drawer
// reads as part of the console rather than as a second product. Same three
// weights the console ships; a 500 request resolves to 400, as it does there.
// Inter and the platform UI fonts follow it in the same order the console uses.
const sans = localFont({
  src: [
    { path: './fonts/Eina01-Regular.woff2', weight: '400', style: 'normal' },
    { path: './fonts/Eina01-SemiBold.woff2', weight: '600', style: 'normal' },
    { path: './fonts/Eina01-Bold.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-sans',
  display: 'swap',
  fallback: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
});

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${sans.variable} ${sans.className}`} suppressHydrationWarning>
      <body className="flex flex-col min-h-screen">
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
