'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import styles from '@/styles/admin.module.css';
import type { App, Gmail } from '@/db/schema';

/* ─────────────────── Toast ─────────────────── */
function Toast({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) {
    useEffect(() => {
        const t = setTimeout(onClose, 2800);
        return () => clearTimeout(t);
    }, [onClose]);
    return <div className={`toast toast-${type}`}>{message}</div>;
}

/* ─────────────────── Edit App Modal ─────────────────── */
function EditAppModal({ app, onClose, onSaved }: { app: App; onClose: () => void; onSaved: () => void }) {
    const [name, setName] = useState(app.name);
    const [description, setDescription] = useState(app.description);
    const [downloadUrl, setDownloadUrl] = useState(app.downloadUrl);
    const [saving, setSaving] = useState(false);

    const save = async () => {
        if (!name.trim() || !downloadUrl.trim()) return;
        setSaving(true);
        try {
            const res = await fetch(`/api/apps/${app.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, description, downloadUrl }),
            });
            if (res.ok) { onSaved(); onClose(); }
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <span className="modal-title">✏️ Edit App</span>
                    <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div className="form-group">
                        <label className="form-label">App Name *</label>
                        <input className="form-input" value={name} onChange={e => setName(e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Description</label>
                        <textarea className="form-textarea" value={description} onChange={e => setDescription(e.target.value)} rows={2} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Download URL *</label>
                        <input className="form-input" value={downloadUrl} onChange={e => setDownloadUrl(e.target.value)} />
                    </div>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
                        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
                        <button className="btn btn-primary" onClick={save} disabled={saving}>
                            {saving ? 'Saving…' : 'Save Changes'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ─────────────────── Confirm Delete Modal ─────────────────── */
function ConfirmModal({ message, onConfirm, onClose }: { message: string; onConfirm: () => void; onClose: () => void }) {
    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 380 }}>
                <div className="modal-header">
                    <span className="modal-title">🗑️ Confirm Delete</span>
                    <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
                </div>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 20 }}>{message}</p>
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
                    <button className="btn btn-danger" onClick={onConfirm}>Delete</button>
                </div>
            </div>
        </div>
    );
}

/* ─────────────────── Apps Section ─────────────────── */
function AppsSection({ showToast }: { showToast: (msg: string, type?: 'success' | 'error') => void }) {
    const [apps, setApps] = useState<App[]>([]);
    const [loading, setLoading] = useState(true);
    const [formOpen, setFormOpen] = useState(false);
    const [editApp, setEditApp] = useState<App | null>(null);
    const [deleteApp, setDeleteApp] = useState<App | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [downloadUrl, setDownloadUrl] = useState('');

    const reload = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/apps');
            if (res.ok) setApps(await res.json());
        } finally { setLoading(false); }
    }, []);

    useEffect(() => { reload(); }, [reload]);

    const handleAdd = async () => {
        if (!name.trim() || !downloadUrl.trim()) {
            showToast('App name and download URL are required', 'error'); return;
        }
        setSubmitting(true);
        try {
            const res = await fetch('/api/apps', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: name.trim(), description: description.trim(), downloadUrl: downloadUrl.trim() }),
            });
            if (res.ok) {
                showToast('App added successfully');
                setName(''); setDescription(''); setDownloadUrl('');
                setFormOpen(false);
                reload();
            } else {
                const err = await res.json();
                showToast(err.error ?? 'Failed to add app', 'error');
            }
        } finally { setSubmitting(false); }
    };

    const handleDelete = async () => {
        if (!deleteApp) return;
        try {
            await fetch(`/api/apps/${deleteApp.id}`, { method: 'DELETE' });
            showToast('App deleted');
            setDeleteApp(null);
            reload();
        } catch { showToast('Failed to delete', 'error'); }
    };

    return (
        <>
            {editApp && <EditAppModal app={editApp} onClose={() => setEditApp(null)} onSaved={() => { reload(); showToast('App updated'); }} />}
            {deleteApp && (
                <ConfirmModal
                    message={`Delete "${deleteApp.name}"? This cannot be undone.`}
                    onConfirm={handleDelete}
                    onClose={() => setDeleteApp(null)}
                />
            )}

            <div className={styles.section}>
                <div className={styles.sectionHeader}>
                    <span className={styles.sectionTitle}>📦 Apps</span>
                    <button
                        className="btn btn-primary btn-sm"
                        onClick={() => setFormOpen(!formOpen)}
                    >
                        {formOpen ? '✕ Cancel' : '+ Add New App'}
                    </button>
                </div>

                {/* ── Add Form ── */}
                {formOpen && (
                    <div className={styles.addFormWrapper}>
                        <div className={styles.addFormBody}>
                            <div className={styles.formRow}>
                                <div className="form-group">
                                    <label className="form-label">App Name *</label>
                                    <input
                                        className="form-input"
                                        placeholder="e.g. Visual Studio Code"
                                        value={name}
                                        onChange={e => setName(e.target.value)}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Download URL *</label>
                                    <input
                                        className="form-input"
                                        placeholder="https://..."
                                        value={downloadUrl}
                                        onChange={e => setDownloadUrl(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <input
                                    className="form-input"
                                    placeholder="Short description of the app"
                                    value={description}
                                    onChange={e => setDescription(e.target.value)}
                                />
                            </div>
                            <div className={styles.formActions}>
                                <button className="btn btn-secondary btn-sm" onClick={() => setFormOpen(false)}>Cancel</button>
                                <button className="btn btn-primary btn-sm" onClick={handleAdd} disabled={submitting}>
                                    {submitting ? 'Adding…' : '+ Add App'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* ── Table ── */}
                {loading ? (
                    <div className={styles.loading}>Loading apps…</div>
                ) : apps.length === 0 ? (
                    <div className={styles.emptyState}>
                        <div className={styles.emptyIcon}>📭</div>
                        <div className={styles.emptyText}>No apps yet</div>
                        <div className={styles.emptySubtext}>Click &quot;Add New App&quot; to get started</div>
                    </div>
                ) : (
                    <div className={styles.tableWrapper}>
                        <table>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Name</th>
                                    <th>Description</th>
                                    <th>Download URL</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {apps.map((app, i) => (
                                    <tr key={app.id}>
                                        <td style={{ color: 'var(--text-muted)', width: 32 }}>{i + 1}</td>
                                        <td><strong>{app.name}</strong></td>
                                        <td className={styles.truncate}>{app.description || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                                        <td>
                                            <a href={app.downloadUrl} target="_blank" rel="noopener noreferrer" className={styles.truncate} style={{ display: 'block' }}>
                                                {app.downloadUrl}
                                            </a>
                                        </td>
                                        <td>
                                            <div className={styles.tdActions}>
                                                <button className="btn btn-secondary btn-sm" onClick={() => setEditApp(app)}>✏️ Edit</button>
                                                <button className="btn btn-danger btn-sm" onClick={() => setDeleteApp(app)}>🗑️</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </>
    );
}

/* ─────────────────── Gmail Section ─────────────────── */
function GmailSection({ showToast }: { showToast: (msg: string, type?: 'success' | 'error') => void }) {
    const [gmails, setGmails] = useState<Gmail[]>([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState<'single' | 'bulk'>('single');
    const [submitting, setSubmitting] = useState(false);
    const [deleteGmail, setDeleteGmail] = useState<Gmail | null>(null);

    // Single form
    const [email, setEmail] = useState('');
    const [label, setLabel] = useState('');
    // Bulk
    const [bulkText, setBulkText] = useState('');

    const reload = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/gmails');
            if (res.ok) setGmails(await res.json());
        } finally { setLoading(false); }
    }, []);

    useEffect(() => { reload(); }, [reload]);

    const handleAddSingle = async () => {
        if (!email.trim()) { showToast('Email is required', 'error'); return; }
        setSubmitting(true);
        try {
            const res = await fetch('/api/gmails', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email.trim(), label: label.trim() }),
            });
            if (res.ok) {
                const data = await res.json();
                if (data.length === 0) showToast('Email already exists', 'error');
                else { showToast('Gmail added'); setEmail(''); setLabel(''); reload(); }
            } else {
                const err = await res.json();
                showToast(err.error ?? 'Failed', 'error');
            }
        } finally { setSubmitting(false); }
    };

    const handleAddBulk = async () => {
        const lines = bulkText.split('\n').map(l => l.trim()).filter(Boolean);
        if (lines.length === 0) { showToast('No emails provided', 'error'); return; }
        setSubmitting(true);
        try {
            const res = await fetch('/api/gmails', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ emails: lines }),
            });
            if (res.ok) {
                const data = await res.json();
                showToast(`Added ${data.length} of ${lines.length} email(s)`);
                setBulkText('');
                reload();
            } else {
                const err = await res.json();
                showToast(err.error ?? 'Failed', 'error');
            }
        } finally { setSubmitting(false); }
    };

    const handleDelete = async () => {
        if (!deleteGmail) return;
        try {
            await fetch(`/api/gmails/${deleteGmail.id}`, { method: 'DELETE' });
            showToast('Gmail deleted');
            setDeleteGmail(null);
            reload();
        } catch { showToast('Failed to delete', 'error'); }
    };

    return (
        <>
            {deleteGmail && (
                <ConfirmModal
                    message={`Delete "${deleteGmail.email}"? This cannot be undone.`}
                    onConfirm={handleDelete}
                    onClose={() => setDeleteGmail(null)}
                />
            )}

            <div className={styles.section}>
                <div className={styles.sectionHeader}>
                    <span className={styles.sectionTitle}>📧 Gmail Accounts</span>
                </div>

                {/* ── Tabs ── */}
                <div className={styles.tabs}>
                    <button className={`${styles.tab} ${tab === 'single' ? styles.tabActive : ''}`} onClick={() => setTab('single')}>
                        Single Add
                    </button>
                    <button className={`${styles.tab} ${tab === 'bulk' ? styles.tabActive : ''}`} onClick={() => setTab('bulk')}>
                        Bulk Add
                    </button>
                </div>

                {/* ── Single Form ── */}
                {tab === 'single' && (
                    <div className={styles.addFormWrapper}>
                        <div className={styles.addFormBody}>
                            <div className={styles.formRow}>
                                <div className="form-group">
                                    <label className="form-label">Gmail Address *</label>
                                    <input
                                        className="form-input"
                                        type="email"
                                        placeholder="example@gmail.com"
                                        value={email}
                                        onChange={e => setEmail(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && handleAddSingle()}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Label (optional)</label>
                                    <input
                                        className="form-input"
                                        placeholder="e.g. Work, Personal"
                                        value={label}
                                        onChange={e => setLabel(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && handleAddSingle()}
                                    />
                                </div>
                            </div>
                            <div className={styles.formActions}>
                                <button className="btn btn-primary btn-sm" onClick={handleAddSingle} disabled={submitting}>
                                    {submitting ? 'Adding…' : '+ Add Gmail'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* ── Bulk Form ── */}
                {tab === 'bulk' && (
                    <div className={styles.addFormWrapper}>
                        <div className={styles.addFormBody}>
                            <div className="form-group">
                                <label className="form-label">Gmail Addresses — one per line</label>
                                <textarea
                                    className="form-textarea"
                                    placeholder={"email1@gmail.com\nemail2@gmail.com\nemail3@gmail.com"}
                                    value={bulkText}
                                    onChange={e => setBulkText(e.target.value)}
                                    rows={5}
                                />
                                <span className="text-muted">
                                    {bulkText.split('\n').filter(l => l.trim()).length} email(s) detected
                                </span>
                            </div>
                            <div className={styles.formActions}>
                                <button className="btn btn-primary btn-sm" onClick={handleAddBulk} disabled={submitting}>
                                    {submitting ? 'Adding…' : '+ Add All'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* ── Gmail List ── */}
                {loading ? (
                    <div className={styles.loading}>Loading accounts…</div>
                ) : gmails.length === 0 ? (
                    <div className={styles.emptyState}>
                        <div className={styles.emptyIcon}>📭</div>
                        <div className={styles.emptyText}>No Gmail accounts yet</div>
                        <div className={styles.emptySubtext}>Use the form above to add accounts</div>
                    </div>
                ) : (
                    <div className={styles.gmailList}>
                        {gmails.map((g) => (
                            <div key={g.id} className={styles.gmailRow}>
                                <div className={styles.gmailRowLeft}>
                                    <div className={styles.gmailAvatar}>{g.email[0].toUpperCase()}</div>
                                    <div>
                                        <div className={styles.gmailEmail}>{g.email}</div>
                                        {g.label && <div className={styles.gmailLabel}>{g.label}</div>}
                                    </div>
                                </div>
                                <button className="btn btn-danger btn-sm btn-icon" onClick={() => setDeleteGmail(g)} title="Delete">🗑️</button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}

/* ─────────────────── Admin Page ─────────────────── */
import loginStyles from '@/styles/login.module.css';

function AdminPageContent() {
    const searchParams = useSearchParams();
    const section = searchParams.get('section') ?? 'apps';

    const [authenticated, setAuthenticated] = useState(false);
    const [password, setPassword] = useState('');
    const [loggingIn, setLoggingIn] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    const showToast = (message: string, type: 'success' | 'error' = 'success') => {
        setToast({ message, type });
    };

    // Check if previously authenticated in this session (optional enhancement, skipping for simplicity)
    const handleLogin = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!password) {
            showToast('Enter password', 'error');
            return;
        }

        setLoggingIn(true);
        try {
            const res = await fetch('/api/auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password })
            });
            if (res.ok) {
                setAuthenticated(true);
                showToast('Welcome to Admin Panel');
            } else {
                showToast('Incorrect password', 'error');
                setPassword('');
            }
        } catch {
            showToast('Login failed', 'error');
        } finally {
            setLoggingIn(false);
        }
    };

    if (!authenticated) {
        return (
            <div className={styles.page}>
                {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

                <div className={styles.pageHeader}>
                    <h1 className={styles.pageTitle}>Admin Access</h1>
                    <p className={styles.pageSubtitle}>Please enter the administrator password to continue.</p>
                </div>

                <div className={styles.section} style={{ maxWidth: 400 }}>
                    <form className="form-group" onSubmit={handleLogin} style={{ gap: 16 }}>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="Password..."
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="new-password"
                            autoFocus
                        />
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loggingIn || !password}
                            style={{ justifyContent: 'center', padding: '10px' }}
                        >
                            {loggingIn ? 'Verifying...' : 'Unlock Admin Panel'}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            <div className={styles.pageHeader}>
                <h1 className={styles.pageTitle}>Admin Panel</h1>
                <p className={styles.pageSubtitle}>Manage your apps and Gmail accounts</p>
            </div>

            {section === 'apps' && <AppsSection showToast={showToast} />}
            {section === 'gmails' && <GmailSection showToast={showToast} />}
        </div>
    );
}

export default function AdminPage() {
    return (
        <React.Suspense fallback={<div className={styles.loading}>Loading...</div>}>
            <AdminPageContent />
        </React.Suspense>
    );
}
