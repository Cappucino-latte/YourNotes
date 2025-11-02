import './globals.css';
import { Providers } from './providers'; // 1. Impor provider Anda

export const metadata = {
  title: 'Aplikasi Catatan Akademik',
  description: 'Dibuat dengan Next.js dan XAMPP',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {/* 2. Bungkus 'children' dengan 'Providers' */}
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}