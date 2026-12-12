<script setup>
const { data: vita } = await useAsyncData('vita', () => queryCollection('vita').first());
const categories = computed(() => vitaCategories(vita.value));

usePageMeta({ title: 'Vita', hasPortrait: true });
</script>

<template>
    <UContainer class="flex flex-col gap-12">
        <div class="flex flex-wrap items-end justify-between gap-x-7 gap-y-5">
            <SectionHeading as="h1">
                Vita
            </SectionHeading>
            <UButton
                to="/wolfgang-drescher-vita.pdf"
                external
                target="_blank"
                icon="i-lucide-download"
                color="neutral"
                variant="outline"
                size="sm"
                class="rounded-full px-3.5 font-mono text-xs font-normal"
            >
                PDF herunterladen
            </UButton>
        </div>
        <div class="flex max-w-3xl flex-col gap-10">
            <section v-for="category in categories" :key="category.title" class="flex flex-col gap-5">
                <h2 class="font-sans text-xl/tight font-extrabold">
                    {{ category.title }}
                </h2>
                <VitaTimeline :entries="category.entries" />
            </section>
        </div>
    </UContainer>
</template>
