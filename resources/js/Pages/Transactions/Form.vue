<script setup>
import { computed, ref } from 'vue';
import { Head, useForm } from '@inertiajs/vue3';
import StaffLayout from '@/Layouts/StaffLayout.vue';
import PageHeader from '@cscro8/ui/Components/UI/PageHeader.vue';
import Button from '@cscro8/ui/Components/UI/Button.vue';
import Icon from '@cscro8/ui/Components/UI/Icon.vue';
import Alert from '@cscro8/ui/Components/Feedback/Alert.vue';
import Badge from '@cscro8/ui/Components/UI/Badge.vue';
import Card from '@cscro8/ui/Components/UI/Card.vue';
import ErrorSummary from '@cscro8/ui/Components/Feedback/ErrorSummary.vue';
import { useUnsavedChanges } from '@cscro8/ui/Composables/useUnsavedChanges.js';
import Select from '@cscro8/ui/Components/Forms/Select.vue';
import TextInput from '@cscro8/ui/Components/Forms/TextInput.vue';
import Textarea from '@cscro8/ui/Components/Forms/Textarea.vue';
import SignatoryPicker from '@/Components/Transactions/SignatoryPicker.vue';
import FormGroup from '@cscro8/ui/Components/Forms/FormGroup.vue';
import FileInput from '@cscro8/ui/Components/Forms/FileInput.vue';
import TransactionStatusBadge from '@/Components/Transactions/TransactionStatusBadge.vue';
import DocumentLogistics from '@/Components/Transactions/DocumentLogistics.vue';
import { formatNumber } from '@/Utils/format.js';

const props = defineProps({
    mode: { type: String, required: true },
    id: { type: Number, default: null },
    status: { type: String, default: null },
    version: { type: String, default: null },
    record: { type: Object, required: true },
    attachments: { type: Array, default: () => [] },
    options: { type: Object, required: true },
    base: { type: String, default: '/admin/transactions' },
    officeLocked: { type: Boolean, default: false },
    // A record in a final status, or the field office's View Details: shown, never saved.
    readOnly: { type: Boolean, default: false },
    // A view, not a locked edit: there is nothing to revert from here.
    viewOnly: { type: Boolean, default: false },
    canPrint: { type: Boolean, default: true },
    // Receiving a SPELS application: Payment comes first, emphasised.
    paymentFirst: { type: Boolean, default: false },
    // ESD's Receive: "Save and receive" (needs the OR number) next to Save.
    receiveOnSave: { type: Boolean, default: false },
    // SPELS: the Document Logistics side panel (null for other types).
    logistics: { type: Array, default: null },
});

const editing = props.mode === 'edit';
const title = computed(() => (!editing ? 'New transaction' : props.readOnly ? `Transaction #${props.id}` : `Edit transaction #${props.id}`));

// Printing (opens the legacy-format documents in their own tab).
const signatory = ref({ name: '', position: '', office: 'Examination Services Division' });
const hasOriginal = computed(() => props.attachments.some((a) => a.slot === 2));
const isAuthType = computed(() => form.transaction_type.includes('Authentication'));
const openPrint = (path, query = '') => window.open(`${props.base}/${props.id}/${path}${query}`, '_blank', 'noopener');
const printRequestForm = () => openPrint('errf');
const printAuthenticatedCopy = () => {
    if (!signatory.value.name.trim()) return;
    openPrint('authenticated-copy', '?' + new URLSearchParams({ signatory: signatory.value.name, position: signatory.value.position, office: signatory.value.office }));
};

const blank = {
    transaction_type: 'Special Eligibility Application',
    office_id: '',
    lname: '',
    fname: '',
    mname: '',
    extn: '',
    sex: '',
    mobile: '',
    email: '',
    transaction_date: '',
    elig_code: '',
    official_receipt: '',
    or_date: '',
    amount: '',
    remarks: '',
    transaction_details: '',
    coe_copies: 0,
    auth_copies: 0,
    current_address: '',
    civil_status: '',
    date_of_birth: '',
    place_of_birth: '',
    purpose_of_request: '',
    purpose_others: '',
    employment_status: '',
    company_name: '',
    company_address: '',
    used_lastname: '',
    used_firstname: '',
    used_middlename: '',
    used_extn: '',
    used_address: '',
    eligibility: '',
    date_of_exam_issuance: '',
    place_of_exam_issuance: '',
    book: '',
    page: '',
    sequence: '',
    examinee_no: '',
    cert_no: '',
    rating: '',
    effectivity_date: '',
    release_date: '',
    attachment_1: null,
    attachment_2: null,
};

// null from the server becomes '' so every input stays controlled.
const initial = Object.fromEntries(Object.entries({ ...blank, ...props.record }).map(([key, value]) => [key, value ?? (blank[key] ?? '')]));
const form = useForm({ ...initial, version: props.version });
useUnsavedChanges(form);

const isSpels = computed(() => form.transaction_type === 'Special Eligibility Application');
const isIssuance = computed(() => !isSpels.value);
const price = computed(() => (Number(form.coe_copies) || 0) * props.options.prices.coe + (Number(form.auth_copies) || 0) * props.options.prices.auth);

// A SPELS application cannot change into a certification (or the reverse) once filed.
const typeChoices = computed(() =>
    props.options.types.filter((type) => !editing || (type.value === 'Special Eligibility Application') === isSpelsAtLoad),
);
const isSpelsAtLoad = props.record.transaction_type === 'Special Eligibility Application';

const sexOptions = [{ value: '', label: '—' }, { value: 'Male', label: 'Male' }, { value: 'Female', label: 'Female' }];
const civilOptions = ['', 'Single', 'Married', 'Widowed', 'Separated', 'Annulled'].map((value) => ({ value, label: value || '—' }));
const employmentOptions = ['', 'Employed', 'Unemployed', 'Self-Employed', 'Student', 'Retired'].map((value) => ({ value, label: value || '—' }));
const purposeOptions = computed(() => [
    { value: '', label: '—' },
    ...props.options.purposes.map((value) => ({ value, label: value })),
    { value: 'Others', label: 'Others' },
]);
const eligibilityOptions = computed(() => [{ value: '', label: 'Choose an eligibility…' }, ...props.options.eligibilities]);
// Certification and authentication: the titles and places from Settings.
const issuanceEligibilityOptions = computed(() => [{ value: '', label: '—' }, ...props.options.issuanceEligibilities]);
const examCenterOptions = computed(() => [{ value: '', label: '—' }, ...props.options.examCenters]);

const submit = (receive = false) => {
    if (props.readOnly) return;

    const options = { preserveScroll: true, forceFormData: true };

    if (editing) {
        form.transform((data) => ({ ...data, _method: 'put', ...(receive ? { receive: 1 } : {}) })).post(`${props.base}/${props.id}`, options);
    } else {
        form.post(props.base, options);
    }
};

const walkIn = computed(() => editing && !props.readOnly && isSpels.value && props.status === 'submitted');

</script>

<template>
    <Head :title="title" />

    <StaffLayout>
        <PageHeader
            :title="title"
            :breadcrumbs="[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Transactions', href: props.base }, { label: editing ? `#${id}` : 'New' }]"
        >
            <template v-if="editing" #actions>
                <TransactionStatusBadge :status="status" />
            </template>
        </PageHeader>

        <ErrorSummary :errors="form.errors" class="mb-6" />
        <Alert v-if="readOnly" tone="info" class="mb-6">
            <template v-if="viewOnly">This record is {{ status.toLowerCase() }}. You can view it but not change it.</template>
            <template v-else>This record is {{ status.toLowerCase() }}, so its details are locked. To correct them, revert it on the transactions board first.</template>
        </Alert>
        <Alert v-if="walkIn" tone="info" class="mb-6">
            This application was filed at ESD and has not been received yet. Saving it with an OR number confirms the walk-in and marks it received.
        </Alert>

        <div :class="logistics ? 'gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_18rem]' : ''">
        <form class="max-w-5xl min-w-0" @submit.prevent="submit()">
            <!-- Read-only: the browser disables every control inside; links to files still open. -->
            <fieldset :disabled="readOnly" class="flex min-w-0 flex-col">
            <Card title="Applicant" class="mb-6">
                <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <TextInput id="lname" v-model="form.lname" label="Last name" required :error="form.errors.lname" />
                    <TextInput id="fname" v-model="form.fname" label="First name" required :error="form.errors.fname" />
                    <TextInput id="mname" v-model="form.mname" label="Middle name" :error="form.errors.mname" />
                    <TextInput id="extn" v-model="form.extn" label="Extension (Jr., III)" :error="form.errors.extn" />
                    <FormGroup id="sex" label="Sex" :error="form.errors.sex">
                        <Select id="sex" v-model="form.sex" :options="sexOptions" />
                    </FormGroup>
                    <TextInput id="mobile" v-model="form.mobile" label="Mobile number" :error="form.errors.mobile" />
                    <TextInput id="email" v-model="form.email" type="email" label="Email" :error="form.errors.email" class="sm:col-span-2" />
                </div>
            </Card>

            <Card title="Transaction" class="mb-6">
                <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <FormGroup id="transaction_type" label="Type" required :error="form.errors.transaction_type">
                        <Select id="transaction_type" v-model="form.transaction_type" :options="typeChoices" />
                    </FormGroup>
                    <FormGroup id="office_id" label="Office" required :error="form.errors.office_id">
                        <Select id="office_id" v-model="form.office_id" :options="options.offices" :disabled="officeLocked" />
                    </FormGroup>
                    <TextInput id="transaction_date" v-model="form.transaction_date" type="date" label="Date filed" required :error="form.errors.transaction_date" />
                    <FormGroup v-if="isSpels" id="elig_code" label="Eligibility" required :error="form.errors.elig_code" class="sm:col-span-2">
                        <Select id="elig_code" v-model="form.elig_code" :options="eligibilityOptions" />
                    </FormGroup>
                </div>
                <Alert v-if="isSpels && !readOnly" tone="info" class="mt-4">
                    An applicant may hold only one approved application per eligibility. If one is already on file, saving is refused.
                </Alert>
            </Card>

            <!-- Receiving: the client pays before the application can proceed, so Payment moves to the top. -->
            <Card title="Payment" class="mb-6" :class="paymentFirst ? 'order-first border-2 border-primary bg-primary/5' : ''">
                <template v-if="paymentFirst" #actions><Badge tone="info" pill>Required first</Badge></template>
                <p v-if="paymentFirst" class="-mt-2 mb-4 text-sm text-text">
                    The client pays before this application can proceed. Enter the OR number from the official receipt.
                </p>
                <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <TextInput id="official_receipt" v-model="form.official_receipt" label="OR number" :error="form.errors.official_receipt" />
                    <TextInput id="or_date" v-model="form.or_date" type="date" label="OR date" :error="form.errors.or_date" />
                    <TextInput v-if="isSpels" id="amount" v-model="form.amount" type="number" step="0.01" label="Amount (₱)" :error="form.errors.amount" />
                    <template v-else>
                        <TextInput id="coe_copies" v-model="form.coe_copies" type="number" label="Certificate copies" :error="form.errors.coe_copies" />
                        <TextInput id="auth_copies" v-model="form.auth_copies" type="number" label="Authentication copies" :error="form.errors.auth_copies" />
                    </template>
                </div>
                <p v-if="isIssuance" class="mt-3 text-sm text-text-muted">
                    ₱{{ options.prices.coe }} per certificate and ₱{{ options.prices.auth }} per authentication.
                    <template v-if="price > 0"><strong class="text-text">Total ₱{{ formatNumber(price) }}</strong>.</template>
                    <template v-else-if="editing">Leave both at 0 to keep the amount already on file.</template>
                </p>
            </Card>

            <Card v-if="isIssuance" title="Request form" class="mb-6">
                <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <FormGroup id="current_address" label="Current address" :error="form.errors.current_address" class="sm:col-span-2 lg:col-span-3">
                        <Textarea id="current_address" v-model="form.current_address" :rows="2" :maxlength="500" />
                    </FormGroup>
                    <FormGroup id="civil_status" label="Civil status" :error="form.errors.civil_status">
                        <Select id="civil_status" v-model="form.civil_status" :options="civilOptions" />
                    </FormGroup>
                    <TextInput id="date_of_birth" v-model="form.date_of_birth" type="date" label="Date of birth" :error="form.errors.date_of_birth" />
                    <TextInput id="place_of_birth" v-model="form.place_of_birth" label="Place of birth" :error="form.errors.place_of_birth" />
                    <FormGroup id="employment_status" label="Employment status" :error="form.errors.employment_status">
                        <Select id="employment_status" v-model="form.employment_status" :options="employmentOptions" />
                    </FormGroup>
                    <TextInput id="company_name" v-model="form.company_name" label="Company / agency" :error="form.errors.company_name" />
                    <TextInput id="company_address" v-model="form.company_address" label="Company address" :error="form.errors.company_address" />
                    <FormGroup id="purpose_of_request" label="Purpose of request" :error="form.errors.purpose_of_request">
                        <Select id="purpose_of_request" v-model="form.purpose_of_request" :options="purposeOptions" />
                    </FormGroup>
                    <TextInput v-if="form.purpose_of_request === 'Others'" id="purpose_others" v-model="form.purpose_others" label="Please specify" :error="form.errors.purpose_others" class="lg:col-span-2" />
                </div>

                <h3 class="mt-6 mb-3 text-sm font-semibold text-text">Name used when the eligibility was granted (if different)</h3>
                <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <TextInput id="used_lastname" v-model="form.used_lastname" label="Last name" :error="form.errors.used_lastname" />
                    <TextInput id="used_firstname" v-model="form.used_firstname" label="First name" :error="form.errors.used_firstname" />
                    <TextInput id="used_middlename" v-model="form.used_middlename" label="Middle name" :error="form.errors.used_middlename" />
                    <TextInput id="used_extn" v-model="form.used_extn" label="Extension" :error="form.errors.used_extn" />
                </div>

                <h3 class="mt-6 mb-3 text-sm font-semibold text-text">Eligibility record</h3>
                <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <FormGroup id="eligibility" label="Eligibility" :error="form.errors.eligibility" class="lg:col-span-2">
                        <Select id="eligibility" v-model="form.eligibility" :options="issuanceEligibilityOptions" :invalid="!!form.errors.eligibility" />
                    </FormGroup>
                    <TextInput id="date_of_exam_issuance" v-model="form.date_of_exam_issuance" type="date" label="Date of exam / issuance" :error="form.errors.date_of_exam_issuance" />
                    <FormGroup id="place_of_exam_issuance" label="Place of exam / issuance" :error="form.errors.place_of_exam_issuance">
                        <Select id="place_of_exam_issuance" v-model="form.place_of_exam_issuance" :options="examCenterOptions" :invalid="!!form.errors.place_of_exam_issuance" />
                    </FormGroup>
                    <TextInput id="book" v-model="form.book" label="Book" :error="form.errors.book" />
                    <TextInput id="page" v-model="form.page" label="Page" :error="form.errors.page" />
                    <TextInput id="sequence" v-model="form.sequence" label="Sequence" :error="form.errors.sequence" />
                    <TextInput id="examinee_no" v-model="form.examinee_no" label="Examinee number" :error="form.errors.examinee_no" />
                    <TextInput id="cert_no" v-model="form.cert_no" label="Certificate number" :error="form.errors.cert_no" />
                    <TextInput id="rating" v-model="form.rating" label="Rating" :error="form.errors.rating" />
                    <TextInput id="effectivity_date" v-model="form.effectivity_date" type="date" label="Effectivity date" :error="form.errors.effectivity_date" />
                    <TextInput id="release_date" v-model="form.release_date" type="date" label="Release date" :error="form.errors.release_date" />
                </div>
            </Card>

            <Card v-if="isIssuance" title="Attachments" class="mb-6">
                <p class="mb-4 text-sm text-text-muted">PDF, JPG or PNG, up to {{ Math.round(options.maxKb / 1024) }} MB each. Uploading a file replaces the one on record. Files are private and every view is logged.</p>
                <div class="grid gap-4 sm:grid-cols-2">
                    <FormGroup v-for="slot in [1, 2]" :id="`attachment_${slot}`" :key="slot" :label="`Attachment ${slot}`" :error="form.errors[`attachment_${slot}`]">
                        <FileInput v-if="!readOnly" :id="`attachment_${slot}`" v-model="form[`attachment_${slot}`]" accept=".pdf,.jpg,.jpeg,.png" :invalid="!!form.errors[`attachment_${slot}`]" />
                        <a
                            v-for="existing in attachments.filter((a) => a.slot === slot)"
                            :key="existing.slot"
                            :href="existing.url"
                            target="_blank"
                            rel="noopener"
                            class="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-link hover:underline"
                        >
                            <Icon name="externalLink" size="sm" />
                            View current file ({{ existing.type.toUpperCase() }})
                        </a>
                        <p v-if="readOnly && !attachments.some((a) => a.slot === slot)" class="text-sm text-text-muted">No file</p>
                    </FormGroup>
                </div>
            </Card>

            <Card title="Notes" class="mb-6">
                <div class="grid gap-4">
                    <FormGroup id="transaction_details" label="Details" :error="form.errors.transaction_details">
                        <Textarea id="transaction_details" v-model="form.transaction_details" :rows="2" :maxlength="500" />
                    </FormGroup>
                    <FormGroup id="remarks" label="Remarks" :error="form.errors.remarks">
                        <Textarea id="remarks" v-model="form.remarks" :rows="3" :maxlength="1000" />
                    </FormGroup>
                </div>
            </Card>

            </fieldset>

            <Card v-if="editing && isIssuance && canPrint" title="Printing" class="mb-6">
                <p class="mb-4 text-sm text-text-muted">Print from the saved record.<template v-if="!readOnly"> Save your changes first.</template></p>
                <div class="grid gap-6 lg:grid-cols-2">
                    <div>
                        <h3 class="mb-1 text-sm font-semibold text-text">Request form (ERRF)</h3>
                        <p class="mb-3 text-sm text-text-muted">The Eligibility/Exam Records Request Form with the applicant's details, the master-list data and the verifier boxes.</p>
                        <Button type="button" variant="secondary" @click="printRequestForm"><Icon name="printer" size="sm" />Print request form</Button>
                    </div>
                    <div v-if="isAuthType">
                        <h3 class="mb-1 text-sm font-semibold text-text">Authenticated copy</h3>
                        <p v-if="!hasOriginal" class="text-sm text-text-muted">Upload the original document as Attachment 2 and save, to print the authenticated copy.</p>
                        <template v-else>
                            <p class="mb-3 text-sm text-text-muted">Prints Attachment 2 with the "Certified Authenticated Copy" stamp, the O.R. number and a QR code of this record.</p>
                            <SignatoryPicker v-model="signatory" class="mb-3" />
                            <Button type="button" variant="secondary" :disabled="!signatory.name.trim()" @click="printAuthenticatedCopy"><Icon name="printer" size="sm" />Print authenticated copy</Button>
                        </template>
                    </div>
                </div>
            </Card>

            <div class="flex items-center justify-end gap-2">
                <Button v-if="readOnly" variant="secondary" :href="props.base">Back to transactions</Button>
                <template v-else>
                    <Button variant="secondary" :href="props.base">Cancel</Button>
                    <Button type="submit" :variant="receiveOnSave ? 'secondary' : 'primary'" :loading="form.processing">{{ editing ? 'Save changes' : 'Create transaction' }}</Button>
                    <Button v-if="receiveOnSave" type="button" :loading="form.processing" :disabled="!form.official_receipt" title="Needs the OR number" @click="submit(true)">
                        <Icon name="check" size="sm" />Save and receive
                    </Button>
                </template>
            </div>
        </form>

        <DocumentLogistics v-if="logistics" :steps="logistics" />
        </div>
    </StaffLayout>
</template>
