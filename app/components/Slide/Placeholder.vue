<script setup>
const props = defineProps({
    label: { type: String, default: '' },
    ratio: { type: String, default: '16:9' },
});

const aspectRatio = computed(() => props.ratio.replace(':', ' / '));
</script>

<template>
    <figure class="flex min-h-0 flex-col justify-center gap-5">
        <USkeleton class="min-h-0 w-full rounded-none print:animate-none" :style="{ aspectRatio }" />
        <figcaption v-if="label" class="font-mono text-xs text-(--slide-muted)">
            {{ label }}
        </figcaption>
    </figure>
</template>
