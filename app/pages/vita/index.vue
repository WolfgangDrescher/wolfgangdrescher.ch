<script setup>
const { data: vita } = await useAsyncData('vita', () => queryCollection('vita').first());
const categories = computed(() => vitaCategories(vita.value));

useHead({ title: 'Vita · Wolfgang Drescher' });
</script>

<template>
    <UContainer class="flex flex-col gap-12">
        <SectionHeading as="h1">
            Vita
        </SectionHeading>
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
