import React from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { WEB3FORMS_ACCESS_KEY } from '../profile';

const EMPTY = { name: '', email: '', subject: '', message: '', company: '' };
const inputClass =
  'mt-2 w-full border border-line bg-panel px-4 py-3 text-ink placeholder:text-muted focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal';

export default function Contact({
  formKey = WEB3FORMS_ACCESS_KEY,
  fetchImpl = (...args) => fetch(...args),
}) {
  const [form, setForm] = React.useState(EMPTY);
  const [status, setStatus] = React.useState('idle'); // idle | sending | sent | error

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (form.company) return; // honeypot: bots fill hidden fields
    setStatus('sending');
    try {
      const response = await fetchImpl('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_key: formKey,
          subject: form.subject || `Website message from ${form.name}`,
          from_name: 'Portfolio contact form',
          name: form.name,
          email: form.email,
          message: form.message,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.message || `Request failed: ${response.status}`);
      setStatus('sent');
      setForm(EMPTY);
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="grid gap-12 py-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <header>
        <p className="text-xs font-bold uppercase text-teal">Contact</p>
        <h1 className="mt-3 text-4xl font-bold text-ink sm:text-5xl">Let’s talk.</h1>
        <p className="mt-5 max-w-md text-lg leading-8 text-muted">
          For software engineering opportunities, collaborations, or technical conversations, send a message
          and I’ll get back to you.
        </p>
      </header>

      {status === 'sent' ? (
        <div role="status" className="flex items-start gap-3 border border-teal bg-panel p-6">
          <CheckCircle2 className="mt-1 shrink-0 text-teal" size={22} aria-hidden="true" />
          <div>
            <p className="text-lg font-bold text-ink">Message sent. Thanks for reaching out!</p>
            <button
              type="button"
              onClick={() => setStatus('idle')}
              className="mt-3 text-sm font-bold text-teal"
            >
              Send another message
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="grid gap-5" aria-label="Contact form">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-bold text-ink">
              Name
              <input
                name="name"
                required
                autoComplete="name"
                value={form.name}
                onChange={update}
                className={inputClass}
              />
            </label>
            <label className="block text-sm font-bold text-ink">
              Email
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={update}
                className={inputClass}
              />
            </label>
          </div>
          <label className="block text-sm font-bold text-ink">
            Subject
            <input name="subject" value={form.subject} onChange={update} className={inputClass} />
          </label>
          <label className="block text-sm font-bold text-ink">
            Message
            <textarea
              name="message"
              required
              rows={7}
              value={form.message}
              onChange={update}
              className={inputClass}
            />
          </label>
          <label className="hidden" aria-hidden="true">
            Company
            <input name="company" tabIndex={-1} autoComplete="off" value={form.company} onChange={update} />
          </label>
          {status === 'error' && (
            <p role="alert" className="text-sm text-accent">
              Something went wrong sending your message. Please try again in a moment.
            </p>
          )}
          <button
            type="submit"
            disabled={status === 'sending'}
            className="inline-flex items-center justify-center gap-2 justify-self-start bg-teal px-6 py-3 font-bold text-paper disabled:opacity-60"
          >
            <Send size={18} aria-hidden="true" /> {status === 'sending' ? 'Sending…' : 'Send message'}
          </button>
        </form>
      )}
    </div>
  );
}
