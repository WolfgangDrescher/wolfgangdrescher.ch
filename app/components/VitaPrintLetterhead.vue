<script setup>
defineProps({
    skills: { type: Array, required: true },
});

const SCORE_COLS = 130;
const SCORE_SEED = 7;
const MUTED_ON_GREY = '#c4c4cb';

const contactLinks = [
    { protocol: 'https://', label: 'wolfgangdrescher.ch', href: 'https://wolfgangdrescher.ch' },
    { protocol: 'mailto:', label: 'drescher.wolfgang@gmail.com', href: 'mailto:drescher.wolfgang@gmail.com' },
    { protocol: 'tel:', label: '+49 1578 7743377', href: 'tel:+4915787743377' },
    { protocol: 'https://', label: 'github.com/WolfgangDrescher', href: 'https://github.com/WolfgangDrescher' },
];
const personalGroups = [
    { title: 'Person', facts: ['Wolfgang Julius Franz Drescher', 'geboren am 3. August 1991', 'in Muttenz (Schweiz)', 'deutsche Staatsangehörigkeit'] },
    { title: 'Adresse', facts: ['Schwarzwaldstraße 212', '79117 Freiburg im Breisgau', 'Deutschland'] },
    { title: 'Privat', facts: ['verheiratet, zwei Kinder', 'Segelflugpilot (SPL)'] },
];
</script>

<template>
    <header class="relative mb-[18mm] flex flex-col gap-4 bg-zinc-100 pt-[5.4mm] pb-3">
        <PixelScoreStill :cols="SCORE_COLS" :seed="SCORE_SEED" :muted-color="MUTED_ON_GREY" />
        <div class="relative mt-3 px-[20mm]">
            <div class="flex flex-col gap-4">
                <div class="flex items-center gap-5">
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
                <div class="grid grid-cols-[auto_auto_auto] justify-start gap-x-[5mm] gap-y-4 font-mono text-[.68rem]/[1.5]">
                    <div v-for="group in personalGroups" :key="group.title" class="flex flex-col gap-1.5">
                        <p class="font-medium">
                            <span class="text-primary-700">*&gt;</span>{{ group.title }}
                        </p>
                        <ul>
                            <li v-for="fact in group.facts" :key="fact">
                                {{ fact }}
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
                    <div class="flex flex-col gap-1.5">
                        <p class="font-medium">
                            <span class="text-primary-700">*&gt;</span>Kontakt
                        </p>
                        <ul>
                            <li v-for="link in contactLinks" :key="link.label">
                                <a :href="link.href"><span class="text-zinc-400">{{ link.protocol }}</span>{{ link.label }}</a>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
            <img src="/portrait.jpg" alt="" class="absolute top-[1.5mm] right-[21.5mm] size-[35mm] rounded-full object-cover portrait-ring [--portrait-ring-color:var(--color-white)] [--portrait-ring-width:1.5mm] [--portrait-lift:0_0_4px_1.5mm_rgb(0_0_0/0.16)]">
        </div>
        <PixelEdge :rows="FRAYED_BOTTOM_EDGE" class="absolute top-full left-0 -translate-y-px text-zinc-100" />
    </header>
</template>
