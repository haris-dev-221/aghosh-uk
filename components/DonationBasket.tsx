'use client';

import Link from 'next/link';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';

export type BasketFrequency = 'one-off' | 'monthly';

export type BasketDonation = {
  appealSlug: string;
  appealTitle: string;
  amount: number;
  type: string;
  frequency: BasketFrequency;
};

type BasketItem = BasketDonation & { id: string };

type BasketContextValue = {
  items: BasketItem[];
  isOpen: boolean;
  isReady: boolean;
  storageError: string;
  addItems: (donations: BasketDonation[]) => string | null;
  removeItem: (id: string) => void;
  clearBasket: () => void;
  openBasket: () => void;
  closeBasket: () => void;
};

const STORAGE_KEY = 'aghosh-donation-basket-v1';
const BasketContext = createContext<BasketContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function isBasketItem(value: unknown): value is BasketItem {
  return isRecord(value)
    && typeof value.id === 'string'
    && typeof value.appealSlug === 'string'
    && typeof value.appealTitle === 'string'
    && typeof value.amount === 'number'
    && Number.isFinite(value.amount)
    && value.amount >= 1
    && value.amount <= 10000
    && Number.isInteger(value.amount * 100)
    && typeof value.type === 'string'
    && ['zakat', 'sadaqah', 'general charity', 'general'].includes(value.type.trim().toLowerCase())
    && (value.frequency === 'one-off' || value.frequency === 'monthly');
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(amount);
}

function responseMessage(body: unknown, fallback: string): string {
  if (!isRecord(body)) return fallback;
  if (typeof body.error === 'string') return body.error;
  if (typeof body.message === 'string') return body.message;
  return fallback;
}

export default function DonationBasketProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<BasketItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [canPersist, setCanPersist] = useState(true);
  const [storageError, setStorageError] = useState('');

  useEffect(() => {
    try {
      const currentURL = new URL(window.location.href);
      if (currentURL.pathname === '/thank-you' && currentURL.searchParams.get('clear_basket') === '1') {
        setItems([]);
        currentURL.searchParams.delete('clear_basket');
        window.history.replaceState(window.history.state, '', `${currentURL.pathname}${currentURL.search}${currentURL.hash}`);
      } else {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed: unknown = JSON.parse(stored);
          if (!Array.isArray(parsed)) throw new Error('Stored basket was not a list.');
          const restored = parsed.filter(isBasketItem).slice(0, 10);
          if (restored.some((item) => item.frequency !== restored[0]?.frequency)) {
            throw new Error('Stored basket has incompatible donation frequencies.');
          }
          setItems(restored);
        }
      }
    } catch (error) {
      console.error('Unable to restore the saved donation basket.', error);
      setCanPersist(false);
      setStorageError('Your saved basket could not be restored on this device.');
    } finally {
      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    if (!isReady || !canPersist) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      setStorageError('');
    } catch (error) {
      console.error('Unable to save the donation basket.', error);
      setCanPersist(false);
      setStorageError('Your basket could not be saved. Keep this page open while donating.');
    }
  }, [items, isReady, canPersist]);

  const addItems = useCallback((donations: BasketDonation[]): string | null => {
    if (!isReady) return 'Please wait for your basket to load.';
    if (!donations.length) return 'Add at least one donation to your basket.';
    if (items.length + donations.length > 10) return 'A basket can contain up to 10 donations.';

    const frequency = items[0]?.frequency || donations[0].frequency;
    if (donations.some((donation) => donation.frequency !== frequency)) {
      return `Your basket contains ${frequency} donations. Complete or empty it before adding a different frequency.`;
    }
    if (donations.some((donation) => (
      !donation.appealSlug
      || !donation.appealTitle
      || !Number.isFinite(donation.amount)
      || donation.amount < 1
      || donation.amount > 10000
      || !Number.isInteger(donation.amount * 100)
      || !['zakat', 'sadaqah', 'general charity', 'general'].includes(donation.type.trim().toLowerCase())
    ))) {
      return 'Check the appeal, amount, and donation type before adding it.';
    }

    setItems((current) => [
      ...current,
      ...donations.map((donation) => ({ ...donation, id: crypto.randomUUID() })),
    ]);
    setIsOpen(true);
    return null;
  }, [items, isReady]);

  const removeItem = useCallback((id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const clearBasket = useCallback(() => setItems([]), []);
  const openBasket = useCallback(() => setIsOpen(true), []);
  const closeBasket = useCallback(() => setIsOpen(false), []);

  return (
    <BasketContext.Provider value={{
      items,
      isOpen,
      isReady,
      storageError,
      addItems,
      removeItem,
      clearBasket,
      openBasket,
      closeBasket,
    }}>
      {children}
      <DonationBasketDrawer />
    </BasketContext.Provider>
  );
}

export function useDonationBasket(): BasketContextValue {
  const context = useContext(BasketContext);
  if (!context) throw new Error('useDonationBasket must be used within DonationBasketProvider.');
  return context;
}

export function DonationBasketButton() {
  const { items, isOpen, openBasket } = useDonationBasket();
  return (
    <button
      className="header-basket"
      type="button"
      aria-label={`Donation basket, ${items.length} ${items.length === 1 ? 'item' : 'items'}`}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      onClick={openBasket}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 4h2l2.1 11.1a2 2 0 0 0 2 1.6h8.4a2 2 0 0 0 2-1.6L21 8H6M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm8 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" />
      </svg>
      <span className="header-basket-count">{items.length}</span>
    </button>
  );
}

function DonationBasketDrawer() {
  const {
    items,
    isOpen,
    isReady,
    storageError,
    removeItem,
    clearBasket,
    closeBasket,
  } = useDonationBasket();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [giftAid, setGiftAid] = useState(false);
  const [houseNumberName, setHouseNumberName] = useState('');
  const [postcode, setPostcode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [preparedBasket, setPreparedBasket] = useState<{ signature: string; id: string } | null>(null);
  const frequency = items[0]?.frequency || 'one-off';
  const total = items.reduce((sum, item) => sum + item.amount, 0);
  const checkoutSignature = JSON.stringify({
    items: items.map(({ appealSlug, amount, type, frequency: itemFrequency }) => ({
      appealSlug,
      amount,
      type,
      frequency: itemFrequency,
    })),
    name,
    email,
    phone,
    giftAid,
    houseNumberName,
    postcode,
  });

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeBasket();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closeBasket]);

  async function submitCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const website = String(new FormData(event.currentTarget).get('website') || '');
    setError('');
    setBusy(true);
    try {
      let basketId = preparedBasket?.signature === checkoutSignature ? preparedBasket.id : '';
      if (!basketId) {
        const basketResponse = await fetch('/api/donations/basket', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            donor: { name, email, phone },
            frequency,
            items: items.map((item) => ({
              appeal: item.appealSlug,
              amount: item.amount,
              type: item.type,
            })),
            giftAid,
            giftAidConsent: giftAid,
            houseNumberName,
            postcode,
            website,
          }),
        });
        const basketBody: unknown = await basketResponse.json().catch(() => null);
        if (!basketResponse.ok || !isRecord(basketBody) || typeof basketBody.basketId !== 'string') {
          throw new Error(responseMessage(basketBody, 'Could not create your donation basket.'));
        }
        basketId = basketBody.basketId;
        setPreparedBasket({ signature: checkoutSignature, id: basketId });
      }

      const checkoutResponse = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ basketId, website }),
      });
      const checkoutBody: unknown = await checkoutResponse.json().catch(() => null);
      if (!checkoutResponse.ok || !isRecord(checkoutBody) || typeof checkoutBody.url !== 'string') {
        throw new Error(responseMessage(checkoutBody, 'Could not start secure checkout.'));
      }
      window.location.assign(checkoutBody.url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not start secure checkout. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  if (!isOpen) return null;

  return (
    <div className="donation-basket-layer">
      <button className="donation-basket-backdrop" type="button" aria-label="Close donation basket" onClick={closeBasket} />
      <aside className="donation-basket-drawer" role="dialog" aria-modal="true" aria-labelledby="donation-basket-title">
        <header className="donation-basket-header">
          <h2 id="donation-basket-title">Donation Basket</h2>
          <button type="button" aria-label="Close donation basket" onClick={closeBasket}>×</button>
        </header>

        {!isReady ? (
          <p className="donation-basket-empty">Loading your basket…</p>
        ) : items.length === 0 ? (
          <div className="donation-basket-empty">
            {storageError && <p className="donation-basket-error" role="alert">{storageError}</p>}
            <p>Your cart is empty</p>
            <Link className="btn" href="/donate" onClick={closeBasket}>Make another donation</Link>
          </div>
        ) : (
          <form className="donation-basket-content" onSubmit={submitCheckout}>
            <div className="form-honeypot" aria-hidden="true">
              <label htmlFor="basket-website">Leave this field empty</label>
              <input id="basket-website" name="website" type="text" autoComplete="off" tabIndex={-1} />
            </div>
            {storageError && <p className="donation-basket-error" role="alert">{storageError}</p>}
            <ul className="donation-basket-items">
              {items.map((item) => (
                <li key={item.id}>
                  <div>
                    <strong>{item.appealTitle}</strong>
                    <span>{item.type} · {item.frequency === 'monthly' ? 'Monthly' : 'One-off'}</span>
                  </div>
                  <div className="donation-basket-item-price">
                    <strong>{formatCurrency(item.amount)}</strong>
                    <button type="button" onClick={() => removeItem(item.id)}>Remove</button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="donation-basket-total">
              <span>Total{frequency === 'monthly' ? ' per month' : ''}</span>
              <strong>{formatCurrency(total)}</strong>
            </div>

            <h3>Donor details</h3>
            <label htmlFor="basket-name">Full name</label>
            <input id="basket-name" type="text" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required />
            <label htmlFor="basket-email">Email address</label>
            <input id="basket-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
            <label htmlFor="basket-phone">Phone number (optional)</label>
            <input id="basket-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" />
            <label className="donation-basket-gift-aid">
              <input type="checkbox" checked={giftAid} onChange={(event) => setGiftAid(event.target.checked)} />
              I’m a UK taxpayer. Add Gift Aid so Aghosh UK can claim an extra 25p for every £1 I give, at no cost to me.
            </label>
            {giftAid && (
              <>
                <label htmlFor="basket-address">House number or name</label>
                <input id="basket-address" type="text" value={houseNumberName} onChange={(event) => setHouseNumberName(event.target.value)} autoComplete="address-line1" required />
                <label htmlFor="basket-postcode">Postcode</label>
                <input id="basket-postcode" type="text" value={postcode} onChange={(event) => setPostcode(event.target.value)} autoComplete="postal-code" required />
              </>
            )}
            {error && <p className="donation-basket-error" role="alert">{error}</p>}
            <button className="btn donation-basket-checkout" type="submit" disabled={busy || items.length === 0}>
              {busy ? 'Please wait…' : `Continue to secure checkout · ${formatCurrency(total)}`}
            </button>
            <div className="donation-basket-actions">
              <Link href="/donate" onClick={closeBasket}>Add another donation</Link>
              <button type="button" onClick={() => { clearBasket(); setPreparedBasket(null); }}>Empty basket</button>
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}
