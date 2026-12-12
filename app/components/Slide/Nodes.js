import { h } from 'vue';
import { NuxtLink } from '#components';
import SlideColumns from './Columns.vue';
import SlideHeading from './Heading.vue';
import SlideImage from './Image.vue';
import SlidePlaceholder from './Placeholder.vue';

// The prose components of the site size in rem and would not scale with the slide.
const COMPONENTS = { columns: SlideColumns, placeholder: SlidePlaceholder };
const HEADINGS_WITH_MARKER = ['h1', 'h2'];
const SLOT_PREFIX = 'v-slot:';
const PARSER_PROPS = ['__ignoreMap'];

function attributesOf(props) {
    const { className, ...rest } = props;
    const attributes = Object.fromEntries(Object.entries(rest).filter(([key]) => !PARSER_PROPS.includes(key)));
    return className ? { ...attributes, class: className } : attributes;
}

// "#left" in a block component arrives as a template node with the prop "v-slot:left".
function slotsOf(node) {
    const slotName = child => Object.keys(propsOf(child)).find(key => key.startsWith(SLOT_PREFIX))?.slice(SLOT_PREFIX.length);
    const named = childrenOf(node).filter(child => tagOf(child) === 'template' && slotName(child));
    const rest = childrenOf(node).filter(child => !named.includes(child));
    return {
        default: () => rest.map(renderNode),
        ...Object.fromEntries(named.map(child => [slotName(child), () => childrenOf(child).map(renderNode)])),
    };
}

function renderNode(node) {
    if (!Array.isArray(node)) return node;
    // A figure must not end up inside a paragraph, so a lone image replaces its paragraph.
    const image = imageOf(node);
    if (image) return h(SlideImage, image);
    const tag = tagOf(node);
    const attributes = attributesOf(propsOf(node));
    const children = () => childrenOf(node).map(renderNode);
    if (HEADINGS_WITH_MARKER.includes(tag)) return h(SlideHeading, { ...attributes, as: tag }, { default: children });
    if (COMPONENTS[tag]) return h(COMPONENTS[tag], attributes, slotsOf(node));
    if (tag === 'a') return h(NuxtLink, { ...attributes, class: 'text-link' }, { default: children });
    return h(tag, attributes, children());
}

export default function SlideNodes(props) {
    return props.nodes.map(renderNode);
}

SlideNodes.props = { nodes: { type: Array, required: true } };
