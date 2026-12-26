import type { CollectionEntry } from 'astro:content';
import { toPlainText } from './plain-text';

export type Post = CollectionEntry<'blog'>;

export const CATEGORY_LABELS: Record<string, string> = {
  travel: 'Perjalanan',
  writing: 'Tulisan',
  journal: 'Catatan',
  photos: 'Foto',
};

/** What search results say about each category page. */
export const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  travel:
    'Cerita perjalanan Risan Bagja: Karimunjawa, Ujung Genteng, Jogja, Pulau Tidung, Kalimantan Selatan, hingga Stockholm.',
  writing: 'Tulisan Risan Bagja: cerita pendek, puisi, ulasan buku dan film, serta hal-hal yang patut diingat.',
  journal: 'Catatan harian Risan Bagja: masa sekolah dan kuliah, bersepeda, buku yang dibaca, dan kejadian sehari-hari.',
  photos: 'Foto-foto Risan Bagja dari Stockholm, Swedia: Gamla Stan, Södermalm, Djurgården, dan musim dingin yang bersalju.',
};

/** A bundle directory ('foo/index') and a flat file ('foo') share one URL. */
export const postHref = (id: string) => `/${id.replace(/\/index$/, '')}/`;

export const formatDate = (date: Date) =>
  date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const categoryLabel = (categories: string[]) => {
  const first = categories[0];
  if (!first) {
    return 'Catatan';
  }

  return CATEGORY_LABELS[first.toLowerCase()] ?? first;
};

/** Cut at a word boundary, so a snippet never ends mid-word. */
const truncate = (text: string, maxLength: number) => {
  if (text.length <= maxLength) {
    return text;
  }

  const words = text.slice(0, maxLength);
  const cut = words.slice(0, words.lastIndexOf(' ')).replace(/[\s,;:—-]+$/, '');
  return /[.!?…]$/.test(cut) ? cut : `${cut}…`;
};

/**
 * The post's own description, or its opening prose. Images, headings and footnote
 * markers are dropped first: nearly every post opens with its cover, whose alt text
 * only repeats the title.
 */
export const excerpt = (post: Post, maxLength = 220) => {
  if (post.data.description) {
    return truncate(post.data.description, maxLength);
  }

  const prose = (post.body ?? '')
    .replace(/^\s*!\[.*$/gm, '')
    .replace(/^#{1,6}\s.*$/gm, '')
    .replace(/\[\^[^\]]+\]:?/g, '');

  return truncate(toPlainText(prose), maxLength);
};

/** Google shows roughly this much of a description before cutting it. */
export const metaDescription = (post: Post) => excerpt(post, 158);

/** A tag page with fewer posts than this only repeats them, so search engines skip it. */
export const MIN_POSTS_TO_INDEX_TAG = 3;
