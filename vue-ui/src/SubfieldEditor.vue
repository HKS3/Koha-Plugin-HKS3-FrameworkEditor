<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { getValueBuilders, getAuthorisedValues, getAuthTypeCodes } from './api';
import { EditedSettings } from './utils';

const settings = defineModel<EditedSettings>({ required: true });
defineProps<{
    canLoadFromFramework: boolean,
    cannotLoadReason: string|null,
}>();
const emit = defineEmits({
    loadFromFramework: null,
});

const valueBuilders    = ref<string[]|null>(null);
const authorisedValues = ref<string[]|null>(null);
const authTypeCodes    = ref<string[]|null>(null);
const error            = ref<string|null>(null);

onMounted(() => {
    getValueBuilders().then(v => valueBuilders.value = v).catch(err => error.value = err.message);
    getAuthorisedValues().then(v => authorisedValues.value = v).catch(err => error.value = err.message);
    getAuthTypeCodes().then(v => authTypeCodes.value = v).catch(err => error.value = err.message);
});

type Section = 'basic'|'advanced'|'other';
const toggleDetails = (id: Section, e: any) => {
    settings.value[id].enabled = e.target.open;
};
</script>

<template>
    <fieldset>
        <legend>
            Subfield settings:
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
        <details id="basicDetails" :open="settings.basic.enabled" @toggle="(e: any) => toggleDetails('basic', e)">
            <summary> Basic constraints </summary>
            <div class="grid">
                <label for="liblibrarian"> Description (staff) </label>
                <input id="liblibrarian" type="text" v-model="settings.basic.liblibrarian" />

                <label for="libopac"> Description (OPAC) </label>
                <input id="libopac" type="text" v-model="settings.basic.libopac" />

                <label for="repeatable"> Repeatable </label>
                <input id="repeatable" type="checkbox" v-model="settings.basic.repeatable" />

                <label for="mandatory"> Mandatory </label>
                <input id="mandatory" type="checkbox" v-model="settings.basic.mandatory" />

                <label for="important"> Important </label>
                <input id="important" type="checkbox" v-model="settings.basic.important" />
            </div>
        </details>

        <details id="advancedDetails" :open="settings.advanced.enabled" @toggle="(e: any) => toggleDetails('advanced', e)">
            <summary> Advanced constraints </summary>
            <div class="grid">
                <label for="defaultvalue"> Default value </label>
                <input id="defaultvalue" type="text" v-model="settings.advanced.defaultValue" />

                <label for="staff"> Visible in Staff </label>
                <input id="staff" type="checkbox" v-model="settings.advanced.staff" />

                <label for="opac"> Visible in OPAC </label>
                <input id="opac" type="checkbox" v-model="settings.advanced.opac" />

                <label for="editor"> Visible in Editor </label>
                <input id="editor" type="checkbox" v-model="settings.advanced.editor" />

                <label for="collapsed"> Collapsed </label>
                <input id="collapsed" type="checkbox" v-model="settings.advanced.collapsed" />
            </div>
        </details>

        <details id="otherDetails" :open="settings.other.enabled" @toggle="(e: any) => toggleDetails('other', e)">
            <summary> Other options </summary>
            <div class="grid">
                <label for="authorised_value"> Authorised value </label>
                <select
                    id="authorised_value"
                    :disabled="!authorisedValues"
                    v-model="settings.other.authorised_value"
                >
                    <option v-if="!authorisedValues"> Loading... </option>
                    <option v-for="av in authorisedValues" :key="av" :value="av"> {{ av }} </option>
                </select>

                <label for="authtypecode"> Thesaurus </label>
                <select
                    id="authtypecode"
                    :disabled="!authTypeCodes"
                    v-model="settings.other.authtypecode"
                >
                    <option v-if="!authTypeCodes"> Loading... </option>
                    <option v-for="atc in authTypeCodes" :key="atc" :value="atc"> {{ atc }} </option>
                </select>

                <label for="valueBuilder"> Value builder </label>
                <select
                    id="valueBuilder"
                    :disabled="!valueBuilders"
                    v-model="settings.other.value_builder"
                >
                    <option v-if="!valueBuilders"> Loading... </option>
                    <option v-for="vb in valueBuilders" :key="vb" :value="vb"> {{ vb }} </option>
                </select>
            </div>
        </details>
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
