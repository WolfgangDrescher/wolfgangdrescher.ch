<script setup>
useHead({ htmlAttrs: { class: 'slides-document' } });
</script>

<template>
    <div class="bg-white">
        <slot />
    </div>
</template>

<style>
/* Named, so the vita keeps A4. @page cannot read variables: .slide-page repeats the size. */
@page slide {
    size: 1280px 720px;
    margin: 0;
}

:root.slides-document {
    print-color-adjust: exact;

    /* On body: elements Nuxt adds around the page would open a default page. */
    & body {
        page: slide;
    }
}

.slide-page {
    width: 1280px;
    height: 720px;
    overflow: hidden;
}

/* No empty page after the last slide. */
.slide-page:not(:last-child) {
    break-after: page;
}
</style>
