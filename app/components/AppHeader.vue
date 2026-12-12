<script setup>
const { data: talks } = await useTalks();

// No entry without a talk.
const sections = computed(() => [
    { label: 'Projekte', to: '/#projekte' },
    { label: 'Open Source', to: '/#open-source' },
    ...(talks.value.length ? [{ label: 'Vorträge', to: '/talks' }] : []),
    { label: 'Vita', to: '/#vita' },
]);

// Four entries wrap earlier than three.
const navLayout = computed(() => (talks.value.length
    ? 'max-[520px]:order-last max-[520px]:w-full max-[384px]:gap-x-2 max-[384px]:text-[13px]'
    : 'max-[384px]:order-last max-[384px]:w-full'));
const numberVisibility = computed(() => (talks.value.length ? 'max-[1100px]:hidden' : 'max-[520px]:hidden'));

// The hero already shows the name on the home page.
const isHome = computed(() => useRoute().path === '/');

// Zero-based like an array index.
const sectionNumber = index => `${String(index).padStart(2, '0')}.`;
</script>

<template>
    <UContainer as="header" class="flex flex-wrap items-center gap-x-3 gap-y-5 font-mono text-xs sm:gap-x-5 md:gap-x-7">
        <NuxtLink to="/" aria-label="Wolfgang Drescher" class="mr-auto flex items-center gap-3 font-sans text-lg font-extrabold">
            <img src="/favicon.svg" alt="" class="size-9">
            <span v-if="!isHome" class="-translate-y-px max-lg:hidden">Wolfgang Drescher</span>
        </NuxtLink>
        <nav class="flex justify-between gap-x-[clamp(18px,35vw-117px,28px)] whitespace-nowrap max-sm:text-[15px] sm:gap-x-5 md:gap-x-7" :class="navLayout">
            <NuxtLink v-for="(section, index) in sections" :key="section.to" :to="section.to" class="hover:text-primary-700">
                <span class="text-primary-700" :class="numberVisibility">{{ sectionNumber(index) }}</span> {{ section.label }}
            </NuxtLink>
        </nav>
        <UButton
            to="https://github.com/WolfgangDrescher"
            target="_blank"
            icon="i-simple-icons-github"
            color="neutral"
            size="sm"
            class="rounded-full px-2 font-normal sm:px-3.5"
        >
            <span class="max-sm:sr-only">GitHub</span>
        </UButton>
    </UContainer>
</template>
