<script setup>
definePageMeta({ layout: 'print' });

const { data: vita } = await useAsyncData('vita', () => queryCollection('vita').first());
const categories = computed(() => vitaCategoriesForPrint(vita.value));

const barline = '='.repeat(160);
const printedOn = new Date().toLocaleDateString('de-CH', { month: 'long', year: 'numeric' });

useHead({
    title: 'Vita · Wolfgang Drescher',
    meta: [{ name: 'robots', content: 'noindex' }],
});
</script>

<template>
    <div>
        <VitaPrintLetterhead :skills="vita.skills" />
        <div class="px-[20mm]">
            <section v-for="category in categories" :key="category.title" class="pb-5">
                <VitaPrintHeading>{{ category.title }}</VitaPrintHeading>
                <VitaTimeline :entries="category.entries" is-date-beside />
            </section>
            <VitaPrintProjects />
            <VitaPrintOpenSource />
            <footer class="break-inside-avoid pt-2 font-mono text-[.68rem]/none">
                <span aria-hidden="true" class="block overflow-hidden whitespace-nowrap text-zinc-300"><span class="text-zinc-900">==</span> {{ barline }}</span>
                <span class="mt-1.5 flex justify-between text-zinc-600">
                    <span aria-hidden="true" class="font-medium text-primary-700">*-</span>
                    <span>Stand {{ printedOn }} · wolfgangdrescher.ch/vita</span>
                </span>
            </footer>
        </div>
    </div>
</template>
