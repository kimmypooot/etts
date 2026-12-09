<script setup>
import Icon from '@cscro8/ui/Components/UI/Icon.vue';

defineProps({
    modelValue: { type: String, default: '' },
    id: { type: String, default: 'search' },
    placeholder: { type: String, default: '' },
});

defineEmits(['update:modelValue']);
</script>

<template>
    <div class="relative">
        <Icon name="search" size="sm" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-text-muted" />
        <input
            :id="id"
            type="search"
            :value="modelValue"
            :placeholder="placeholder"
            class="block w-full form-control py-2 pr-3 pl-9"
            @input="$emit('update:modelValue', $event.target.value)"
        />
    </div>
</template>
