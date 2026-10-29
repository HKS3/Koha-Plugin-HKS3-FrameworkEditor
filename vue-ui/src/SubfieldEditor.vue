<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { fieldsToHidden } from './utils';
import { getValueBuilders, getAuthorisedValues, getAuthTypeCodes } from './api';

const settings = defineModel<any>({ required: true });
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

interface Sections {
    basic: boolean,
    advanced: boolean,
    other: boolean,
}

const sectionsOpen = ref<Sections>({
    basic: true,
    advanced: true,
    other: true,
});

onMounted(() => {
    getValueBuilders().then(v => valueBuilders.value = v).catch(err => error.value = err.message);
    getAuthorisedValues().then(v => authorisedValues.value = v).catch(err => error.value = err.message);
    getAuthTypeCodes().then(v => authTypeCodes.value = v).catch(err => error.value = err.message);
});

const update = (key: string, value: any) => {
    const next = {
        ...settings.value,
        [key]: value,
    };
    next.hidden = fieldsToHidden(!!next.opac, !!next.staff, !!next.editor, !!next.collapsed);
    settings.value = next;
};

const toggleDetails = (id: keyof Sections, e: any) => {
    sectionsOpen.value = {
        ...sectionsOpen.value,
        [id]: e.target.open,
    };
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
        <details id="basicDetails" :open="sectionsOpen.basic" @toggle="(e: any) => toggleDetails('basic', e)">
            <summary> Basic constraints </summary>
            <div class="grid">
                <label for="liblibrarian"> Description (staff) </label>
                <input id="liblibrarian" type="text"
                    :value="settings.liblibrarian"
                    @change="(e: any) => update('liblibrarian', e.target.value)"
                />

                <label for="libopac"> Description (OPAC) </label>
                <input id="libopac" type="text"
                    :value="settings.libopac"
                    @change="(e: any) => update('libopac', e.target.value)"
                />

                <label for="repeatable"> Repeatable </label>
                <input id="repeatable" type="checkbox"
                    :checked="settings.repeatable"
                    @change="(e: any) => update('repeatable', e.target.checked)"
                />

                <label for="mandatory"> Mandatory </label>
                <input id="mandatory" type="checkbox"
                    :checked="settings.mandatory"
                    @change="(e: any) => update('mandatory', e.target.checked)"
                />

                <label for="important"> Important </label>
                <input id="important" type="checkbox"
                    :checked="settings.important"
                    @change="(e: any) => update('important', e.target.checked)"
                />
            </div>
        </details>

        <details id="advancedDetails" :open="sectionsOpen.advanced" @toggle="(e: any) => toggleDetails('advanced', e)">
            <summary> Advanced constraints </summary>
            <div class="grid">
                <label for="defaultvalue"> Default value </label>
                <input id="defaultvalue" type="text"
                    :value="settings.defaultvalue"
                    @change="(e: any) => update('defaultvalue', e.target.value)"
                />

                <label for="staff"> Visible in Staff </label>
                <input id="staff" type="checkbox"
                    :checked="settings.staff"
                    @change="(e: any) => update('staff', e.target.checked)"
                />

                <label for="opac"> Visible in OPAC </label>
                <input id="opac" type="checkbox"
                    :checked="settings.opac"
                    @change="(e: any) => update('opac', e.target.checked)"
                />

                <label for="editor"> Visible in Editor </label>
                <input id="editor" type="checkbox"
                    :checked="settings.editor"
                    @change="(e: any) => update('editor', e.target.checked)"
                />

                <label for="collapsed"> Collapsed </label>
                <input id="collapsed" type="checkbox"
                    :checked="settings.collapsed"
                    @change="(e: any) => update('collapsed', e.target.checked)"
                />
            </div>
        </details>

        <details id="otherDetails" :open="sectionsOpen.other" @toggle="(e: any) => toggleDetails('other', e)">
            <summary> Other options </summary>
            <div class="grid">
                <label for="authorised_value"> Authorised value </label>
                <select
                    id="authorised_value"
                    :disabled="!authorisedValues"
                    :value="settings.authorised_value"
                    @change="(e: any) => update('authorised_value', e.target.value)"
                >
                    <option v-if="!authorisedValues"> Loading... </option>
                    <option v-for="av in authorisedValues" :key="av" :value="av"> {{ av }} </option>
                </select>

                <label for="authtypecode"> Thesaurus </label>
                <select
                    id="authtypecode"
                    :disabled="!authTypeCodes"
                    :value="settings.authtypecode"
                    @change="(e: any) => update('authtypecode', e.target.value)"
                >
                    <option v-if="!authTypeCodes"> Loading... </option>
                    <option v-for="atc in authTypeCodes" :key="atc" :value="atc"> {{ atc }} </option>
                </select>

                <label for="valueBuilder"> Value builder </label>
                <select
                    id="valueBuilder"
                    :disabled="!valueBuilders"
                    :value="settings.value_builder"
                    @change="(e: any) => update('value_builder', e.target.value)"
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
