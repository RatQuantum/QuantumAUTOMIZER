// The contact details live here, so a new number or address only has to be changed once.
export const EMAIL = 'rat@quantumautomize.com';
export const PHONE = '+91 6383169392';

const digits = PHONE.replace(/\D/g, '');

export const phoneLink = `tel:+${digits}`;

// wa.me opens WhatsApp on phones and WhatsApp Web on computers.
export const whatsappLink = (text: string) => `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;

export const emailLink = (subject = '', body = '') => {
  if (!subject && !body) return `mailto:${EMAIL}`;
  // Email apps expect \r\n for a new line.
  return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;
};
