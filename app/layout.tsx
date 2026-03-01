import type { Metadata } from 'next';
import '@/styles/globals.css';
import styles from '@/styles/layout.module.css';
import AppLayout from '@/components/AppLayout';

export const metadata: Metadata = {
    title: 'AppHub — Your Personal App Library',
    description: 'Manage your frequently used apps and Gmail accounts in one place.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <head />
            <body>
                <AppLayout>{children}</AppLayout>
            </body>
        </html>
    );
}
