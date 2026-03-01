'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import styles from '@/styles/layout.module.css';

const homeNavItems = [
    { href: '/', label: '📦 Apps', section: 'apps' },
    { href: '/?section=gmails', label: '📧 Gmail Accounts', section: 'gmails' },
];

const adminNavItems = [
    { href: '/admin', label: '📦 Manage Apps', section: 'apps' },
    { href: '/admin?section=gmails', label: '📧 Manage Gmail', section: 'gmails' },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isAdmin = pathname.startsWith('/admin');
    const navItems = isAdmin ? adminNavItems : homeNavItems;

    return (
        <div className={styles.shell}>
            {/* ── Header ── */}
            <header className={styles.header}>
                <div className={styles.headerLogo}>
                    <div className={styles.headerLogoIcon}>
                        <span style={{ color: '#fff', fontWeight: 700, fontSize: 15 }}>A</span>
                    </div>
                    <span className={styles.headerTitle}>AppHub</span>
                </div>
                <nav className={styles.headerNav}>
                    <Link
                        href="/"
                        className={`${styles.headerNavLink} ${!isAdmin ? styles.headerNavLinkActive : ''}`}
                    >
                        Home
                    </Link>
                    <Link
                        href="/admin"
                        className={`${styles.headerNavLink} ${isAdmin ? styles.headerNavLinkActive : ''}`}
                    >
                        Admin
                    </Link>
                </nav>
            </header>

            {/* ── Body Row ── */}
            <div className={styles.bodyRow}>
                {/* ── Sidebar ── */}
                <aside className={styles.sidebar}>
                    <div className={styles.sidebarSection}>
                        <div className={styles.sidebarSectionTitle}>
                            {isAdmin ? 'Manage' : 'Browse'}
                        </div>
                        {navItems.map((item) => (
                            <Link
                                key={item.section}
                                href={item.href}
                                className={styles.sidebarLink}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>
                </aside>

                {/* ── Main Panel ── */}
                <main className={styles.mainPanel}>
                    {children}
                </main>
            </div>
        </div>
    );
}
