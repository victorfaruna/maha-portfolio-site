export const CONTACT_LIMITS = { firstName: 80, lastName: 80, email: 254, message: 4000 };

export type ContactMessage = Record<keyof typeof CONTACT_LIMITS, string>;

export function readContactForm(formData: FormData): ContactMessage | undefined {
  const fields = Object.keys(CONTACT_LIMITS) as (keyof ContactMessage)[];
  const values = {} as ContactMessage;

  for (const field of fields) {
    const entry = formData.get(field);
    if (typeof entry !== 'string') return;
    const value = entry.trim();
    if (!value || value.length > CONTACT_LIMITS[field]) return;
    values[field] = value;
  }

  if (!/^[^\s@,;<>]+@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i.test(values.email)) return;
  return values;
}

export function contactReplyHref(email: string) {
  return 'mailto:' + encodeURIComponent(email).replace('%40', '@');
}
