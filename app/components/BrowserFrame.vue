<script setup>
defineProps({
    screenshot: { type: String, required: true },
    alt: { type: String, default: '' },
});
</script>

<template>
    <div class="overflow-hidden rounded-[14px] bg-white shadow-[0_30px_60px_-20px_rgb(24_24_27/0.35)]">
        <div class="flex gap-1.5 border-b border-zinc-200 px-4 py-3.5">
            <i v-for="dot in 3" :key="dot" class="size-2.5 rounded-full bg-zinc-300" />
        </div>
        <NuxtImg
            :src="screenshot"
            :alt
            width="1472"
            height="920"
            sizes="736px lg:550px"
            densities="x1 x2"
            format="webp"
            loading="lazy"
            class="block aspect-16/10 w-full object-cover object-top"
        />
    </div>
</template>
