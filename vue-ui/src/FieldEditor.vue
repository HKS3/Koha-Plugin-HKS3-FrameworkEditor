<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { getAuthorisedValues } from './api';
import type { FieldSettings } from './api';

const settings = defineModel<FieldSettings>({ required: true });
defineProps<{
    canLoadFromFramework: boolean,
    cannotLoadReason: string|null,
}>();
const emit = defineEmits({
    loadFromFramework: null,
});

const authorisedValues = ref<string[]|null>(null);
const error            = ref<string|null>(null);

onMounted(() => {
    getAuthorisedValues().then(v => authorisedValues.value = v).catch(err => error.value = err.message);
});
</script>

<template>
    <fieldset>
        <legend>
            Field settings:
        </legend>
        <div>
            <button type="button"
                :disabled="!canLoadFromFramework"
                :title="cannotLoadReason || ''"
                @click="emit('loadFromFramework')"
            >
                Load from framework
            </button>
            <div v-if="!canLoadFromFramework" style="font-size: x-small;">
                Unavailable: {{ cannotLoadReason }}
            </div>
        </div>

        <div class="grid">
            <label for="liblibrarian"> Description (staff) </label>
            <input id="liblibrarian" type="text" v-model="settings.liblibrarian" />

            <label for="libopac"> Description (OPAC) </label>
            <input id="libopac" type="text" v-model="settings.libopac" />

            <label for="repeatable"> Repeatable </label>
            <input id="repeatable" type="checkbox" v-model="settings.repeatable" />

            <label for="mandatory"> Mandatory </label>
            <input id="mandatory" type="checkbox" v-model="settings.mandatory" />

            <label for="important"> Important </label>
            <input id="important" type="checkbox" v-model="settings.important" />

            <label for="ind1_defaultvalue"> First indicator default value </label>
            <input id="ind1_defaultvalue" type="text" v-model="settings.ind1_defaultvalue" maxlength="1" size="1" />

            <label for="ind2_defaultvalue"> Second indicator default value </label>
            <input id="ind2_defaultvalue" type="text" v-model="settings.ind2_defaultvalue" maxlength="1" size="1" />

            <label for="authorised_value"> Authorised value </label>
            <select
                id="authorised_value"
                :disabled="!authorisedValues"
                v-model="settings.authorised_value"
            >
                <option v-if="!authorisedValues"> Loading... </option>
                <option v-for="av in authorisedValues" :key="av" :value="av"> {{ av }} </option>
            </select>
        </div>
    </fieldset>
</template>

<style scoped>
.grid {
    display: grid;
    grid-template-columns: 1fr max-content;
    gap: 5px;
    justify-items: start;
}
</style>
