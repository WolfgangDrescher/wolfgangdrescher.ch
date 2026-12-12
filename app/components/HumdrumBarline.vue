<script setup>
// Surplus signs wrap out of sight, so a row shows only whole ones.
const FILLER_SIGNS = 160;
</script>

<template>
    <span aria-hidden="true" class="flex h-[1em] flex-wrap content-start justify-between overflow-hidden leading-none">
        <span>==</span>
        <span v-for="sign in FILLER_SIGNS" :key="sign" class="text-zinc-300">=</span>
    </span>
</template>
