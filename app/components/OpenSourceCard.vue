<script setup>
defineProps({
    project: { type: Object, required: true },
});

const { onCardClick } = useCardLink();
</script>

<template>
    <article
        class="flex cursor-pointer flex-col gap-2.5 rounded-[28px] bg-zinc-100 p-8 has-[h3_a:focus-visible]:outline-2 has-[h3_a:focus-visible]:outline-primary-700"
        @click="onCardClick"
    >
        <h3 class="font-mono text-lg font-medium">
            <NuxtLink ref="titleLink" :to="project.url" target="_blank" class="outline-none">
                <span class="text-primary-700">#include</span> &lt;{{ project.name }}&gt;
            </NuxtLink>
        </h3>
        <p class="text-base/normal text-zinc-700">
            {{ project.description }}
        </p>
        <p class="mt-2 font-mono text-xs text-primary-700">
            // {{ project.role === 'author' ? 'Eigenes Projekt' : 'Mein Beitrag' }}
        </p>
        <ContentRenderer :value="project" class="text-base/normal *:my-0" />
    </article>
</template>
