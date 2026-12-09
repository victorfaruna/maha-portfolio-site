'use client';

import { useActionState, useId, useState } from 'react';
import { Send } from 'lucide-react';
import { submitContactMessage } from '@/app/actions/contact';
import { CONTACT_LIMITS, type ContactMessage } from '@/lib/contact';

const emptyMessage: ContactMessage = { firstName: '', lastName: '', email: '', message: '' };
type ContactResult = Awaited<ReturnType<typeof submitContactMessage>>;
const labelClass = 'text-xs uppercase tracking-widest text-foreground/50 group-focus-within:text-brand-navy transition-colors';
const inputClass = 'w-full bg-transparent border-b border-border py-2 text-base placeholder:text-foreground/30 focus:outline-none focus:border-brand-navy transition-colors text-foreground';

export function ContactForm() {
  const id = useId();
  const [values, setValues] = useState(emptyMessage);
  const [result, action, pending] = useActionState<ContactResult, FormData>(async (previous, data) => {
    try {
      const result = await submitContactMessage(previous, data);
      if (result.status === 'sent') setValues(emptyMessage);
      return result;
    } catch {
      return { status: 'error', message: 'The connection was interrupted. Please try again or use the email address shown here.' };
    }
  }, { status: 'idle', message: '' });

  function field(name: keyof ContactMessage) {
    return {
      id: id + '-' + name,
      name,
      maxLength: CONTACT_LIMITS[name],
      value: values[name],
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { value } = event.currentTarget;
        setValues(current => ({ ...current, [name]: value }));
      },
      required: true,
    };
  }

  return (
    <form action={action} className="space-y-5">
      <fieldset disabled={pending} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2 group">
            <label className={labelClass} htmlFor={id + '-firstName'}>First Name</label>
            <input {...field('firstName')} type="text" autoComplete="given-name" placeholder="Jane" className={inputClass} />
          </div>
          <div className="space-y-2 group">
            <label className={labelClass} htmlFor={id + '-lastName'}>Last Name</label>
            <input {...field('lastName')} type="text" autoComplete="family-name" placeholder="Doe" className={inputClass} />
          </div>
        </div>
        <div className="space-y-2 group">
          <label className={labelClass} htmlFor={id + '-email'}>Email Address</label>
          <input {...field('email')} type="email" autoComplete="email" placeholder="jane@example.com" className={inputClass} />
        </div>
        <div className="space-y-2 group">
          <label className={labelClass} htmlFor={id + '-message'}>Message</label>
          <textarea {...field('message')} rows={3} placeholder="How can we collaborate?" className={inputClass + ' resize-y'} />
        </div>
        <div hidden>
          <label htmlFor={id + '-website'}>Website</label>
          <input id={id + '-website'} name="website" autoComplete="off" tabIndex={-1} />
        </div>
        <button type="submit" className="w-full sm:w-fit text-xs px-7 py-3 mt-2 bg-brand-navy text-white font-semibold uppercase tracking-widest hover:bg-brand-navy/90 transition-all duration-300 flex items-center justify-center gap-3 group rounded-lg disabled:opacity-70">
          {pending ? 'Sending…' : 'Send Message'}
          <Send aria-hidden="true" className="w-4 h-4 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </fieldset>
      {result.status === 'sent' && <p role="status" className="text-sm text-brand-navy">{result.message}</p>}
      {result.status === 'error' && <p role="alert" className="text-sm text-red-700">{result.message}</p>}
    </form>
  );
}
