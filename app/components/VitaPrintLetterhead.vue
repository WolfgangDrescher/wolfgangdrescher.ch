<script setup>
defineProps({
    skills: { type: Array, required: true },
});

const SCORE_COLS = 130;
const SCORE_SEED = 7;
const MUTED_ON_GREY = '#c4c4cb';

const contactLinks = [
    { protocol: 'https://', label: 'wolfgangdrescher.ch' },
    { protocol: 'mailto:', label: 'drescher.wolfgang@gmail.com' },
    { protocol: 'https://', label: 'github.com/WolfgangDrescher' },
];
const personalFacts = ['Freiburg im Breisgau', 'verheiratet, zwei Kinder', 'Segelflugpilot (SPL)'];
</script>

<template>
    <header class="relative mb-[21mm] flex flex-col gap-4 bg-zinc-100 pt-[5.4mm] pb-3">
        <PixelScoreStill :cols="SCORE_COLS" :seed="SCORE_SEED" :muted-color="MUTED_ON_GREY" />
        <div class="mt-3 flex items-center gap-5 px-[20mm]">
            <img src="/favicon.svg" alt="" class="size-[5.27rem]">
            <div class="flex flex-col gap-1.5">
                <p class="font-sans text-4xl/none font-extrabold tracking-[-0.01em]">
                    <span class="font-medium text-zinc-500">Prof.</span> Wolfgang Drescher
                </p>
                <p class="text-base/tight">
                    Professor für Musiktheorie mit Schwerpunkt Neue Medien
                </p>
                <p class="font-mono text-[.68rem]/[1.5] text-zinc-600">
                    Hochschule für Musik Freiburg<span class="text-zinc-400"> / </span>Digitale Notenanalyse
                </p>
            </div>
        </div>
        <div class="grid grid-cols-[1.25fr_1fr_1fr] gap-x-8 px-[20mm] font-mono text-[.68rem]/[1.5]">
            <div class="flex flex-col gap-1.5">
                <p class="font-medium">
                    <span class="text-primary-700">*&gt;</span>Kontakt
                </p>
                <ul>
                    <li v-for="link in contactLinks" :key="link.label">
                        <span class="text-zinc-400">{{ link.protocol }}</span>{{ link.label }}
                    </li>
                </ul>
            </div>
            <div v-for="group in skills" :key="group.title" class="flex flex-col gap-1.5">
                <p class="font-medium">
                    <span class="text-primary-700">*&gt;</span>{{ group.title }}
                </p>
                <ul>
                    <li v-for="(row, rowIndex) in group.rows" :key="rowIndex">
                        <template v-for="(skill, index) in row" :key="skill.name">
                            <span v-if="index > 0" class="text-zinc-400"> / </span>{{ skill.name }}<span v-if="skill.isFavorite" class="text-primary-700"> ♥</span>
                        </template>
                    </li>
                </ul>
            </div>
        </div>
        <p class="-mt-2 px-[20mm] font-mono text-[.68rem]/[1.5]">
            <template v-for="(fact, index) in personalFacts" :key="fact">
                <span v-if="index > 0" class="text-zinc-400"> / </span>{{ fact }}
            </template>
        </p>
        <PixelEdge :rows="FRAYED_BOTTOM_EDGE" class="absolute top-full left-0 -translate-y-px text-zinc-100" />
    </header>
</template>
