'use client';
import { useEffect, useId, useState, type FormEvent } from 'react';
import { appeals as fallbackAppeals } from '@/data/appeals';
import { donationTypes } from '@/data/site';
import { useDonationBasket, type BasketDonation, type BasketFrequency } from '@/components/DonationBasket';

type DonationOption = { label: string; amount: number };
type PublicAppeal = {
  slug: string;
  title: string;
  donationOptions: DonationOption[];
  allowCustomAmount: boolean;
  allowMonthly: boolean;
  donationTypes: string[];
};
type ExtraItem = { appeal: string; amount: string; type: string };

function isPublicAppeal(value: unknown): value is PublicAppeal {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return typeof record.slug === 'string'
    && typeof record.title === 'string'
    && Array.isArray(record.donationOptions)
    && typeof record.allowCustomAmount === 'boolean'
    && typeof record.allowMonthly === 'boolean'
    && Array.isArray(record.donationTypes);
}

function donationTypeValue(label: string): string {
  if (label === 'Zakat') return 'zakat';
  if (label === 'Sadaqah') return 'sadaqah';
  return 'general';
}

export default function DonationWidget({
  defaultAppeal,
  presets = [10, 20, 30, 50, 100],
  title = 'Give today',
  compact = false,
  showAppealSelector = false,
  cmsPresetAmounts,
  hideDonationType = false,
  alwaysShowFrequencyOptions = false,
  submitLabel,
}: {
  defaultAppeal?: string;
  presets?: number[];
  title?: string;
  compact?: boolean;
  showAppealSelector?: boolean;
  cmsPresetAmounts?: number[];
  hideDonationType?: boolean;
  alwaysShowFrequencyOptions?: boolean;
  submitLabel?: string;
}) {
  const idPrefix = useId().replace(/:/g, '');
  const defaultSlug = fallbackAppeals.find(
    (item) => item.slug === defaultAppeal || item.title === defaultAppeal,
  )?.slug || fallbackAppeals[0].slug;
  const [availableAppeals, setAvailableAppeals] = useState<PublicAppeal[]>([]);
  const [appealsLoaded, setAppealsLoaded] = useState(false);
  const [appeal, setAppeal] = useState(defaultSlug);
  const [frequency, setFrequency] = useState<BasketFrequency>('one-off');
  const [amount, setAmount] = useState(String(
    cmsPresetAmounts ? cmsPresetAmounts[0] ?? '' : presets.includes(30) ? 30 : presets[0],
  ));
  const [customAmount, setCustomAmount] = useState('');
  const [type, setType] = useState(compact ? 'Zakat' : 'Sadaqah');
  const [additionalItems, setAdditionalItems] = useState<ExtraItem[]>([]);
  const [error, setError] = useState('');
  const { addItems, isReady } = useDonationBasket();

  useEffect(() => {
    let active = true;
    fetch('/api/appeals', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Appeals could not be loaded.');
        const result: unknown = await response.json();
        if (!Array.isArray(result)) throw new Error('Appeals response was invalid.');
        const publishedAppeals = result.filter(isPublicAppeal);
        if (publishedAppeals.length === 0) throw new Error('There are no published appeals.');
        if (!active) return;

        const selected = publishedAppeals.find(
          (item) => item.slug === defaultAppeal || item.title === defaultAppeal,
        ) || publishedAppeals[0];
        setAvailableAppeals(publishedAppeals);
        setAppeal(selected.slug);
        const preferredType = compact ? 'Zakat' : 'Sadaqah';
        const firstType = [preferredType, ...donationTypes].find((label) =>
          !selected.donationTypes.length || selected.donationTypes.includes(donationTypeValue(label)),
        );
        if (firstType) setType(firstType);
        const selectedPresets = selected.allowCustomAmount === false
          ? selected.donationOptions.map((option) => option.amount)
          : cmsPresetAmounts?.length
            ? cmsPresetAmounts
            : selected.donationOptions.map((option) => option.amount);
        setAmount(String(selectedPresets[0] ?? ''));
        setError('');
      })
      .catch(() => {
        if (active) setError('Donation appeals could not be loaded. Please try again later.');
      })
      .finally(() => {
        if (active) setAppealsLoaded(true);
      });
    return () => { active = false; };
  }, [cmsPresetAmounts, defaultAppeal]);

  const selectedAppeal = availableAppeals.find((item) => item.slug === appeal);
  const currentOptions = selectedAppeal?.donationOptions || [];
  const currentPresets = selectedAppeal?.allowCustomAmount === false
    ? currentOptions.map((option) => option.amount)
    : cmsPresetAmounts?.length
      ? cmsPresetAmounts
      : currentOptions.length
        ? currentOptions.map((option) => option.amount)
        : cmsPresetAmounts !== undefined
          ? []
          : presets;
  const currentTypes = donationTypes.filter((label) =>
    !selectedAppeal?.donationTypes.length
    || selectedAppeal.donationTypes.includes(donationTypeValue(label)),
  );
  const monthlyAllowed = Boolean(
    selectedAppeal?.allowMonthly
    && additionalItems.every((item) => availableAppeals.find((candidate) => candidate.slug === item.appeal)?.allowMonthly),
  );
  const amountsConfigured = Boolean(
    (selectedAppeal?.allowCustomAmount !== false || currentPresets.length > 0)
    && additionalItems.every((item) => {
      const selected = availableAppeals.find((candidate) => candidate.slug === item.appeal);
      return selected?.allowCustomAmount !== false || (selected.donationOptions?.length || 0) > 0;
    }),
  );
  const currentAmount = customAmount || amount;
  const total = [currentAmount, ...additionalItems.map((item) => item.amount)]
    .reduce((sum, value) => sum + (Number(value) || 0), 0);

  useEffect(() => {
    if (frequency === 'monthly' && !monthlyAllowed) setFrequency('one-off');
  }, [frequency, monthlyAllowed]);

  function getPresets(slug: string): number[] {
    const selected = availableAppeals.find((item) => item.slug === slug);
    const options = selected?.donationOptions || [];
    if (selected?.allowCustomAmount === false) return options.map((option) => option.amount);
    if (cmsPresetAmounts?.length) return cmsPresetAmounts;
    if (options.length > 0) return options.map((option) => option.amount);
    if (cmsPresetAmounts !== undefined) return [];
    return slug === defaultSlug ? presets : [10, 20, 30, 50, 100];
  }

  function getTypes(slug: string): string[] {
    const selected = availableAppeals.find((item) => item.slug === slug);
    return donationTypes.filter((label) =>
      !selected?.donationTypes.length
      || selected.donationTypes.includes(donationTypeValue(label)),
    );
  }

  function chooseAppeal(slug: string) {
    setAppeal(slug);
    setCustomAmount('');
    setAmount(String(getPresets(slug)[0] || ''));
    const allowedTypes = getTypes(slug);
    if (allowedTypes[0]) setType(allowedTypes[0]);
  }

  function chooseAdditionalAppeal(index: number, slug: string) {
    const allowedTypes = getTypes(slug);
    updateAdditionalItem(index, {
      appeal: slug,
      amount: String(getPresets(slug)[0] || 10),
      ...(allowedTypes[0] ? { type: allowedTypes[0] } : {}),
    });
  }

  function addToBasket(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (!selectedAppeal || !amountsConfigured) {
      setError('Choose an available appeal and donation amount first.');
      return;
    }

    const donations: BasketDonation[] = [
      {
        appealSlug: selectedAppeal.slug,
        appealTitle: selectedAppeal.title,
        amount: Number(currentAmount),
        type,
        frequency,
      },
      ...additionalItems.map((item) => {
        const selected = availableAppeals.find((candidate) => candidate.slug === item.appeal);
        return {
          appealSlug: item.appeal,
          appealTitle: selected?.title || '',
          amount: Number(item.amount),
          type: item.type,
          frequency,
        };
      }),
    ];
    if (donations.some((item) => (
      !item.appealTitle
      || !Number.isFinite(item.amount)
      || item.amount < 1
      || item.amount > 10000
      || !Number.isInteger(item.amount * 100)
    ))) {
      setError('Check that each donation amount is between £1 and £10,000, with no more than two decimal places.');
      return;
    }

    const basketError = addItems(donations);
    if (basketError) setError(basketError);
  }

  function addItem() {
    const firstAppeal = availableAppeals[0];
    if (!firstAppeal) return;
    const allowedTypes = getTypes(firstAppeal.slug);
    setAdditionalItems((items) => [
      ...items,
      {
        appeal: firstAppeal.slug,
        amount: String(getPresets(firstAppeal.slug)[0] || 10),
        type: allowedTypes[0] || 'Sadaqah',
      },
    ]);
  }

  function updateAdditionalItem(index: number, patch: Partial<ExtraItem>) {
    setAdditionalItems((items) => items.map((item, current) =>
      current === index ? { ...item, ...patch } : item,
    ));
  }

  function renderDonationTypeOptions(types: string[]) {
    return types.map((donationType) => (
      <option key={donationType} value={donationType}>{donationType}</option>
    ));
  }

  return (
    <form className={`box${compact ? ' quick-donate' : ''}`} onSubmit={addToBasket} aria-label="Donate">
      <h2>{title}</h2>
      {(!compact || showAppealSelector) && <>
        <label className="l" htmlFor={`${idPrefix}-appeal`}>Appeal</label>
        <select id={`${idPrefix}-appeal`} value={appeal} onChange={(event) => chooseAppeal(event.target.value)} disabled={!appealsLoaded}>
          {availableAppeals.map((item) => <option key={item.slug} value={item.slug}>{item.title}</option>)}
        </select>
      </>}
      <span className={compact ? 'sr-only' : 'l'}>Frequency</span>
      <div className="row seg">
        <label className="chip">
          <input type="radio" name="frequency" checked={frequency === 'one-off'} onChange={() => setFrequency('one-off')} />
          <span>One-off</span>
        </label>
        {(monthlyAllowed || alwaysShowFrequencyOptions) && (
          <label className="chip">
            <input type="radio" name="frequency" checked={frequency === 'monthly'} onChange={() => setFrequency('monthly')} disabled={!monthlyAllowed} />
            <span>Monthly</span>
          </label>
        )}
      </div>
      {!compact && <span className="l">Amount</span>}
      <div className="row amount-options">
        {currentPresets.map((preset) => {
          const option = (cmsPresetAmounts === undefined || selectedAppeal?.allowCustomAmount === false)
            ? currentOptions.find((item) => item.amount === preset)
            : undefined;
          return (
            <label className="chip" key={preset}>
              <input
                type="radio"
                name="amount"
                checked={!customAmount && amount === String(preset)}
                onChange={() => { setAmount(String(preset)); setCustomAmount(''); }}
              />
              <span>£{preset}{option?.label ? ` ${option.label}` : ''}</span>
            </label>
          );
        })}
      </div>
      {selectedAppeal?.allowCustomAmount !== false && <>
        <label className={compact ? 'sr-only' : 'l'} htmlFor={`${idPrefix}-amount`}>Or enter another amount (£)</label>
        <input
          id={`${idPrefix}-amount`}
          type="number"
          min={1}
          max={10000}
          step="0.01"
          inputMode="decimal"
          placeholder={compact ? 'Or enter a custom amount' : undefined}
          value={customAmount}
          onChange={(event) => setCustomAmount(event.target.value)}
        />
      </>}
      {compact && !hideDonationType ? <>
        <label className="sr-only" htmlFor={`${idPrefix}-donation-type`}>Donation type</label>
        <select id={`${idPrefix}-donation-type`} value={type} onChange={(event) => setType(event.target.value)}>
          {renderDonationTypeOptions(currentTypes)}
        </select>
      </> : !compact && <>
        <span className="l">Donation type</span>
        <div className="row">
          {currentTypes.map((donationType) => (
            <label className="chip" key={donationType}>
              <input
                type="radio"
                name="donation-type"
                checked={type === donationType}
                onChange={() => setType(donationType)}
              />
              <span>{donationType}</span>
            </label>
          ))}
        </div>
      </>}

      {additionalItems.map((item, index) => {
        const extraAppeal = availableAppeals.find((candidate) => candidate.slug === item.appeal);
        const extraOptions = extraAppeal?.donationOptions || [];
        const extraPresets = getPresets(item.appeal);
        const extraTypes = getTypes(item.appeal);
        return (
          <fieldset className="donation-basket-item" key={`${item.appeal}-${index}`}>
            <legend>Additional donation {index + 1}</legend>
            <label className="l" htmlFor={`${idPrefix}-extra-appeal-${index}`}>Appeal</label>
            <select
              id={`${idPrefix}-extra-appeal-${index}`}
              value={item.appeal}
              onChange={(event) => chooseAdditionalAppeal(index, event.target.value)}
            >
              {availableAppeals.map((appealItem) => (
                <option key={appealItem.slug} value={appealItem.slug}>{appealItem.title}</option>
              ))}
            </select>
            <label className="l" htmlFor={`${idPrefix}-extra-amount-${index}`}>Amount (£)</label>
            {extraAppeal?.allowCustomAmount !== false ? (
              <input
                id={`${idPrefix}-extra-amount-${index}`}
                type="number"
                min={1}
                max={10000}
                step="0.01"
                value={item.amount}
                onChange={(event) => updateAdditionalItem(index, { amount: event.target.value })}
              />
            ) : (
              <select
                id={`${idPrefix}-extra-amount-${index}`}
                value={item.amount}
                onChange={(event) => updateAdditionalItem(index, { amount: event.target.value })}
              >
                {extraPresets.length === 0 && <option value="">No preset amounts configured</option>}
                {extraPresets.map((preset) => {
                  const option = extraOptions.find((candidate) => candidate.amount === preset);
                  return <option key={preset} value={preset}>£{preset}{option?.label ? ` ${option.label}` : ''}</option>;
                })}
              </select>
            )}
            <label className="l" htmlFor={`${idPrefix}-extra-type-${index}`}>Donation type</label>
            <select
              id={`${idPrefix}-extra-type-${index}`}
              value={item.type}
              onChange={(event) => updateAdditionalItem(index, { type: event.target.value })}
            >
              {renderDonationTypeOptions(extraTypes)}
            </select>
            <button
              className="btn"
              type="button"
              onClick={() => setAdditionalItems((items) => items.filter((_, current) => current !== index))}
            >
              Remove this donation
            </button>
          </fieldset>
        );
      })}
      {!compact && (
        <button className="btn" type="button" onClick={addItem} disabled={!appealsLoaded || additionalItems.length >= 9}>
          Add another appeal
        </button>
      )}

      {error && <p className="err" role="alert">{error}</p>}
      <button className="btn full" disabled={!isReady || !appealsLoaded || !selectedAppeal || !amountsConfigured} type="submit">
        {submitLabel || (compact ? 'Give now' : `Add £${total.toFixed(2)}${frequency === 'monthly' ? ' monthly' : ''} to basket`)}
      </button>
    </form>
  );
}
