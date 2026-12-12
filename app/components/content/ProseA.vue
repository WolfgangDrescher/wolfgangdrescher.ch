<script setup>
defineProps({
    href: { type: String, default: '' },
    target: { type: String, default: undefined },
});
</script>

<template>
    <NuxtLink :href :target class="text-link">
        <slot />
    </NuxtLink>
</template>
