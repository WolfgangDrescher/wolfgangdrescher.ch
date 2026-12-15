<script setup>
import { useMounted } from '@vueuse/core';

const sections = [
    { label: 'Projekte', to: '/#projekte' },
    { label: 'Open Source', to: '/#open-source' },
    { label: 'Vita', to: '/#vita' },
];

// On the home page the hero shows the name and the GitHub link.
const isHome = computed(() => useRoute().path === '/');

// Only the browser knows the stored choice.
// CSS shows the right icon before the app starts, aria-pressed follows once mounted.
const { isDark, toggle } = useTopAreaTheme();
const isMounted = useMounted();
const isDarkPressed = computed(() => isMounted.value && isDark.value);

// Zero-based like an array index.
const sectionNumber = index => `${String(index).padStart(2, '0')}.`;
</script>

<template>
    <UContainer as="header" :class="{ 'top-area top-area-dark:text-white': isHome }" class="relative z-10 flex flex-wrap items-center gap-x-3 gap-y-5 font-mono text-xs sm:gap-x-5 md:gap-x-7">
        <NuxtLink to="/" aria-label="Wolfgang Drescher" class="mr-auto flex items-center gap-3 font-sans text-lg font-extrabold">
            <img src="/favicon.svg" alt="" class="size-9">
            <span v-if="!isHome" class="-translate-y-px max-lg:hidden">Wolfgang Drescher</span>
        </NuxtLink>
        <nav class="flex justify-between gap-x-[clamp(18px,35vw-117px,28px)] whitespace-nowrap max-[384px]:order-last max-[384px]:w-full max-sm:text-[15px] sm:gap-x-5 md:gap-x-7">
            <NuxtLink v-for="(section, index) in sections" :key="section.to" :to="section.to" class="hover:text-primary-700 top-area-dark:hover:text-primary-400">
                <span :class="isHome ? 'max-[560px]:hidden' : 'max-[520px]:hidden'" class="text-primary-700 top-area-dark:text-primary-400">{{ sectionNumber(index) }}</span> {{ section.label }}
            </NuxtLink>
        </nav>
        <UButton
            to="https://github.com/WolfgangDrescher"
            target="_blank"
            icon="i-simple-icons-github"
            color="neutral"
            size="sm"
            :class="isHome ? 'min-[384px]:max-[452px]:hidden md:px-3.5' : 'sm:px-3.5'"
            class="rounded-full px-2 font-normal top-area-dark:bg-white top-area-dark:text-zinc-900 top-area-dark:hover:bg-zinc-200"
        >
            <span :class="isHome ? 'max-md:sr-only' : 'max-sm:sr-only'">GitHub</span>
        </UButton>
        <UButton
            v-if="isHome"
            color="neutral"
            variant="ghost"
            size="sm"
            square
            class="rounded-full top-area-dark:text-white top-area-dark:hover:bg-zinc-800 sm:-ml-3"
            aria-label="Dunkler Kopfbereich"
            :aria-pressed="isDarkPressed"
            @click="toggle"
        >
            <UIcon name="i-lucide-sun" class="size-4 top-area-dark:hidden" />
            <UIcon name="i-lucide-moon" class="hidden size-4 top-area-dark:block" />
        </UButton>
    </UContainer>
</template>
