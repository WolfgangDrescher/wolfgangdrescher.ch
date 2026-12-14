<script setup>
const props = defineProps({
    project: { type: Object, required: true },
});

// Missing if GitHub did not answer at build time.
const stats = useAppConfig().openSourceStats?.[props.project.url];
const statLabels = stats ? openSourceStatLabels(props.project, stats) : [];
const activity = statLabels.length ? openSourceActivity(stats.activity) : null;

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
        <div v-if="activity" class="mt-auto pt-3 font-mono text-xs text-primary-700">
            <div
                class="grid gap-0.5"
                :style="{ gridTemplateColumns: `repeat(${activity.squares.length}, 1fr)` }"
                role="img"
                :aria-label="`Commits pro Quartal, ${activity.firstYear} bis ${activity.lastYear}`"
            >
                <span
                    v-for="square in activity.squares"
                    :key="square.title"
                    :title="square.title"
                    class="aspect-square"
                    :class="square.opacity ? 'bg-primary-700' : 'bg-zinc-200'"
                    :style="square.opacity ? { opacity: square.opacity } : null"
                />
            </div>
            <p class="mt-2 flex justify-between gap-4">
                <span>
                    <template v-for="(label, index) in statLabels" :key="label.text">
                        {{ index ? ' · ' : '' }}<NuxtLink v-if="label.url" :to="label.url" target="_blank" class="text-link">{{ label.text }}</NuxtLink><template v-else>{{ label.text }}</template>
                    </template>
                </span>
                <span class="whitespace-nowrap">{{ activity.firstYear }}–{{ activity.lastYear }}</span>
            </p>
        </div>
    </article>
</template>
