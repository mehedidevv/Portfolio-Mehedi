import { useState, type FormEvent } from 'react';
import { profile } from '@/data/portfolio';

export type Status = { type: 'idle' | 'sending' } | { type: 'success' | 'error'; message: string };

export function useContactForm() {
  const [status, setStatus] = useState<Status>({ type: 'idle' });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.type === 'sending') return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(
      [...new FormData(form)].map(([key, value]) => [key, String(value).trim()]),
    ) as Record<'name' | 'email' | 'subject' | 'message', string>;

    if (Object.values(fields).some((value) => !value)) {
      setStatus({ type: 'error', message: 'Please fill in every field.' });
      return;
    }

    setStatus({ type: 'sending' });
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: profile.web3FormsAccessKey, ...fields, from_name: `${fields.name} (Portfolio Contact Form)` }),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) {
        setStatus({ type: 'error', message: `Server returned code ${response.status}. Please try again later.` });
        return;
      }
      const data: { success?: boolean; message?: string } = await response.json();
      if (!data.success) {
        setStatus({ type: 'error', message: data.message ?? 'Unable to send message. Please try again.' });
        return;
      }
      form.reset();
      setStatus({ type: 'success', message: 'Thank you! Your message has been sent successfully.' });
    } catch {
      setStatus({ type: 'error', message: 'Unable to connect to the server. Please check your internet connection.' });
    }
  }

  return { status, submit };
}
