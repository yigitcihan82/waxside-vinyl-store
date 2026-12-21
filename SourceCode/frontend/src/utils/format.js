import { API_URL } from '../api/client';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const formatPrice = (v) => money.format(Number(v || 0));

export const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '';

export const formatDateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
      })
    : '';

export const genreLabel = (g) => (g === 'RNB' ? 'R&B' : g === 'RAP' ? 'Rap' : g);

/** Seeded covers live in the React public folder, uploaded covers on the Spring Boot server. */
export const imageSrc = (url) => {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith('/uploads/')) return `${API_URL}${url}`;
  return url;
};

export const LOW_STOCK = 5;

/** Seeded records have a second photo with the same file name in /images/vinyl/. */
export const vinylPhotoUrl = (coverUrl) =>
  coverUrl?.startsWith('/images/albums/') ? coverUrl.replace('/images/albums/', '/images/vinyl/') : null;
