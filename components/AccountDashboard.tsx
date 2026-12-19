'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';

type AccountUser = {
  email: string;
  name?: string;
};

type DonationItem = {
  id: string;
  date: string;
  appeal: string;
  amount: number;
  currency: string;
  donationType: string;
  frequency: string;
  status: string;
};

type SubscriptionItem = {
  donationId: string;
  appeal: string;
  amount: number;
  currency: string;
  status: string;
  date: string;
};

type AccountData = {
  donations: DonationItem[];
  subscriptions: SubscriptionItem[];
};

type Tab = 'dashboard' | 'donations' | 'subscriptions';

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function responseMessage(value: unknown, fallback: string): string {
  if (!isRecord(value)) return fallback;
  if (typeof value.error === 'string') return value.error;
  if (typeof value.message === 'string') return value.message;
  if (Array.isArray(value.errors) && isRecord(value.errors[0]) && typeof value.errors[0].message === 'string') {
    return value.errors[0].message;
  }
  return fallback;
}

function isDonationItem(value: unknown): value is DonationItem {
  return isRecord(value)
    && typeof value.id === 'string'
    && typeof value.date === 'string'
    && typeof value.appeal === 'string'
    && typeof value.amount === 'number'
    && typeof value.currency === 'string'
    && typeof value.donationType === 'string'
    && typeof value.frequency === 'string'
    && typeof value.status === 'string';
}

function isSubscriptionItem(value: unknown): value is SubscriptionItem {
  return isRecord(value)
    && typeof value.donationId === 'string'
    && typeof value.appeal === 'string'
    && typeof value.amount === 'number'
    && typeof value.currency === 'string'
    && typeof value.status === 'string'
    && typeof value.date === 'string';
}

function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(amount);
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

export default function AccountDashboard({
  setupMode,
  setupExpired,
  resetToken,
  initialTab,
}: {
  setupMode: boolean;
  setupExpired: boolean;
  resetToken: string;
  initialTab?: string;
}) {
  const [user, setUser] = useState<AccountUser | null>(null);
  const [accountData, setAccountData] = useState<AccountData>({ donations: [], subscriptions: [] });
  const [tab, setTab] = useState<Tab>(
    initialTab === 'donations' || initialTab === 'subscriptions' ? initialTab : 'dashboard',
  );
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [isSetupMode, setIsSetupMode] = useState(setupMode);
  const [isSetupExpired, setIsSetupExpired] = useState(setupExpired);
  const [activeResetToken, setActiveResetToken] = useState(resetToken);
  const [isResetMode, setIsResetMode] = useState(Boolean(resetToken));
  const [working, setWorking] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has('setup') && !url.searchParams.has('resetToken')) return;
    url.searchParams.delete('setup');
    url.searchParams.delete('resetToken');
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    const fragment = new URLSearchParams(url.hash.slice(1));
    const setupToken = fragment.get('setupToken');
    const fragmentResetToken = fragment.get('resetToken');
    if (!setupToken && !fragmentResetToken) return;

    url.hash = '';
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}`);
    if (fragmentResetToken) {
      setActiveResetToken(fragmentResetToken);
      setIsResetMode(true);
      return;
    }

    if (!setupToken) return;
    setIsSetupMode(true);
    setIsSetupExpired(false);
    setWorking(true);

    fetch('/api/account/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: setupToken }),
    })
      .then(async (response) => {
        const body: unknown = await response.json().catch(() => null);
        if (!response.ok) throw new Error(responseMessage(body, 'This setup link is invalid or expired.'));
        setIsSetupMode(true);
      })
      .catch((cause: unknown) => {
        setIsSetupMode(false);
        setIsSetupExpired(true);
        setError(cause instanceof Error ? cause.message : 'This setup link is invalid or expired.');
      })
      .finally(() => setWorking(false));
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/customers/me', { cache: 'no-store' })
      .then(async (response) => {
        const body: unknown = await response.json().catch(() => null);
        if (response.status === 401) {
          if (active) setUser(null);
          return;
        }
        if (!response.ok) throw new Error(responseMessage(body, 'Unable to load your account.'));
        const userData = isRecord(body) && isRecord(body.user) ? body.user : null;
        if (active && userData && typeof userData.email === 'string') {
          setUser({
            email: userData.email,
            name: typeof userData.name === 'string' ? userData.name : undefined,
          });
        }
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Unable to load your account.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setDataLoading(true);
    fetch('/api/account/donations', { cache: 'no-store' })
      .then(async (response) => {
        const body: unknown = await response.json().catch(() => null);
        if (!response.ok) throw new Error(responseMessage(body, 'Unable to load donation history.'));
        if (
          !isRecord(body)
          || !Array.isArray(body.donations)
          || !Array.isArray(body.subscriptions)
          || !body.donations.every(isDonationItem)
          || !body.subscriptions.every(isSubscriptionItem)
        ) {
          throw new Error('The account response was incomplete. Please refresh and try again.');
        }
        if (active) setAccountData({ donations: body.donations, subscriptions: body.subscriptions });
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Unable to load donation history.');
      })
      .finally(() => {
        if (active) setDataLoading(false);
      });
    return () => { active = false; };
  }, [user]);

  async function submitRequest(
    event: FormEvent<HTMLFormElement>,
    endpoint: string,
    fallback: string,
    onSuccess: (body: unknown) => void | Promise<void>,
  ) {
    event.preventDefault();
    setWorking(true);
    setError('');
    setMessage('');
    const formData = new FormData(event.currentTarget);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(formData.entries())),
      });
      const body: unknown = await response.json().catch(() => null);
      if (!response.ok) throw new Error(responseMessage(body, fallback));
      await onSuccess(body);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : fallback);
    } finally {
      setWorking(false);
    }
  }

  async function signOut() {
    setWorking(true);
    setError('');
    try {
      const response = await fetch('/api/customers/logout', { method: 'POST' });
      if (!response.ok) {
        const body: unknown = await response.json().catch(() => null);
        throw new Error(responseMessage(body, 'Unable to sign out.'));
      }
      setUser(null);
      setAccountData({ donations: [], subscriptions: [] });
      setTab('dashboard');
      setMessage('You have signed out.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to sign out.');
    } finally {
      setWorking(false);
    }
  }

  async function openBillingPortal(donationId: string) {
    setWorking(true);
    setError('');
    try {
      const response = await fetch('/api/account/subscriptions/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ donationId }),
      });
      const body: unknown = await response.json().catch(() => null);
      if (!response.ok || !isRecord(body) || typeof body.url !== 'string') {
        throw new Error(responseMessage(body, 'Unable to open subscription management.'));
      }
      window.location.assign(body.url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to open subscription management.');
      setWorking(false);
    }
  }

  const paidTotal = accountData.donations
    .filter((donation) => donation.status === 'paid')
    .reduce((total, donation) => total + donation.amount, 0);

  return (
    <section className="account-page">
      <div className="w">
        <div className="account-heading">
          <span className="eyebrow">Your account</span>
          <h1>My Account</h1>
        </div>

        {error && <p className="account-alert error" role="alert">{error}</p>}
        {message && <p className="account-alert success" role="status">{message}</p>}

        {isSetupMode ? (
          <div className="account-auth-card">
            <h2>Choose a password</h2>
            <p>Your email has been verified. Create a password to finish setting up your account.</p>
            <form onSubmit={(event) => submitRequest(
              event,
              '/api/account/complete-registration',
              'Unable to finish account setup.',
              (body) => {
                setMessage(responseMessage(body, 'Your account is ready. Sign in to continue.'));
                setIsSetupMode(false);
                setIsSetupExpired(false);
                setAuthMode('login');
              },
            )}>
              <div className="form-honeypot" aria-hidden="true">
                <label htmlFor="setup-website">Leave this field empty</label>
                <input id="setup-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
              </div>
              <label htmlFor="setup-password">Password</label>
              <input id="setup-password" name="password" type="password" autoComplete="new-password" minLength={14} required />
              <small>At least 14 characters with uppercase and lowercase letters, a number, and a symbol.</small>
              <button className="btn" type="submit" disabled={working}>{working ? 'Saving…' : 'Create account'}</button>
            </form>
          </div>
        ) : isResetMode ? (
          <div className="account-auth-card">
            <h2>Reset your password</h2>
            <form onSubmit={(event) => submitRequest(
              event,
              '/api/customers/reset-password',
              'Unable to reset your password.',
              (body) => {
                setMessage(responseMessage(body, 'Password updated. You can now sign in.'));
                setAuthMode('login');
                setIsResetMode(false);
                setActiveResetToken('');
              },
            )}>
              <input type="hidden" name="token" value={activeResetToken} />
              <label htmlFor="reset-password">New password</label>
              <input id="reset-password" name="password" type="password" autoComplete="new-password" minLength={14} required />
              <small>At least 14 characters with uppercase and lowercase letters, a number, and a symbol.</small>
              <button className="btn" type="submit" disabled={working}>{working ? 'Updating…' : 'Update password'}</button>
            </form>
          </div>
        ) : isSetupExpired ? (
          <div className="account-auth-card">
            <h2>Setup link expired</h2>
            <p>Request a new account setup link using the email address from your donation.</p>
            <button className="btn" type="button" onClick={() => { setIsSetupExpired(false); setAuthMode('register'); }}>Request a new link</button>
          </div>
        ) : loading ? (
          <p className="account-loading">Loading your account…</p>
        ) : !user ? (
          <div className="account-auth-card">
            {authMode === 'login' && (
              <>
                <h2>Sign in</h2>
                <p>Sign in to see your donation history and manage recurring donations.</p>
                <form onSubmit={(event) => submitRequest(
                  event,
                  '/api/customers/login',
                  'Sign-in failed.',
                  async () => {
                    setMessage('');
                    setAuthMode('login');
                    const response = await fetch('/api/customers/me', { cache: 'no-store' });
                    const body: unknown = await response.json().catch(() => null);
                    const userData = isRecord(body) && isRecord(body.user) ? body.user : null;
                    if (!response.ok || !userData || typeof userData.email !== 'string') {
                      throw new Error('Signed in, but could not load your account. Refresh the page.');
                    }
                    setUser({
                      email: userData.email,
                      name: typeof userData.name === 'string' ? userData.name : undefined,
                    });
                  },
                )}>
                  <label htmlFor="login-email">Email address</label>
                  <input id="login-email" name="email" type="email" autoComplete="email" required />
                  <label htmlFor="login-password">Password</label>
                  <input id="login-password" name="password" type="password" autoComplete="current-password" required />
                  <button className="btn" type="submit" disabled={working}>{working ? 'Signing in…' : 'Sign in'}</button>
                </form>
                <div className="account-auth-actions">
                  <button type="button" onClick={() => setAuthMode('forgot')}>Forgot password?</button>
                  <button type="button" onClick={() => setAuthMode('register')}>Create an account</button>
                </div>
              </>
            )}

            {authMode === 'register' && (
              <>
                <h2>Create your account</h2>
                <p>Use the email address from your Aghosh UK donation. We will email you a verification link.</p>
                <form onSubmit={(event) => submitRequest(
                  event,
                  '/api/account/register',
                  'Unable to send an account setup link.',
                  (body) => setMessage(responseMessage(body, 'Check your email for an account setup link.')),
                )}>
                  <div className="form-honeypot" aria-hidden="true">
                    <label htmlFor="register-website">Leave this field empty</label>
                    <input id="register-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                  </div>
                  <label htmlFor="register-email">Email address</label>
                  <input id="register-email" name="email" type="email" autoComplete="email" required />
                  <button className="btn" type="submit" disabled={working}>{working ? 'Sending…' : 'Send setup link'}</button>
                </form>
                <div className="account-auth-actions">
                  <button type="button" onClick={() => setAuthMode('login')}>Back to sign in</button>
                </div>
              </>
            )}

            {authMode === 'forgot' && (
              <>
                <h2>Reset your password</h2>
                <p>Enter your email address and, if an account exists, we will send a password reset link.</p>
                <form onSubmit={(event) => submitRequest(
                  event,
                  '/api/customers/forgot-password',
                  'Unable to request a password reset.',
                  (body) => setMessage(responseMessage(body, 'If an account exists, a reset link has been sent.')),
                )}>
                  <label htmlFor="forgot-email">Email address</label>
                  <input id="forgot-email" name="email" type="email" autoComplete="email" required />
                  <button className="btn" type="submit" disabled={working}>{working ? 'Sending…' : 'Send reset link'}</button>
                </form>
                <div className="account-auth-actions">
                  <button type="button" onClick={() => setAuthMode('login')}>Back to sign in</button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="account-layout">
            <nav className="account-nav" aria-label="Account">
              <button className={tab === 'dashboard' ? 'active' : ''} type="button" onClick={() => setTab('dashboard')}>Dashboard</button>
              <button className={tab === 'donations' ? 'active' : ''} type="button" onClick={() => setTab('donations')}>Donations</button>
              <button className={tab === 'subscriptions' ? 'active' : ''} type="button" onClick={() => setTab('subscriptions')}>Subscriptions</button>
              <button type="button" onClick={signOut} disabled={working}>Sign out</button>
            </nav>

            <div className="account-content">
              {tab === 'dashboard' && (
                <>
                  <h2>Hello{user.name ? ` ${user.name}` : ''}</h2>
                  <p>From your account you can review your donations and manage recurring support.</p>
                  <div className="account-summary-grid">
                    <div className="account-summary">
                      <span>Total paid donations</span>
                      <strong>{formatCurrency(paidTotal, 'GBP')}</strong>
                    </div>
                    <div className="account-summary">
                      <span>Donation records</span>
                      <strong>{accountData.donations.length}</strong>
                    </div>
                    <div className="account-summary">
                      <span>Recurring donations</span>
                      <strong>{accountData.subscriptions.length}</strong>
                    </div>
                  </div>
                  <p className="account-signed-in">Signed in as <strong>{user.email}</strong></p>
                </>
              )}

              {tab === 'donations' && (
                <>
                  <h2>Donation history</h2>
                  {dataLoading ? <p>Loading donations…</p> : accountData.donations.length === 0 ? (
                    <p>You do not have any donations yet. <Link href="/appeals">Browse our appeals</Link>.</p>
                  ) : (
                    <div className="account-table-wrap">
                      <table className="account-table">
                        <thead><tr><th>Date</th><th>Appeal</th><th>Type</th><th>Amount</th><th>Status</th><th>Receipt</th></tr></thead>
                        <tbody>
                          {accountData.donations.map((donation) => (
                            <tr key={donation.id}>
                              <td>{formatDate(donation.date)}</td>
                              <td>{donation.appeal}</td>
                              <td>{donation.donationType} · {donation.frequency}</td>
                              <td>{formatCurrency(donation.amount, donation.currency || 'GBP')}</td>
                              <td><span className={`account-status ${donation.status}`}>{donation.status}</span></td>
                              <td>{donation.status === 'paid' ? <Link href={`/api/account/donations/${donation.id}/receipt`} target="_blank" rel="noreferrer">View</Link> : '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}

              {tab === 'subscriptions' && (
                <>
                  <h2>Recurring donations</h2>
                  <p>Manage your recurring donations and saved payment methods securely through Stripe.</p>
                  {dataLoading ? <p>Loading subscriptions…</p> : accountData.subscriptions.length === 0 ? (
                    <p>No recurring donations are linked to your account.</p>
                  ) : (
                    <div className="account-subscriptions">
                      {accountData.subscriptions.map((subscription) => (
                        <article className="account-subscription" key={subscription.donationId}>
                          <div>
                            <h3>{subscription.appeal}</h3>
                            <p>{formatCurrency(subscription.amount, subscription.currency || 'GBP')} monthly</p>
                            <span className={`account-status ${subscription.status}`}>{subscription.status}</span>
                          </div>
                          <button
                            className="btn"
                            type="button"
                            disabled={working}
                            onClick={() => openBillingPortal(subscription.donationId)}
                          >
                            Manage
                          </button>
                        </article>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
