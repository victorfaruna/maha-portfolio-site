'use server';

import { readContactForm } from '@/lib/contact';
import { storeContactMessage } from '@/lib/contact-storage';

type ContactResult = { status: 'idle' | 'sent' | 'error'; message: string };
const sent: ContactResult = { status: 'sent', message: 'Your message has been sent.' };

export async function submitContactMessage(_previous: ContactResult, formData: FormData): Promise<ContactResult> {
  if (formData.get('website')) return sent;
  const message = readContactForm(formData);
  if (!message) return { status: 'error', message: 'Please enter your name, a valid email address and a message.' };

  try {
    await storeContactMessage(message);
    return sent;
  } catch {
    return { status: 'error', message: 'Your message could not be sent. Please try again or use the email address shown here.' };
  }
}
