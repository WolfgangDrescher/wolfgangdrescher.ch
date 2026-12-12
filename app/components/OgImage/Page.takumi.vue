<script setup>
import { FRAYED_CORNER } from '~/utils/frayedEdges.js';

defineProps({
    title: { type: String, default: 'Prof. Wolfgang Drescher' },
    subtitle: { type: String, default: 'Musiktheorie und digitale Notenanalyse' },
    seed: { type: Number, default: 7 },
    hasPortrait: { type: Boolean, default: false },
});

const IMAGE_WIDTH = 1200;
const FRAY_CELL_SIZE = 18;
const FRAY_COLOR = '#e4e4e7';

const frayWidth = FRAYED_CORNER[0].length * FRAY_CELL_SIZE;
const frayStyle = {
    position: 'absolute',
    top: 0,
    left: `${IMAGE_WIDTH - frayWidth}px`,
    width: `${frayWidth}px`,
    height: `${FRAYED_CORNER.length * FRAY_CELL_SIZE}px`,
    color: FRAY_COLOR,
};
</script>

<template>
    <div class="relative flex h-full w-full flex-col justify-between bg-white text-zinc-900">
        <PixelEdge :rows="FRAYED_CORNER" :style="frayStyle" />
        <div class="relative flex h-[372px] items-center justify-between px-[72px] pt-[72px]">
            <div class="flex w-[720px] flex-col">
                <span class="font-mono text-[22px] text-teal-700">wolfgangdrescher.ch</span>
                <h1 class="m-0 mt-6 font-sans leading-none font-extrabold tracking-[-0.0115em] whitespace-nowrap" :style="{ fontSize: hasPortrait ? '68px' : '92px' }">
                    {{ title }}
                </h1>
                <p class="m-0 mt-5 font-serif text-[36px] leading-tight text-zinc-600">
                    {{ subtitle }}
                </p>
            </div>
            <img v-if="hasPortrait" src="/portrait.jpg" alt="" class="h-[280px] w-[280px] rounded-full border-[14px] border-solid border-white">
        </div>
        <PixelScoreStill :cols="100" :seed width="1200" height="168" />
    </div>
</template>
