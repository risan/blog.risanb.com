/** schema.org JSON-LD, so search engines can tell the site, its author and its posts apart. */
const SITE = 'https://blog.risanb.com';
const PERSON_ID = `${SITE}/#person`;
const WEBSITE_ID = `${SITE}/#website`;

export const absolute = (path: string) => new URL(path, SITE).href;

export const person = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Risan Bagja',
  alternateName: 'Risan Bagja Pradana',
  url: absolute('/tentang/'),
  image: absolute('/img/risan.jpg'),
  sameAs: ['https://risanb.com/', 'https://x.com/risanbagja', 'https://github.com/risan'],
};

export const website = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: 'Risan Bagja',
  alternateName: 'blog.risanb.com',
  url: absolute('/'),
  inLanguage: 'id',
  publisher: { '@id': PERSON_ID },
};

/** The trail from the home page to the current page, as [name, path] pairs. */
export const breadcrumbs = (trail: [name: string, path: string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Beranda', '/'] as const, ...trail].map(([name, path], index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name,
    item: absolute(path),
  })),
});

export interface BlogPostingInput {
  path: string;
  title: string;
  description: string;
  language: string;
  published: Date;
  modified: Date;
  image: string | undefined;
  section: string;
  tags: string[];
}

export const blogPosting = (post: BlogPostingInput) => ({
  '@type': 'BlogPosting',
  '@id': `${absolute(post.path)}#post`,
  mainEntityOfPage: absolute(post.path),
  url: absolute(post.path),
  headline: post.title,
  description: post.description,
  inLanguage: post.language,
  datePublished: post.published.toISOString(),
  dateModified: post.modified.toISOString(),
  ...(post.image ? { image: [absolute(post.image)] } : {}),
  articleSection: post.section,
  keywords: post.tags,
  author: person,
  publisher: { '@id': PERSON_ID },
  isPartOf: { '@id': WEBSITE_ID },
});

export const profilePage = {
  '@type': 'ProfilePage',
  url: absolute('/tentang/'),
  mainEntity: person,
};

/** `<` is escaped so that a post title can never close the script tag. */
export const toJsonLd = (graph: object[]) =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
