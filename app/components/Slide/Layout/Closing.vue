<script setup>
const props = defineProps({
    slide: { type: Object, required: true },
    talk: { type: Object, required: true },
});

// Like the footer of the site: the spine ends with final barline and terminator.
const barline = '='.repeat(200);
const CLOSING_TAG = '</talk>';
const parts = computed(() => splitHeading(props.slide.content));
const address = computed(() => `wolfgangdrescher.ch${props.talk.path}`);
</script>

<template>
    <div class="flex size-full flex-col justify-between px-24 pt-24 pb-12">
        <div class="flex flex-col gap-10">
            <h2 class="font-sans text-5xl/[0.98] font-extrabold tracking-[-0.015em] text-balance">
                <SlideNodes v-if="parts.heading" :nodes="childrenOf(parts.heading)" />
                <template v-else>
                    {{ CLOSING_TAG }}
                </template>
            </h2>
            <div class="slide-prose max-w-[75%] text-xl/[1.35] text-(--slide-muted)">
                <SlideNodes :nodes="parts.body" />
            </div>
        </div>
        <div class="flex flex-col gap-2 font-mono text-sm/none text-(--slide-muted)">
            <div aria-hidden="true" class="relative text-lg/none">
                <span class="absolute inset-x-0 top-0 overflow-hidden whitespace-nowrap text-(--slide-faint)">{{ barline }}</span>
                <span class="relative bg-(--slide-paper) text-(--slide-ink)">==</span>
            </div>
            <div class="flex items-center justify-between">
                <span aria-hidden="true" class="text-lg/none font-medium text-(--slide-accent)">*-</span>
                <span class="flex items-center gap-3">
                    <img src="/favicon.svg" alt="" class="size-8">
                    <a :href="`https://${address}`" class="text-link">{{ address }}</a>
                </span>
            </div>
        </div>
    </div>
</template>
