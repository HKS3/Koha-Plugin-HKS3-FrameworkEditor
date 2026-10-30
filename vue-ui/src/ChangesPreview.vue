<script setup lang="ts">
import type { ChangeDescription } from './utils';

defineProps<{
    changes: ChangeDescription|null,
}>();

const emit = defineEmits<{
    (e: 'addMissingSubfields', subfields: string[]): void,
    (e: 'apply'): void,
    (e: 'preview'): void,
}>();
</script>

<template>
    <fieldset>
        <legend>Changes preview:</legend>

        <div>
          <button
            type='button'
            class='btn btn-secondary'
            @click="emit('preview')"
          >
            Preview changes
          </button>
        </div>

        <template v-if="changes?.subfields">
            <div v-for="desc in changes.subfields">
                <h5>
                    Settings change in subfield <strong> {{ desc.tag }}_{{ desc.code }}</strong>
                    <span v-if="desc.frameworkcode"> in framework <strong>{{ desc.frameworkcode }}</strong>:</span>
                    <span v-if="!desc.frameworkcode"> in <strong>Default framework</strong>:</span>
                    <ul>
                        <li v-for="change in desc.changes" v-html="change" />
                    </ul>
                </h5>
            </div>
        </template>

        <div v-if="changes?.missing && changes.missing.length > 0">
            <h5> Missing (sub)fields: </h5>
            <ul>
                <li v-for="desc in changes.missing">
                    {{ desc.length > 2 ? 'Subfield ' : 'Field ' }}
                    <strong>{{ desc[1] }}{{ desc[2] ? `_${desc[2]}` : ' (all selected subfields)' }}</strong>
                    <span v-if="desc[0]"> in framework <strong>{{ desc[0] }}</strong> </span>
                    <span v-if="!desc[0]"> in <strong>Default framework</strong> </span>
                </li>
            </ul>
            <button
              v-if="changes.missing.filter(desc => desc.length > 2).length > 0"
              type='button'
              class='btn btn-primary'
              @click="emit('addMissingSubfields', changes.missing.filter(desc => desc.length > 2).map(desc => desc[2]!))"
            >
              Add missing subfields
            </button>
        </div>

        <span v-if="changes?.subfields.length == 0 && changes?.missing.length == 0"> No changes needed </span>

        <div v-if="changes?.subfields && changes.subfields.length > 0">
          <button
            type='button'
            class='btn btn-primary'
            @click="emit('apply')"
          >
            Apply changes
          </button>
        </div>
      </fieldset>
</template>
