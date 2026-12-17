<script setup>
const { data: projects } = await useAsyncData('projects', () => {
    return queryCollection('projects').order('stem', 'ASC').all();
});
const featuredProjects = computed(() => projects.value.filter(project => project.isFeatured));
</script>

<template>
    <section class="break-inside-avoid pb-5">
        <VitaPrintHeading>Projekte</VitaPrintHeading>
        <div class="grid grid-cols-2 gap-x-10">
            <article v-for="project in featuredProjects" :key="project.url">
                <h3 class="flex items-baseline justify-between gap-3 font-sans text-base/[1.45] font-extrabold">
                    {{ project.title }}
                    <a :href="project.url" class="font-mono text-[.68rem] font-normal text-zinc-600">{{ project.label }}</a>
                </h3>
                <ContentRenderer :value="project" class="text-[.92rem]/[1.4] *:my-0" />
                <p class="mt-1.5 font-mono text-[.68rem]/[1.5] text-zinc-600">
                    <template v-for="(tool, index) in project.stack" :key="tool">
                        <span v-if="index > 0" class="text-zinc-400"> / </span>{{ tool }}
                    </template>
                </p>
            </article>
        </div>
    </section>
</template>
