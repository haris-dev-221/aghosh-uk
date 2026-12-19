'use client';
import { useState } from 'react';
export default function ContactForm() {
  const [s, setS] = useState({ name: '', email: '', message: '', website: '' });
  const [msg, setMsg] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(s) });
    const d = await r.json();
    setMsg(d.ok ? 'Thank you. We will be in touch soon.' : d.error);
    if (d.ok) setS({ name: '', email: '', message: '', website: '' });
  }
  return (
    <form className="box" onSubmit={submit}>
      <div className="form-honeypot" aria-hidden="true">
        <label className="l" htmlFor="contact-website">Leave this field empty</label>
        <input id="contact-website" name="website" type="text" autoComplete="off" tabIndex={-1} value={s.website} onChange={(e) => setS({ ...s, website: e.target.value })} />
      </div>
      <label className="l" htmlFor="cn">Name</label><input id="cn" type="text" required value={s.name} onChange={(e) => setS({ ...s, name: e.target.value })} />
      <label className="l" htmlFor="ce">Email</label><input id="ce" type="email" required value={s.email} onChange={(e) => setS({ ...s, email: e.target.value })} />
      <label className="l" htmlFor="cm">Message</label><textarea id="cm" rows={5} required value={s.message} onChange={(e) => setS({ ...s, message: e.target.value })} />
      {msg && <p role="status">{msg}</p>}
      <button className="btn" style={{ marginTop: 14 }} type="submit">Send message</button>
    </form>
  );
}
