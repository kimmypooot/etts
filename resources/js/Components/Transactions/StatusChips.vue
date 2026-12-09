<script setup>
import { computed } from 'vue';
import FilterButtons from '@cscro8/ui/Components/UI/FilterButtons.vue';
import { statusLabel } from './statusTones';

/**
 * One-click status filter for a board: every status with how many records it
 * holds under the other filters. Choosing the selected one again clears it.
 */
const props = defineProps({
    /** { status: count }, in board order. */
    counts: { type: Object, required: true },
    modelValue: { type: String, default: '' },
});

const emit = defineEmits(['update:modelValue']);

const total = computed(() => Object.values(props.counts).reduce((sum, n) => sum + n, 0));
// A status with nothing in it is hidden, unless it is the one selected or one that is always offered (Forwarded: the
// records field offices have sent and ESD has yet to receive).
const ALWAYS = ['forwarded'];
const options = computed(() => [
    { value: '', label: 'All', count: total.value.toLocaleString('en-PH') },
    ...Object.entries(props.counts)
        .filter(([status, n]) => n > 0 || status === props.modelValue || ALWAYS.includes(status))
        .map(([status, n]) => ({ value: status, label: statusLabel(status), count: n.toLocaleString('en-PH') })),
]);

const choose = (status) => emit('update:modelValue', status === props.modelValue ? '' : status);
</script>

<template>
    <FilterButtons :model-value="modelValue" :options="options" label="Filter by status" variant="pills" @update:model-value="choose" />
</template>
