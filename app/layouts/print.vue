<script setup>
useHead({ htmlAttrs: { class: 'print-document' } });
</script>

<template>
    <div class="mx-auto w-[210mm] bg-white font-serif text-base/[1.55] text-black">
        <slot />
    </div>
</template>

<style>
/* Letterhead bleeds to the paper edges; the content sets its own side padding. */
@page {
    size: A4;
    margin: 15mm 0;
}

@page :first {
    margin-top: 0;
}

:root.print-document {
    font-size: 9.6pt;
    print-color-adjust: exact;
}
</style>
