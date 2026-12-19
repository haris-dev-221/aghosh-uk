import type { PayloadEmailAdapter, SendEmailOptions } from 'payload';

function getRecipients(value: SendEmailOptions['to']): string[] {
  const recipients = Array.isArray(value) ? value : value ? [value] : [];
  return recipients.map((recipient) => {
    if (typeof recipient === 'string') return recipient;
    if (typeof recipient.address === 'string') return recipient.address;
    throw new Error('Email recipient is missing an address.');
  });
}

export const resendEmailAdapter: PayloadEmailAdapter = () => ({
  name: 'resend',
  defaultFromAddress: process.env.DONATION_FROM_EMAIL?.trim() || '',
  defaultFromName: 'Aghosh UK',
  async sendEmail(message) {
    const apiKey = process.env.RESEND_API_KEY?.trim();
    const from = process.env.DONATION_FROM_EMAIL?.trim();
    const to = getRecipients(message.to);
    if (!apiKey || !from) {
      throw new Error('Customer account emails require RESEND_API_KEY and DONATION_FROM_EMAIL.');
    }
    if (to.length === 0 || !message.subject) {
      throw new Error('Customer account email is missing a recipient or subject.');
    }

    const html = typeof message.html === 'string' ? message.html : undefined;
    const text = typeof message.text === 'string' ? message.text : undefined;
    if (!html && !text) throw new Error('Customer account email has no message body.');

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to, subject: message.subject, html, text }),
    });
    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`Resend rejected an account email (${response.status}): ${detail}`);
    }
    return response.json();
  },
});
