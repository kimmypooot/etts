<script setup>
import { computed } from 'vue';
import TextInput from '@cscro8/ui/Components/Forms/TextInput.vue';
import FormGroup from '@cscro8/ui/Components/Forms/FormGroup.vue';
import Textarea from '@cscro8/ui/Components/Forms/Textarea.vue';
import Select from '@cscro8/ui/Components/Forms/Select.vue';
import { civilOptions, employmentOptions, sexOptions } from './options.js';

const props = defineProps({
    form: { type: Object, required: true },
    options: { type: Object, required: true },
    readonly: { type: Boolean, default: false },
});

const purposeOptions = computed(() => [
    { value: '', label: '—' },
    ...props.options.purposes.map((value) => ({ value, label: value })),
    { value: 'Others', label: 'Others' },
]);
</script>

<template>
    <fieldset :disabled="readonly" class="space-y-6">
        <legend class="sr-only">Personal information</legend>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <TextInput id="lname" v-model="form.lname" label="Last name" required :error="form.errors.lname" />
            <TextInput id="fname" v-model="form.fname" label="First name" required :error="form.errors.fname" />
            <TextInput id="mname" v-model="form.mname" label="Middle name" :error="form.errors.mname" />
            <TextInput id="extn" v-model="form.extn" label="Extension (Jr., III)" :error="form.errors.extn" />
            <TextInput id="date_of_birth" v-model="form.date_of_birth" type="date" label="Date of birth" :error="form.errors.date_of_birth" />
            <TextInput id="place_of_birth" v-model="form.place_of_birth" label="Place of birth" :error="form.errors.place_of_birth" />
            <FormGroup id="sex" label="Sex" :error="form.errors.sex">
                <Select id="sex" v-model="form.sex" :options="sexOptions" />
            </FormGroup>
            <FormGroup id="civil_status" label="Civil status" :error="form.errors.civil_status">
                <Select id="civil_status" v-model="form.civil_status" :options="civilOptions" />
            </FormGroup>
            <FormGroup id="current_address" label="Current address" :error="form.errors.current_address" class="sm:col-span-2 lg:col-span-4">
                <Textarea id="current_address" v-model="form.current_address" :rows="2" :maxlength="500" />
            </FormGroup>
            <TextInput id="mobile" v-model="form.mobile" label="Mobile number" :error="form.errors.mobile" />
            <TextInput id="email" v-model="form.email" type="email" label="Email" :error="form.errors.email" class="lg:col-span-3" />
        </div>

        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <FormGroup id="purpose_of_request" label="Purpose of request" required :error="form.errors.purpose_of_request" class="lg:col-span-2">
                <Select id="purpose_of_request" v-model="form.purpose_of_request" :options="purposeOptions" />
            </FormGroup>
            <TextInput
                v-if="form.purpose_of_request === 'Others'"
                id="purpose_others"
                v-model="form.purpose_others"
                label="Please specify"
                required
                :error="form.errors.purpose_others"
                class="lg:col-span-2"
            />
        </div>

        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <FormGroup id="employment_status" label="Employment status" :error="form.errors.employment_status">
                <Select id="employment_status" v-model="form.employment_status" :options="employmentOptions" />
            </FormGroup>
            <TextInput id="company_name" v-model="form.company_name" label="Company / agency" :error="form.errors.company_name" />
            <TextInput id="company_address" v-model="form.company_address" label="Company address" :error="form.errors.company_address" class="sm:col-span-2" />
        </div>
    </fieldset>
</template>
