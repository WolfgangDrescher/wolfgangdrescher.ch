import { withoutFrontmatter } from './files.js';

const PRIVATE_TAG = 'private';
// Tags that alone do not make a slide. The abstract is kept: it may stand alone.
const INVISIBLE_TAGS = ['notes', 'slide', 'style'];
const CODE_BLOCK = /^(```|~~~)[\s\S]*?^\1[ \t]*$/gm;
// A component may open with its props as YAML between two "---".
const COMPONENT_PROPS = /^(:{2,}[\w-].*)\n---\n[\s\S]*?\n---$/gm;
const SEPARATOR = 'hr';

const tagOf = node => (Array.isArray(node) ? node[0] : undefined);

// A "---" right below a line of text is a setext heading in Markdown, not a separator.
export function findSetextTrap(raw) {
    const text = withoutFrontmatter(raw).replace(CODE_BLOCK, '').replace(COMPONENT_PROPS, '$1');
    const [, line] = /^[ \t]*(\S.*)\n---+[ \t]*$/m.exec(text) ?? [];
    return line;
}

function withoutPrivate(nodes) {
    return nodes
        .filter(node => tagOf(node) !== PRIVATE_TAG)
        .map(node => (Array.isArray(node) ? [node[0], node[1], ...withoutPrivate(node.slice(2))] : node));
}

function withoutEmptySlides(nodes) {
    const slides = [[]];
    nodes.forEach(node => (tagOf(node) === SEPARATOR ? slides.push([]) : slides.at(-1).push(node)));
    return slides
        .filter(slide => slide.some(node => !INVISIBLE_TAGS.includes(tagOf(node))))
        .flatMap((slide, index) => (index === 0 ? slide : [[SEPARATOR, {}], ...slide]));
}

// Cut at parse time: the whole parsed body is shipped to the browser.
export function publicTalkBody(nodes) {
    return withoutEmptySlides(withoutPrivate(nodes));
}
