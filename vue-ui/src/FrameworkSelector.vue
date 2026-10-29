<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { getFrameworks } from './api';

const selected = defineModel<string[]>({ required: true });

const frameworks = ref<any[]|null>(null);
const error = ref<string|null>(null);

onMounted(() => {
    getFrameworks().then(
        fws => frameworks.value = fws
    ).catch(
        err => error.value = err.message
    );
});

const toggle = (code: string) => {
    selected.value = selected.value.includes(code)
        ? selected.value.filter(c => c !== code)
        : [...selected.value, code];

    console.debug(selected.value);
};

const toggleAll = (event: Event) => {
    const checked = (event.target as HTMLInputElement).checked;
    selected.value = checked && frameworks.value
        ? frameworks.value.map(f => f.frameworkcode)
        : [];
    console.debug(selected.value);
};

</script>

<template>
    <fieldset>
        <legend>Apply to framework(s):</legend>
        <div v-if="error"> {{ error }} </div>
        <div v-if="!error && !frameworks"> Loading... </div>
        <template v-if="frameworks">
            <div>
                <input
                    id="all_frameworks"
                    type="checkbox"
                    :checked="frameworks.length === selected.length"
                    @change="toggleAll"
                />
                <label for="all_frameworks">All</label>
            </div>
        </template>
        <div v-for="fw in frameworks" :key="fw.frameworkcode">
            <input
                :id="`framework_${fw.frameworkcode}`"
                type="checkbox"
                :checked="selected.includes(fw.frameworkcode)"
                @change="toggle(fw.frameworkcode)"
            />
            <label :for="`framework_${fw.frameworkcode}`"> {{ fw.frameworktext }} </label>
        </div>
    </fieldset>
</template>
