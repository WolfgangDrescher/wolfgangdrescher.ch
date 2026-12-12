<template>
    <section class="relative mt-[12vw] mb-[5vw] bg-zinc-100 py-22">
        <PixelEdge :rows="FRAYED_TOP_EDGE" class="absolute bottom-full left-0 translate-y-px text-zinc-100" />
        <PixelEdge :rows="FRAYED_BOTTOM_EDGE" class="absolute top-full left-0 -translate-y-px text-zinc-100" />
        <slot />
    </section>
</template>
