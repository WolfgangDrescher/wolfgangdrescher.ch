<script setup>
const { talk, slides, abstract, slug } = await useTalkDeck();

const presentPath = computed(() => `${talk.value.path}/present`);
const facts = computed(() => [talk.value.occasion, talk.value.location, formatTalkDate(talk.value.date)].filter(Boolean));
const padded = number => String(number).padStart(2, '0');

usePageMeta({
    title: talk.value.title,
    description: talk.value.description,
    subtitle: `${talk.value.occasion}, ${formatTalkDate(talk.value.date)}`,
    // Same pattern as on the title slide.
    seedText: talk.value.title,
});
</script>

<template>
    <UContainer class="flex flex-col gap-12">
        <header class="flex flex-col gap-6">
            <SectionHeading as="h1">
                {{ talk.title }}
            </SectionHeading>
            <p class="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-zinc-600">
                <template v-for="(fact, index) in facts" :key="fact">
                    <span v-if="index > 0" aria-hidden="true" class="text-primary-700">·</span>
                    <span>{{ fact }}</span>
                </template>
                <UBadge v-if="talk.draft" color="warning" variant="subtle" class="rounded-full font-normal">
                    Entwurf
                </UBadge>
            </p>
            <details v-if="abstract.length" class="max-w-[70ch]">
                <summary class="w-fit cursor-pointer font-mono text-xs text-zinc-600 marker:text-primary-700 hover:text-primary-700">
                    Abstract
                </summary>
                <div class="talk-notes pt-4">
                    <SlideNodes :nodes="abstract" />
                </div>
            </details>
            <div class="flex flex-wrap gap-3">
                <UButton :to="presentPath" icon="i-lucide-presentation" size="sm" class="rounded-full bg-primary-700 px-3.5 font-mono text-xs font-normal hover:bg-primary-800">
                    Präsentieren
                </UButton>
                <UButton
                    :to="`/talks/${slug}.pdf`"
                    external
                    target="_blank"
                    icon="i-lucide-download"
                    color="neutral"
                    variant="outline"
                    size="sm"
                    class="rounded-full px-3.5 font-mono text-xs font-normal"
                >
                    PDF
                </UButton>
            </div>
        </header>
        <ol class="flex flex-col gap-14">
            <li
                v-for="slide in slides"
                :id="`slide-${slide.number}`"
                :key="slide.number"
                class="grid scroll-mt-8 items-start gap-x-10 gap-y-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
            >
                <div class="flex flex-col gap-2">
                    <SlideFrame :slide :talk :total="slides.length" class="border border-zinc-200 shadow-[0_18px_40px_-24px_rgb(24_24_27/0.35)]" />
                    <p class="flex flex-wrap gap-x-4 font-mono text-[.68rem] text-zinc-500">
                        <a :href="`#slide-${slide.number}`" class="hover:text-primary-700">Folie {{ padded(slide.number) }}</a>
                        <NuxtLink :to="{ path: presentPath, hash: `#${slide.number}` }" class="hover:text-primary-700">
                            Ab hier präsentieren
                        </NuxtLink>
                        <span v-if="slide.isPrivate" class="text-amber-700">nur im Vortrag</span>
                    </p>
                </div>
                <div class="flex flex-col gap-5">
                    <div
                        v-for="(note, index) in slide.notes"
                        :key="index"
                        class="talk-notes"
                        :class="{ 'border-l-2 border-amber-500 pl-4 text-zinc-600': note.isPrivate }"
                    >
                        <p v-if="note.isPrivate" class="font-mono text-[.68rem] text-amber-700">
                            Private Notiz, nicht im öffentlichen Build
                        </p>
                        <SlideNodes :nodes="note.nodes" />
                    </div>
                </div>
            </li>
        </ol>
    </UContainer>
</template>
