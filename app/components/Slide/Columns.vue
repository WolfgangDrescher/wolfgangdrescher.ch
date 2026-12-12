<script setup>
const props = defineProps({
    // Widths of the columns, e.g. "2:1"
    ratio: { type: String, default: '1:1' },
});

const gridTemplateColumns = computed(() => props.ratio.split(':').map(share => `${Number(share) || 1}fr`).join(' '));
</script>

<template>
    <div class="grid min-h-0 flex-1 gap-16" :style="{ gridTemplateColumns }">
        <div class="slide-prose flex min-h-0 flex-col justify-center">
            <slot name="left" />
        </div>
        <div class="slide-prose flex min-h-0 flex-col justify-center">
            <slot name="right" />
        </div>
    </div>
</template>
