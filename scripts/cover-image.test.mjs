import test from 'node:test';
import assert from 'node:assert/strict';
import { remarkCoverImage } from '../src/lib/remark-cover-image.mjs';

const image = (url, alt) => ({ type: 'image', url, alt });
const paragraph = (...children) => ({ type: 'paragraph', children });
const text = (value) => ({ type: 'text', value });

function run(children, frontmatter = { title: 'Belok ke Sleman', images: ['./cover.jpg'] }) {
  const tree = { type: 'root', children };
  remarkCoverImage()(tree, { data: { astro: { frontmatter } } });
  return tree.children;
}

test('drops an opening cover whose alt only repeats the title', () => {
  const prose = paragraph(text('Prosa.'));
  assert.deepEqual(run([paragraph(image('cover.jpg', 'belok  KE sleman')), prose]), [prose]);
});

test('keeps a differing alt as a caption div, not a paragraph', () => {
  const [caption, ...rest] = run([paragraph(image('./cover.jpg', 'Jalan-Jalan di Malioboro'))]);
  assert.equal(caption.data.hName, 'div');
  assert.deepEqual(caption.data.hProperties.className, ['cover-caption']);
  assert.equal(caption.children[0].value, 'Jalan-Jalan di Malioboro');
  assert.equal(rest.length, 0);
});

test('keeps the prose that shares the paragraph with the cover', () => {
  const [first] = run([paragraph(image('cover.jpg', ''), text('\nProsa.'))]);
  assert.deepEqual(first.children, [text('\nProsa.')]);
});

test('leaves other images and a cover that is not first', () => {
  const other = [paragraph(image('lain.jpg', 'x'))];
  const later = [paragraph(text('Prosa.')), paragraph(image('cover.jpg', 'x'))];
  assert.deepEqual(run(structuredClone(other)), other);
  assert.deepEqual(run(structuredClone(later)), later);
});
