// Hilfsfunktionen für das Rendern der Seiten.
export const esc = (s = '') => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export const digits = (s) => String(s).replace(/[^\d+]/g, '');
export const telHref = (phone) => `tel:${digits(phone)}`;
export const waHref = (number, text = '') =>
  `https://wa.me/${digits(number).replace(/^\+/, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
export const mailHref = (email) => `mailto:${email}`;
export const pad2 = (n) => String(n).padStart(2, '0');
