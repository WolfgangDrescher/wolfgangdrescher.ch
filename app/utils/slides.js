// Nuxt Content parses the body to [tag, props, ...children] nodes.
// A "---" on the top level starts a new slide.

export const SLIDE_LAYOUTS = ['title', 'closing', 'default'];

const VERTICAL_ALIGNMENTS = ['top', 'middle', 'bottom'];
const HORIZONTAL_ALIGNMENTS = ['left', 'center', 'right'];
const SEPARATOR = 'hr';
const PRIVATE_WRAPPER = 'private';
const HEADINGS = ['h1', 'h2', 'h3', 'h4'];
// Tags that are not shown on the slide.
const OFF_SLIDE_TAGS = ['abstract', 'notes', 'slide'];

export const tagOf = node => (Array.isArray(node) ? node[0] : undefined);
export const propsOf = node => (Array.isArray(node) ? node[1] ?? {} : {});
export const childrenOf = node => (Array.isArray(node) ? node.slice(2) : []);

export function textOf(node) {
    return Array.isArray(node) ? childrenOf(node).map(textOf).join('') : String(node ?? '');
}

const isTag = (...tags) => node => tags.includes(tagOf(node));

// Markdown wraps a lone image in a paragraph, ::image stands on its own.
export function imageOf(node) {
    if (tagOf(node) === 'img') return propsOf(node);
    const [image, ...rest] = tagOf(node) === 'p' ? childrenOf(node) : [];
    return tagOf(image) === 'img' && rest.every(child => !textOf(child).trim()) ? propsOf(image) : undefined;
}

export function splitHeading(content) {
    const heading = content.find(isTag(...HEADINGS));
    return { heading, body: content.filter(node => node !== heading) };
}

// ::private may wrap several slides, so its children move to the top level.
function unwrapPrivate(nodes) {
    return nodes.flatMap((node) => {
        if (tagOf(node) !== PRIVATE_WRAPPER) return [{ node, isPrivate: false }];
        return childrenOf(node).map(child => ({ node: child, isPrivate: true }));
    });
}

// ":slide{closing dark}" arrives as the props ":closing" and ":dark".
const flagsOf = marker => Object.keys(propsOf(marker)).map(key => key.replace(/^:/, ''));

function toSlide(entries, index) {
    const marker = entries.map(entry => entry.node).find(isTag('slide'));
    const flags = flagsOf(marker);
    const visible = entries.filter(entry => !isTag(...OFF_SLIDE_TAGS)(entry.node));
    const content = visible.map(entry => entry.node);
    const layout = flags.find(flag => SLIDE_LAYOUTS.includes(flag)) ?? (index === 0 ? 'title' : 'default');
    return {
        number: index + 1,
        layout,
        // A slide that opens with "#" is a statement.
        valign: flags.find(flag => VERTICAL_ALIGNMENTS.includes(flag)) ?? (tagOf(content[0]) === 'h1' ? 'middle' : 'top'),
        align: flags.find(flag => HORIZONTAL_ALIGNMENTS.includes(flag)) ?? 'left',
        background: propsOf(marker).background,
        isDark: flags.includes('dark'),
        isSection: flags.includes('section'),
        hasLogo: flags.includes('logo'),
        isFrayed: flags.includes('frayed') || layout !== 'default',
        content,
        notes: entries
            .filter(entry => isTag('notes')(entry.node))
            .map(entry => ({ nodes: childrenOf(entry.node), isPrivate: entry.isPrivate })),
        isPrivate: visible.length > 0 && visible.every(entry => entry.isPrivate),
    };
}

export function splitSlides(body) {
    // Shiki appends a stylesheet node.
    const nodes = (body?.value ?? []).filter(node => !isTag('style')(node));
    const groups = [[]];
    unwrapPrivate(nodes).forEach((entry) => {
        if (tagOf(entry.node) === SEPARATOR) groups.push([]);
        else groups.at(-1).push(entry);
    });
    // The abstract may stand alone before the first slide.
    const slides = groups.filter(group => group.some(entry => !isTag(...OFF_SLIDE_TAGS)(entry.node))).map(toSlide);
    // Every slide knows the section it belongs to.
    let section;
    return slides.map((slide) => {
        if (slide.isSection) section = textOf(splitHeading(slide.content).heading);
        return { ...slide, section };
    });
}

// Shown above the slides, wherever ::abstract stands.
export function talkAbstract(body) {
    return unwrapPrivate(body?.value ?? []).map(entry => entry.node).filter(isTag('abstract')).flatMap(childrenOf);
}

export function formatTalkDate(date) {
    return new Date(`${date}T12:00:00`).toLocaleDateString('de-CH', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function talkSlug(talk) {
    return talk.path.split('/').at(-1);
}
