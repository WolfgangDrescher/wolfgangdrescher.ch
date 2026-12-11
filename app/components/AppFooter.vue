<script setup>
// Two spines always, the third and fourth join on wider screens.
const spineVisibility = ['', '', 'max-md:hidden', 'max-lg:hidden'];
const barline = '='.repeat(120);
const year = new Date().getFullYear();

const links = [
    { label: 'GitHub', to: 'https://github.com/WolfgangDrescher' },
    { label: 'HfM Freiburg', to: 'https://mh-freiburg.de/' },
    { label: 'Impressum', to: '/impressum' },
];
</script>

<template>
    <UContainer as="footer" class="flex flex-col gap-4 font-mono text-xs text-zinc-600">
        <div aria-hidden="true" class="relative -mb-1 grid grid-cols-2 gap-x-6 md:grid-cols-3 lg:grid-cols-4 text-lg/none">
            <span class="absolute inset-x-0 top-0 overflow-hidden whitespace-nowrap text-zinc-300">{{ barline }}</span>
            <div v-for="(visibility, index) in spineVisibility" :key="index" class="relative flex flex-col gap-1" :class="visibility">
                <span class="w-fit bg-white">==</span>
                <span class="font-medium text-primary-700">*-</span>
            </div>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-x-7 gap-y-2">
            <span>© {{ year }} Wolfgang Drescher · Freiburg im Breisgau</span>
            <span class="flex flex-wrap gap-x-6 gap-y-2">
                <NuxtLink v-for="link in links" :key="link.to" :to="link.to" class="text-primary-700 underline hover:text-primary-800">
                    {{ link.label }}
                </NuxtLink>
            </span>
        </div>
    </UContainer>
</template>
