<script setup>
const { data: openSourceProjects } = await useAsyncData('open-source', () => {
    return queryCollection('openSource').order('stem', 'ASC').all();
});
</script>

<template>
    <section class="break-inside-avoid pb-5">
        <VitaPrintHeading>Open Source</VitaPrintHeading>
        <div class="grid grid-cols-[auto_1fr] gap-x-6 font-mono text-[.72rem]/[1.7]">
            <template v-for="project in openSourceProjects" :key="project.url">
                <span><span class="text-primary-700">#include</span> &lt;{{ project.name }}&gt;</span>
                <span class="text-zinc-600">// {{ project.summary }}</span>
            </template>
        </div>
    </section>
</template>
