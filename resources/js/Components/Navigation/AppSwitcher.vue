<script setup>
import { usePage } from '@inertiajs/vue3';
import Dropdown from '@cscro8/ui/Components/UI/Dropdown.vue';
import Icon from '@cscro8/ui/Components/UI/Icon.vue';

/**
 * The header's "Examination-Related Info. System" switcher (the legacy grid
 * button): a panel of the sister ERIS systems ESD staff move between, plus a
 * way back to the IMIS portal. The links come from the server
 * (config/etts.php) and the switcher is for ESD only.
 */
const page = usePage();
</script>

<template>
    <Dropdown v-if="page.props.relatedSystems?.length" panel-class="w-72 overflow-hidden rounded-xl sm:w-80">
        <template #trigger="{ open, toggle, setTrigger, panelId }">
            <button
                :ref="setTrigger"
                type="button"
                class="flex size-9 items-center justify-center rounded-full text-text hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                :class="open ? 'bg-surface-muted' : ''"
                aria-label="Open application switcher"
                title="Switch application"
                aria-haspopup="true"
                :aria-expanded="open"
                :aria-controls="panelId"
                @click="toggle"
            >
                <Icon name="grid" size="md" />
            </button>
        </template>

        <template #default="{ close }">
            <h2 class="border-b border-border bg-surface-muted px-4 py-3 text-xs font-semibold tracking-wide text-text-muted uppercase">
                Examination-Related Info. System
            </h2>

            <ul class="grid grid-cols-3 gap-1 p-3">
                <li v-for="system in page.props.relatedSystems" :key="system.label">
                    <a
                        :href="system.url"
                        class="flex flex-col items-center gap-2 rounded-lg p-3 text-center hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                        @click="close"
                    >
                        <span class="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-link">
                            <Icon :name="system.icon" size="md" />
                        </span>
                        <span class="text-xs leading-tight font-semibold text-text">{{ system.label }}</span>
                    </a>
                </li>
            </ul>

            <a
                v-if="page.props.imisUrl"
                :href="page.props.imisUrl"
                class="block border-t border-border bg-surface-muted px-4 py-3 text-center text-xs font-semibold tracking-wide text-link uppercase hover:bg-border/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                @click="close"
            >
                Main Portal →
            </a>
        </template>
    </Dropdown>
</template>
