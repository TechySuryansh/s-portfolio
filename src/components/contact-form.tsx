'use client';

import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { email } from '@/data/portfolio';

type Fields = { name: string; email: string; message: string };

export function ContactForm() {
  const [errors, setErrors] = useState<Partial<Fields>>({});
  const [draft, setDraft] = useState('');

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const values = {
      name: String(data.get('name') ?? '').trim(),
      email: String(data.get('email') ?? '').trim(),
      message: String(data.get('message') ?? '').trim(),
    };
    const next: Partial<Fields> = {};
    if (values.name.length < 2) next.name = 'Please enter at least 2 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) next.email = 'Please enter a valid email address.';
    if (values.message.length < 20) next.message = 'Please write at least 20 characters.';
    setErrors(next);

    const first = Object.keys(next)[0];
    if (first) {
      setDraft('');
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    const subject = encodeURIComponent(`Portfolio enquiry from ${values.name}`);
    const body = encodeURIComponent(`Name: ${values.name}\nEmail: ${values.email}\n\n${values.message}`);
    setDraft(`mailto:${email}?subject=${subject}&body=${body}`);
  }

  return <form className="contact-form" onSubmit={submit} noValidate onChange={() => setDraft('')}>
    <div className="form-row">
      {(['name', 'email'] as const).map(field => <div className="field" key={field}>
        <label htmlFor={field}>{field === 'name' ? 'Your name' : 'Email address'}</label>
        <input id={field} name={field} type={field === 'email' ? 'email' : 'text'} autoComplete={field}
          maxLength={field === 'name' ? 100 : 254} required aria-invalid={!!errors[field]} aria-describedby={errors[field] ? `${field}-error` : undefined}/>
        {errors[field] && <p className="field-error" id={`${field}-error`}>{errors[field]}</p>}
      </div>)}
    </div>
    <div className="field">
      <label htmlFor="message">What do you have in mind?</label>
      <textarea id="message" name="message" rows={4} maxLength={3000} placeholder="An opportunity, an idea, or just a hello…" required
        aria-invalid={!!errors.message} aria-describedby={errors.message ? 'message-error' : undefined}/>
      {errors.message && <p className="field-error" id="message-error">{errors.message}</p>}
    </div>
    <div className="form-bottom">
      <p>Prepare a draft to send from your email app.</p>
      <button className="button primary" type="submit">Prepare email <ArrowUpRight size={16}/></button>
    </div>
    {draft && <div className="form-success" role="status"><Check size={18}/><div>Draft ready.<a href={draft}>Open in your email app <ArrowUpRight size={14}/></a></div></div>}
  </form>;
}
