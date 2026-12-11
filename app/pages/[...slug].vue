<script setup>
const route = useRoute();

const { data: page } = await useAsyncData(`page-${route.path}`, () => {
    return queryCollection('pages').path(route.path).first();
});

if (!page.value) {
    throw createError({ statusCode: 404, statusMessage: 'Seite nicht gefunden', fatal: true });
}

useHead({ title: `${page.value.title} · Wolfgang Drescher` });
</script>

<template>
    <UContainer class="flex flex-col gap-6">
        <SectionHeading as="h1">
            {{ page.title }}
        </SectionHeading>
        <ContentRenderer :value="page" class="max-w-[620px]" />
    </UContainer>
</template>
