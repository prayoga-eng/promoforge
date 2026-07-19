'use client';

import { FormEvent, useMemo, useState } from 'react';

type FormState = {
  businessName: string;
  businessCategory: string;
  productOrService: string;
  targetCustomers: string;
  promotionalOffer: string;
  contactNumber: string;
  tone: string;
  language: 'English' | 'Indonesian';
};

type PromoResult = {
  posterHeadline: string;
  shortPromotionalCopy: string;
  socialMediaCaption: string;
  whatsappPromotionalMessage: string;
  callToAction: string;
  visualDesignBrief: string;
};

const sample: FormState = {
  businessName: 'Kopi Senja Corner',
  businessCategory: 'Neighborhood cafe',
  productOrService: 'Iced palm sugar latte and pastry bundle',
  targetCustomers: 'students, remote workers, and young professionals nearby',
  promotionalOffer: 'Buy 1 latte, get 50% off any pastry before 11 AM',
  contactNumber: '+62 812-3456-7890',
  tone: 'Warm, friendly, and energetic',
  language: 'English',
};

const empty: FormState = {
  businessName: '',
  businessCategory: '',
  productOrService: '',
  targetCustomers: '',
  promotionalOffer: '',
  contactNumber: '',
  tone: 'Friendly and professional',
  language: 'English',
};

const resultLabels: Record<keyof PromoResult, string> = {
  posterHeadline: 'Poster headline',
  shortPromotionalCopy: 'Short promotional copy',
  socialMediaCaption: 'Social media caption',
  whatsappPromotionalMessage: 'WhatsApp promotional message',
  callToAction: 'Call to action',
  visualDesignBrief: 'Visual design brief',
};

export default function Home() {
  const [form, setForm] = useState<FormState>(sample);
  const [result, setResult] = useState<PromoResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');
  const [copied, setCopied] = useState('');

  const missingFields = useMemo(
    () => Object.entries(form).filter(([, value]) => !String(value).trim()).map(([key]) => key),
    [form],
  );

  function update<K extends keyof FormState>(name: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setWarning('');
    setCopied('');

    if (missingFields.length > 0) {
      setError('Please complete every field before generating content.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const payload = await response.json();

      if (!response.ok) throw new Error(payload.error || 'Unable to generate content.');

      setResult(payload.result);
      setWarning(payload.warning || '');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to generate content.');
    } finally {
      setLoading(false);
    }
  }

  async function copy(label: string, value: string) {
    await navigator.clipboard.writeText(value);
    setCopied(label);
    window.setTimeout(() => setCopied(''), 1600);
  }

  return (
    <main className="shell">
      <section className="hero">
        <span className="badge">⚒️ PromoForge MVP</span>
        <h1>Forge polished promos in minutes.</h1>
        <p>
          A mobile-first AI workspace for small businesses to draft original posters, captions,
          WhatsApp blasts, calls to action, and visual briefs without exposing server secrets.
        </p>
      </section>

      <section className="grid">
        <form className="panel" onSubmit={generate} noValidate>
          <div className="form-grid">
            <label>
              Business name
              <input value={form.businessName} onChange={(event) => update('businessName', event.target.value)} required />
            </label>
            <label>
              Business category
              <input value={form.businessCategory} onChange={(event) => update('businessCategory', event.target.value)} required />
            </label>
            <label className="wide">
              Product or service
              <input value={form.productOrService} onChange={(event) => update('productOrService', event.target.value)} required />
            </label>
            <label className="wide">
              Target customers
              <textarea value={form.targetCustomers} onChange={(event) => update('targetCustomers', event.target.value)} required />
            </label>
            <label className="wide">
              Promotional offer
              <textarea value={form.promotionalOffer} onChange={(event) => update('promotionalOffer', event.target.value)} required />
            </label>
            <label>
              Contact or WhatsApp number
              <input value={form.contactNumber} onChange={(event) => update('contactNumber', event.target.value)} required />
            </label>
            <label>
              Promotional tone
              <input value={form.tone} onChange={(event) => update('tone', event.target.value)} required />
            </label>
            <label>
              Output language
              <select value={form.language} onChange={(event) => update('language', event.target.value as FormState['language'])}>
                <option>English</option>
                <option>Indonesian</option>
              </select>
            </label>
          </div>

          <div className="actions">
            <button className="primary" disabled={loading} type="submit">
              {loading ? 'Generating…' : 'Generate promotion'}
            </button>
            <button className="secondary" type="button" onClick={() => setForm(form.businessName ? empty : sample)}>
              {form.businessName ? 'Clear form' : 'Use sample'}
            </button>
          </div>
          {error && <p className="error">{error}</p>}
          {warning && <p className="error">{warning}</p>}
          <p className="fineprint">
            PromoForge asks for original, non-infringing content and avoids copyrighted images,
            third-party trademarks, and copyrighted music in generated design guidance.
          </p>
        </form>

        <section className="panel">
          <div className="results-head">
            <h2>Generated results</h2>
            {copied && <span className="toast">Copied {copied}</span>}
          </div>
          {!result ? (
            <div className="empty">
              <div>
                <strong>Your promo kit will appear here.</strong>
                <p>Start with the sample data or enter your own business details.</p>
              </div>
            </div>
          ) : (
            <div className="result-list">
              {(Object.entries(result) as Array<[keyof PromoResult, string]>).map(([key, value]) => (
                <article className="result" key={key}>
                  <div className="result-title">
                    <h3>{resultLabels[key]}</h3>
                    <button className="copy" type="button" onClick={() => copy(resultLabels[key], value)}>
                      Copy
                    </button>
                  </div>
                  <p>{value}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
