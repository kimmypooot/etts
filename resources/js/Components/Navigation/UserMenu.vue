<script setup>
import { ref } from 'vue';
import { router, usePage } from '@inertiajs/vue3';
import Dropdown from '@cscro8/ui/Components/UI/Dropdown.vue';
import Icon from '@cscro8/ui/Components/UI/Icon.vue';
import UserAvatar from '@cscro8/ui/Components/UI/UserAvatar.vue';
import ConfirmDialog from '@cscro8/ui/Components/Feedback/ConfirmDialog.vue';
import { useTheme } from '../../Composables/useTheme';
import { firstName, useSplash } from '../../Composables/useSplash';

/**
 * The account menu, after IMIS's (Components/Navigation/UserMenu.vue):
 * who you are and your ETTS role, the appearance (light, dark, auto), a way
 * back to IMIS (where accounts and roles are managed), and Sign out
 * (confirmed).
 */
const props = defineProps({
    user: {
        type: Object,
        required: true,
        /** { name, username, email, photo_url, role_label } */
    },
});

const { theme, setTheme } = useTheme();
const themeOptions = [
    { value: 'light', label: 'Light', icon: 'sun' },
    { value: 'dark', label: 'Dark', icon: 'moon' },
    { value: 'system', label: 'Auto', icon: 'desktop' },
];

const page = usePage();
const { show: showSplash, hide: hideSplash } = useSplash();
const confirmingLogout = ref(false);

const requestLogout = (close) => {
    close();
    confirmingLogout.value = true;
};

// As in IMIS: the "Signing Out" splash, a short hold so it can be read, then
// it stays up until the sign-in page has rendered underneath it.
const logout = () => {
    confirmingLogout.value = false;
    showSplash({
        title: 'Signing Out',
        subtitle: 'See you soon, {name}',
        name: firstName(props.user.name),
        note: 'Redirecting to the sign-in page…',
    });

    window.setTimeout(() => {
        router.post('/logout', {}, { onFinish: () => hideSplash(500) });
    }, 700);
};

const itemClass =
    'flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-text hover:bg-surface-muted focus:bg-surface-muted focus:outline-none';
const groupClass = 'border-b border-border py-1';
</script>

<template>
    <div>
        <Dropdown panel-class="w-64 py-1">
            <template #trigger="{ open, toggle, setTrigger, panelId }">
                <button
                    :ref="setTrigger"
                    type="button"
                    class="group flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                    :aria-label="`Account menu for ${user.name}`"
                    :title="user.name"
                    :aria-expanded="open"
                    :aria-controls="panelId"
                    @click="toggle"
                >
                    <UserAvatar :name="user.name" :photo-url="user.photo_url" highlight />
                    <span class="hidden flex-col whitespace-nowrap text-left leading-tight sm:flex">
                        <span class="font-semibold text-text">{{ user.name }}</span>
                        <span class="text-xs text-text-muted">{{ user.role_label }}</span>
                    </span>
                    <Icon name="chevronDown" size="sm" class="shrink-0 text-text-muted" />
                </button>
            </template>

            <template #default="{ close }">
                <div class="border-b border-border px-3 py-2">
                    <p class="text-sm font-semibold break-words text-text">{{ user.name }}</p>
                    <p class="text-xs font-medium text-link">ETTS {{ user.role_label }}</p>
                    <p class="text-xs break-all text-text-muted">@{{ user.username }}<template v-if="user.email"> · {{ user.email }}</template></p>
                </div>

                <div class="border-b border-border px-3 py-2" role="group" aria-label="Appearance">
                    <p class="mb-1.5 text-xs font-semibold tracking-wide text-text-muted uppercase">Appearance</p>
                    <div class="grid grid-cols-3 gap-1 rounded-md bg-surface-muted p-1">
                        <button
                            v-for="option in themeOptions"
                            :key="option.value"
                            type="button"
                            class="flex items-center justify-center gap-1 rounded px-2 py-1 text-xs font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                            :class="theme === option.value ? 'bg-surface text-link' : 'text-text-muted hover:text-text'"
                            :aria-pressed="theme === option.value"
                            @click="setTheme(option.value)"
                        >
                            <Icon :name="option.icon" size="sm" />
                            {{ option.label }}
                        </button>
                    </div>
                </div>

                <div role="group" aria-label="Elsewhere" :class="groupClass">
                    <a v-if="page.props.imisUrl" :href="page.props.imisUrl" :class="itemClass" @click="close">
                        <Icon name="home" size="sm" />
                        Back to IMIS
                    </a>
                </div>

                <div class="pt-1">
                    <button type="button" :class="itemClass" @click="requestLogout(close)">
                        <Icon name="logout" size="sm" />
                        Sign out
                    </button>
                </div>
            </template>
        </Dropdown>

        <ConfirmDialog
            :open="confirmingLogout"
            title="Sign out of ETTS?"
            :danger="false"
            confirm-label="Sign out"
            @confirm="logout"
            @cancel="confirmingLogout = false"
        >
            To come back, open ETTS from IMIS.
        </ConfirmDialog>
    </div>
</template>
