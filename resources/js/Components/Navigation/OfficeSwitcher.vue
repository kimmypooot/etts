<script setup>
import { computed } from 'vue';
import { router, usePage } from '@inertiajs/vue3';
import Dropdown from '@cscro8/ui/Components/UI/Dropdown.vue';
import Icon from '@cscro8/ui/Components/UI/Icon.vue';

/**
 * For someone who works as more than one office: shows the one they are acting
 * as and lets them move to another. The offices come from the server, which
 * refuses any other (OfficeController); nothing renders for everyone else.
 */
const page = usePage();
const offices = computed(() => page.props.auth.user?.offices ?? []);
const current = computed(() => page.props.auth.user?.office);

const choose = (office, close) => {
    close();
    if (office.id !== current.value?.id) router.post('/office', { office_id: office.id });
};
</script>

<template>
    <Dropdown v-if="offices.length > 1" panel-class="w-72 overflow-hidden rounded-xl">
        <template #trigger="{ open, toggle, setTrigger, panelId }">
            <button
                :ref="setTrigger"
                type="button"
                class="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                :class="open ? 'bg-surface-muted' : ''"
                aria-label="Switch office"
                title="Switch office"
                aria-haspopup="true"
                :aria-expanded="open"
                :aria-controls="panelId"
                @click="toggle"
            >
                <Icon name="building" size="sm" class="text-link" />
                <span class="hidden flex-col text-left leading-tight sm:flex">
                    <span class="text-2xs tracking-wide text-text-muted uppercase">Working as</span>
                    <span class="font-semibold text-text">{{ current?.code ?? 'Choose office' }}</span>
                </span>
                <span class="font-semibold text-text sm:hidden">{{ current?.code }}</span>
                <Icon name="chevronDown" size="sm" class="shrink-0 text-text-muted" />
            </button>
        </template>

        <template #default="{ close }">
            <h2 class="border-b border-border bg-surface-muted px-4 py-3 text-xs font-semibold tracking-wide text-text-muted uppercase">
                Switch office
            </h2>
            <ul class="py-1">
                <li v-for="office in offices" :key="office.id">
                    <button
                        type="button"
                        class="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-surface-muted focus:bg-surface-muted focus:outline-none"
                        :aria-current="office.id === current?.id ? 'true' : undefined"
                        @click="choose(office, close)"
                    >
                        <span class="min-w-0 flex-1">
                            <span class="block font-semibold text-text">{{ office.name }}</span>
                            <span class="block text-xs text-text-muted">{{ office.code }}</span>
                        </span>
                        <span v-if="office.id === current?.id" class="text-xs font-semibold text-link">Current</span>
                    </button>
                </li>
            </ul>
        </template>
    </Dropdown>
</template>
