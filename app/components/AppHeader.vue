<script setup>
const sections = [
    { label: 'Projekte', to: '/#projekte' },
    { label: 'Open Source', to: '/#open-source' },
    { label: 'Vita', to: '/#vita' },
];

// The hero already shows the name on the home page.
const isHome = computed(() => useRoute().path === '/');

// Zero-based like an array index.
const sectionNumber = index => `${String(index).padStart(2, '0')}.`;
</script>

<template>
    <UContainer as="header" class="flex flex-wrap items-center gap-x-7 gap-y-5 font-mono text-xs">
        <NuxtLink to="/" aria-label="Wolfgang Drescher" class="mr-auto flex items-center gap-3 font-sans text-lg font-extrabold">
            <img src="/favicon.svg" alt="" class="size-9">
            <span v-if="!isHome" class="-translate-y-px max-sm:hidden">Wolfgang Drescher</span>
        </NuxtLink>
        <nav class="flex flex-wrap justify-between gap-x-7 gap-y-2 whitespace-nowrap max-sm:order-last max-sm:w-full">
            <NuxtLink v-for="(section, index) in sections" :key="section.to" :to="section.to" class="hover:text-primary-700">
                <span class="text-primary-700">{{ sectionNumber(index) }}</span> {{ section.label }}
            </NuxtLink>
        </nav>
        <UButton
            to="https://github.com/WolfgangDrescher"
            target="_blank"
            icon="i-simple-icons-github"
            color="neutral"
            size="sm"
            class="rounded-full px-3.5 font-normal"
        >
            GitHub
        </UButton>
    </UContainer>
</template>
