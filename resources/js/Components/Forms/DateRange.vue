<script setup>
import DatePicker from '@cscro8/ui/Components/Forms/DatePicker.vue';

/** A from/to date pair for a FilterField (label it with `forId="from"`). */
defineProps({
    from: { type: String, default: '' },
    to: { type: String, default: '' },
    idFrom: { type: String, default: 'from' },
    idTo: { type: String, default: 'to' },
});

defineEmits(['update:from', 'update:to']);
</script>

<template>
    <div class="flex min-w-0 items-center gap-2">
        <DatePicker :id="idFrom" class="min-w-0 flex-1" :model-value="from" :max="to || null" aria-label="From" @update:model-value="$emit('update:from', $event ?? '')" />
        <span class="text-text-muted" aria-hidden="true">–</span>
        <DatePicker :id="idTo" class="min-w-0 flex-1" :model-value="to" :min="from || null" aria-label="To" @update:model-value="$emit('update:to', $event ?? '')" />
    </div>
</template>
