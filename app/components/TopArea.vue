<template>
    <section class="top-area relative mb-[max(-3rem,calc(10vw-8rem))] pb-10 top-area-dark:bg-zinc-900 top-area-dark:text-white">
        <div aria-hidden="true" class="absolute inset-x-0 bottom-full hidden h-200 bg-zinc-900 top-area-dark:block" />
        <slot />
        <PixelEdge :rows="FRAYED_TOP_AREA_EDGE" class="absolute top-full left-0 hidden -translate-y-px text-zinc-900 top-area-dark:block" />
    </section>
</template>
