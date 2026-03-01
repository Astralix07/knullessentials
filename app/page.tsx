'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import styles from '@/styles/home.module.css';
import type { App, Gmail } from '@/db/schema';

function Toast({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) {
    useEffect(() => {
        const t = setTimeout(onClose, 2500);
        return () => clearTimeout(t);
    }, [onClose]);
    return <div className={`toast toast-${type}`}>{message}</div>;
}

function HomePageContent() {
    const searchParams = useSearchParams();
    const section = searchParams.get('section') ?? 'apps';

    const [apps, setApps] = useState<App[]>([]);
    const [gmails, setGmails] = useState<Gmail[]>([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    const showToast = (message: string, type: 'success' | 'error' = 'success') => {
        setToast({ message, type });
    };

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [appsRes, gmailsRes] = await Promise.all([
                fetch('/api/apps'),
                fetch('/api/gmails'),
            ]);
            if (appsRes.ok) setApps(await appsRes.json());
            if (gmailsRes.ok) setGmails(await gmailsRes.json());
        } catch {
            showToast('Failed to load data', 'error');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const copyEmail = async (email: string) => {
        await navigator.clipboard.writeText(email);
        showToast(`Copied: ${email}`);
    };

    const getInitial = (email: string) => email[0].toUpperCase();

    if (loading) return <div className={styles.loading}>Loading...</div>;

    return (
        <div className={styles.page}>
            {toast && (
                <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
            )}

            {/* ── Apps Section ── */}
            {section === 'apps' && (
                <div className={styles.section}>
                    <div className={styles.pageHeader}>
                        <h1 className={styles.pageTitle}>App Library</h1>
                        <p className={styles.pageSubtitle}>Your frequently downloaded applications</p>
                    </div>
                    <div className={styles.sectionHeader}>
                        <span className={styles.sectionTitle}>
                            📦 Applications
                            <span className={styles.sectionCount}>{apps.length}</span>
                        </span>
                    </div>
                    {apps.length === 0 ? (
                        <div className={styles.emptyState}>
                            <div className={styles.emptyIcon}>📭</div>
                            <div className={styles.emptyText}>No apps added yet</div>
                            <div className={styles.emptySubtext}>Go to Admin to add your first app</div>
                        </div>
                    ) : (
                        <div className={styles.appsGrid}>
                            {apps.map((app) => (
                                <div key={app.id} className={styles.appCard}>
                                    <div className={styles.appCardIcon}>📦</div>
                                    <div>
                                        <div className={styles.appCardName}>{app.name}</div>
                                        {app.description && (
                                            <div className={styles.appCardDesc}>{app.description}</div>
                                        )}
                                    </div>
                                    <div className={styles.appCardFooter}>
                                        <a
                                            href={app.downloadUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={styles.downloadBtn}
                                        >
                                            ↓ Download
                                        </a>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ── Gmail Section ── */}
            {section === 'gmails' && (
                <div className={styles.section}>
                    <div className={styles.pageHeader}>
                        <h1 className={styles.pageTitle}>Gmail Accounts</h1>
                        <p className={styles.pageSubtitle}>All your Gmail accounts in one place</p>
                    </div>
                    <div className={styles.sectionHeader}>
                        <span className={styles.sectionTitle}>
                            📧 Accounts
                            <span className={styles.sectionCount}>{gmails.length}</span>
                        </span>
                    </div>
                    {gmails.length === 0 ? (
                        <div className={styles.emptyState}>
                            <div className={styles.emptyIcon}>📭</div>
                            <div className={styles.emptyText}>No Gmail accounts added yet</div>
                            <div className={styles.emptySubtext}>Go to Admin to add your Gmail accounts</div>
                        </div>
                    ) : (
                        <div className={styles.gmailList}>
                            {gmails.map((gmail) => (
                                <div key={gmail.id} className={styles.gmailItem}>
                                    <div className={styles.gmailInfo}>
                                        <div className={styles.gmailAvatar}>{getInitial(gmail.email)}</div>
                                        <div>
                                            <div className={styles.gmailEmail}>{gmail.email}</div>
                                            {gmail.label && <div className={styles.gmailLabel}>{gmail.label}</div>}
                                        </div>
                                    </div>
                                    <button
                                        className={styles.copyBtn}
                                        onClick={() => copyEmail(gmail.email)}
                                        title="Copy email"
                                    >
                                        📋 Copy
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default function HomePage() {
    return (
        <React.Suspense fallback={<div className={styles.loading}>Loading...</div>}>
            <HomePageContent />
        </React.Suspense>
    );
}
