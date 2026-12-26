export interface RelatedCandidate {
  id: string;
  data: { date: Date; tags: string[]; categories: string[] };
}

/**
 * The posts closest in subject: shared tags count for more the rarer they are, and ties go
 * to the closest date. When tags give too few, the same category fills the rest.
 */
export function relatedPosts<T extends RelatedCandidate>(
  post: T,
  posts: T[],
  excluded: (T | undefined)[] = [],
  limit = 3,
): T[] {
  const tagCounts = new Map<string, number>();
  for (const { data } of posts) {
    for (const tag of data.tags) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
  }

  const skipped = new Set([post.id, ...excluded.map((other) => other?.id)]);
  const distance = (other: T) => Math.abs(other.data.date.valueOf() - post.data.date.valueOf());

  return posts
    .filter((other) => !skipped.has(other.id))
    .map((other) => ({
      other,
      score: other.data.tags
        .filter((tag) => post.data.tags.includes(tag))
        .reduce((sum, tag) => sum + Math.log(posts.length / tagCounts.get(tag)!), 0),
      sameCategory: other.data.categories.some((category) => post.data.categories.includes(category)),
    }))
    .filter(({ score, sameCategory }) => score > 0 || sameCategory)
    .sort((a, b) => b.score - a.score || distance(a.other) - distance(b.other))
    .slice(0, limit)
    .map(({ other }) => other);
}
