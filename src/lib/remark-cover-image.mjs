import path from 'node:path';

const normalise = (file) => path.posix.normalize(decodeURI(file));
const fold = (text) => text.toLowerCase().replace(/\s+/g, '');

/**
 * Drops the cover from the top of a post body, because the hero already shows it. An alt
 * text that says more than the title is a caption or credit, so it stays as a line of its
 * own. Must run before remarkHugoShortcodes, so a shortcode still counts as coming first.
 */
export function remarkCoverImage() {
  return (tree, file) => {
    const { title = '', images } = file.data.astro?.frontmatter ?? {};
    const paragraph = tree.children[0];
    const image = paragraph?.type === 'paragraph' ? paragraph.children[0] : undefined;

    if (!images?.[0] || image?.type !== 'image' || normalise(image.url) !== normalise(images[0])) {
      return;
    }

    paragraph.children.shift();

    if (paragraph.children.every((node) => node.type === 'text' && node.value.trim() === '')) {
      tree.children.shift();
    }

    const caption = image.alt?.trim() ?? '';

    if (caption && fold(caption) !== fold(title)) {
      tree.children.unshift({
        type: 'coverCaption',
        data: { hName: 'div', hProperties: { className: ['cover-caption'] } },
        children: [{ type: 'text', value: caption }],
      });
    }
  };
}
