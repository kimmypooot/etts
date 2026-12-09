<script setup>
import { onBeforeUnmount, onMounted } from 'vue';
import { usePage } from '@inertiajs/vue3';
import AppShell from '@cscro8/ui/Layouts/AppShell.vue';
import { focusFirstErrorAfterInvalidSubmits } from '@cscro8/ui/Utils/focusFirstError.js';
import UserMenu from '../Components/Navigation/UserMenu.vue';
import AppSwitcher from '../Components/Navigation/AppSwitcher.vue';
import OfficeSwitcher from '../Components/Navigation/OfficeSwitcher.vue';
import { useAuthorization } from '../Composables/useAuthorization';

/**
 * The staff shell: the shared AppShell (@cscro8/ui) that IMIS runs on, filled
 * with ETTS's brand, office and app switchers and account menu. The navy
 * sidebar docks on desktop (remembered per browser) and overlays on smaller
 * screens. Server flash messages show as toasts (the kit's DialogHost, mounted
 * in app.js).
 */
// The legacy ETTS sidebar order: Dashboard, then the field office's own
// pages, ESD's Transactions (Active / History / Deleted, Transmittals,
// Activity log), Statistics and Settings. Pages that are new in this version
// sit with their closest relative.
const navItems = [
    { label: 'Dashboard', href: '/dashboard', icon: 'home' },
    {
        group: 'Field Office',
        icon: 'building',
        static: true,
        items: [
            { label: 'Active transactions', href: '/fo/transactions', icon: 'clipboard', permission: 'fo.portal' },
            { label: 'Transaction history', href: '/fo/transactions?board=history', icon: 'clipboard', permission: 'fo.portal' },
            { label: 'Deleted transactions', href: '/fo/deleted', icon: 'archive', permission: 'fo.portal' },
            { label: 'Transmittals', href: '/fo/transmittals', icon: 'envelope', permission: 'fo.portal' },
        ],
    },
    {
        group: 'Transactions',
        icon: 'clipboard',
        static: true,
        items: [
            { label: 'Active', href: '/admin/transactions', icon: 'clipboard', permission: 'transactions.view' },
            { label: 'History', href: '/admin/transactions?board=history', icon: 'clipboard', permission: 'transactions.view' },
            { label: 'Deleted', href: '/admin/archive', icon: 'archive', permission: 'archive.view' },
            { label: 'Transmittals', href: '/admin/transmittals', icon: 'envelope', permission: 'transmittals.view' },
            { label: 'Activity Log', href: '/admin/activity', icon: 'activity', permission: 'activity.view' },
        ],
    },
    {
        group: 'Statistics',
        icon: 'chartBar',
        static: true,
        items: [
            { label: 'Special Eligibility', href: '/admin/statistics', icon: 'chartBar', permission: 'transactions.view' },
            { label: 'Issuance & Authentication', href: '/admin/statistics?category=coe_auth', icon: 'documentText', permission: 'transactions.view' },
            { label: 'Duplicate Audit', href: '/admin/audit/duplicates', icon: 'shield', permission: 'transactions.view' },
        ],
    },
    {
        group: 'Settings',
        icon: 'cog',
        static: true,
        items: [
            { label: 'Eligibility Types', href: '/admin/eligibilities', icon: 'tag', permission: 'eligibilities.manage' },
            { label: 'Places of Examination', href: '/admin/exam-centers', icon: 'globe', permission: 'examCenters.manage' },
            { label: 'Kiosks', href: '/admin/kiosks', icon: 'desktop', permission: 'kiosks.manage' },
            { label: 'Staff', href: '/admin/users', icon: 'users', permission: 'activity.view' },
            { label: 'Sync from Legacy', href: '/admin/legacy-sync', icon: 'refresh', permission: 'activity.view' },
        ],
    },
];

// Not a CSS asset: served as is from public/.
const logo = '/images/csc-logo.png';

const page = usePage();
const { can, canAny } = useAuthorization();

/** Who may see an entry. UX only: every route authorizes on its own. */
const isPermitted = (item) => {
    if (!item.permission) {
        return true;
    }

    return Array.isArray(item.permission) ? canAny(item.permission) : can(item.permission);
};

let removeErrorFocus;
onMounted(() => (removeErrorFocus = focusFirstErrorAfterInvalidSubmits()));
onBeforeUnmount(() => removeErrorFocus?.());

const nav = { isPermitted, storageKey: 'etts.nav-open' };
</script>

<template>
    <AppShell :nav-items="navItems" variant="portal" storage-key="etts.sidebar-open" default-open :nav="nav">
        <template #brand>
            <img :src="logo" alt="CSC" class="h-9 w-auto" />
            <span class="leading-tight">
                <span class="block text-lg font-semibold text-link">ETTS</span>
                <span class="hidden text-xs text-text-muted sm:block">ESD Transactions Tracking System</span>
            </span>
        </template>

        <template #actions>
            <OfficeSwitcher />
            <AppSwitcher />
            <UserMenu v-if="page.props.auth.user" :user="page.props.auth.user" />
        </template>

        <template #sidebar-footer>
            <div class="px-3 text-xs leading-relaxed text-white/70">
                <p class="font-medium">ETTS · ESD</p>
                <p>CSC Regional Office VIII</p>
            </div>
        </template>

        <slot />
    </AppShell>
</template>
