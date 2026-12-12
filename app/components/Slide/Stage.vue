<script setup>
defineProps({
    isDark: { type: Boolean, default: false },
});
</script>

<template>
    <div class="slide-stage">
        <div class="slide-surface relative isolate size-full overflow-hidden text-left font-serif" :class="{ 'is-dark': isDark }">
            <slot />
        </div>
    </div>
</template>

<style>
/* Inside a slide, Tailwind's spacing and text sizes count in pixels of a 1920 × 1080 stage
   instead of rem. */
.slide-stage {
    aspect-ratio: 16 / 9;
    container-type: size;
}

.slide-surface {
    --slide-pixel: calc(100cqw / 1920);
    --spacing: calc(var(--slide-pixel) * 4);
    --text-xs: calc(var(--slide-pixel) * 20);
    --text-sm: calc(var(--slide-pixel) * 24);
    --text-base: calc(var(--slide-pixel) * 32);
    --text-lg: calc(var(--slide-pixel) * 38);
    --text-xl: calc(var(--slide-pixel) * 46);
    --text-2xl: calc(var(--slide-pixel) * 58);
    --text-3xl: calc(var(--slide-pixel) * 72);
    --text-4xl: calc(var(--slide-pixel) * 92);
    --text-5xl: calc(var(--slide-pixel) * 116);
    --text-6xl: calc(var(--slide-pixel) * 148);
    --slide-ink: var(--color-zinc-900);
    --slide-muted: var(--color-zinc-600);
    --slide-faint: var(--color-zinc-400);
    --slide-accent: var(--color-teal-700);
    --slide-paper: var(--color-white);
    --slide-fray: var(--color-zinc-200);
    font-size: var(--text-base);
    line-height: 1.45;
    color: var(--slide-ink);
    background: var(--slide-paper);

    &.is-dark {
        --slide-ink: var(--color-white);
        --slide-muted: var(--color-zinc-300);
        --slide-faint: var(--color-zinc-400);
        --slide-accent: var(--color-teal-300);
        --slide-paper: var(--color-zinc-950);
        --slide-fray: var(--color-zinc-800);

        & .text-link {
            color: var(--slide-accent);
        }
    }
}

.slide-prose {
    & > * + * {
        margin-top: 0.7em;
    }

    & :is(h1, h2, h3, h4) {
        font-family: var(--font-sans);
        font-weight: 800;
        line-height: 1.05;
        letter-spacing: -0.01em;
        text-wrap: balance;
    }

    & h1 {
        font-size: var(--text-4xl);
    }

    & h2 {
        font-size: var(--text-2xl);
    }

    & h3 {
        font-size: var(--text-xl);
        font-weight: 700;
    }

    & h4 {
        font-family: var(--font-mono);
        font-size: var(--text-sm);
        font-weight: 500;
        letter-spacing: 0;
        color: var(--slide-accent);
    }

    & :is(h1, h2) + * {
        margin-top: calc(var(--slide-pixel) * 44);
    }

    & * + :is(h3, h4) {
        margin-top: calc(var(--slide-pixel) * 48);
    }

    & :is(ul, ol) {
        display: grid;
        gap: 0.45em;
    }

    & li {
        position: relative;
        padding-left: 1.3em;
    }

    /* A pixel of the score as bullet. */
    & ul > li::before {
        content: '';
        position: absolute;
        top: 0.52em;
        left: 0.1em;
        width: 0.42em;
        height: 0.42em;
        background: var(--slide-accent);
    }

    & ol {
        counter-reset: slide-list;
    }

    & ol > li::before {
        counter-increment: slide-list;
        content: counter(slide-list, decimal-leading-zero);
        position: absolute;
        top: 0;
        left: 0;
        font-family: var(--font-mono);
        color: var(--slide-accent);
        /* Scaled, not sized: the number keeps the line box of the text beside it. */
        transform: scale(0.55);
        transform-origin: left center;
    }

    & li > :is(ul, ol) {
        margin-top: 0.45em;
        font-size: 0.85em;
    }

    & strong {
        font-weight: 500;
        color: var(--slide-accent);
    }

    & code {
        font-family: var(--font-mono);
        font-size: 0.8em;
    }

    & :not(pre) > code {
        background: color-mix(in oklab, var(--slide-ink) 8%, transparent);
        padding: 0.1em 0.3em;
    }

    & pre {
        overflow: hidden;
        font-size: var(--text-sm);
        line-height: 1.5;
    }

    & pre code {
        font-size: 1em;
    }

    & blockquote {
        border-left: 0.12em solid var(--slide-accent);
        padding-left: 0.8em;
        font-style: italic;
    }
}
</style>
