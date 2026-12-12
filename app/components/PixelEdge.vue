<script setup>
import { computed } from 'vue';

const props = defineProps({
    rows: { type: Array, required: true },
});

const width = computed(() => props.rows[0].length);

// One rect per horizontal run of "#".
const runs = computed(() => props.rows.flatMap((row, y) => {
    return [...row.matchAll(/#+/g)].map(run => ({ x: run.index, y, width: run[0].length }));
}));
</script>

<template>
    <svg aria-hidden="true" :viewBox="`0 0 ${width} ${rows.length}`" shape-rendering="crispEdges" class="block w-full fill-current">
        <rect v-for="run in runs" :key="`${run.x}:${run.y}`" :x="run.x" :y="run.y" :width="run.width" height="1" />
    </svg>
</template>
