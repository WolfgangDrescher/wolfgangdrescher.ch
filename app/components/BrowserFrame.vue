<script setup>
defineProps({
    screenshot: { type: String, required: true },
    alt: { type: String, default: '' },
    url: { type: String, default: '' },
});

const windowButtonColors = ['bg-[#ff5f57]', 'bg-[#febc2e]', 'bg-[#28c840]'];
</script>

<template>
    <div class="overflow-hidden rounded-[14px] bg-white shadow-[0_30px_60px_-20px_rgb(24_24_27/0.35)]">
        <div class="flex items-center gap-2.5 border-b border-zinc-200 px-3 py-1">
            <span class="flex gap-1.5">
                <i v-for="color in windowButtonColors" :key="color" class="size-2 rounded-full" :class="color" />
            </span>
            <span class="min-w-0 flex-1 truncate rounded-full bg-zinc-100 px-2.5 font-mono text-[10px]/4 text-zinc-500">
                {{ url }}
            </span>
        </div>
        <NuxtImg
            :src="screenshot"
            :alt
            :width="SCREENSHOT_WIDTH"
            :height="SCREENSHOT_HEIGHT"
            sizes="736px lg:550px"
            densities="x1 x2"
            format="webp"
            loading="lazy"
            class="block w-full"
        />
    </div>
</template>
