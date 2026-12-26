import test from 'node:test';
import assert from 'node:assert/strict';
import { relatedPosts } from '../src/lib/related.ts';

const post = (id, day, tags = [], categories = ['travel']) => ({
  id,
  data: { date: new Date(Date.UTC(2020, 0, day)), tags, categories },
});
const ids = (posts) => posts.map(({ id }) => id);

const self = post('self', 10, ['indonesia', 'karimun']);
const rare = post('rare', 1, ['karimun']);
const commonNear = post('common-near', 11, ['indonesia']);
const commonFar = post('common-far', 25, ['indonesia']);
const category = post('category-near', 9);
const unrelated = post('unrelated', 10, [], ['journal']);
const posts = [self, rare, commonNear, commonFar, category, unrelated];

test('a rare tag beats a common one, and ties go to the closest date', () => {
  assert.deepEqual(ids(relatedPosts(self, posts)), ['rare', 'common-near', 'common-far']);
});

test('the post and its neighbours are left out, and the category fills the gap', () => {
  assert.deepEqual(ids(relatedPosts(self, posts, [commonNear, undefined])), ['rare', 'common-far', 'category-near']);
});

test('posts from another category with no shared tag are never used', () => {
  assert.deepEqual(ids(relatedPosts(self, [self, unrelated])), []);
});
