<script setup lang="ts">
import type { ChangeDescription } from './utils';

defineProps<{
    changes: ChangeDescription|null,
}>();

const emit = defineEmits<{
    (e: 'addMissingSubfields', subfields: { frameworkcode: string, code: string }[]): void,
    (e: 'addMissingFields', fields: { frameworkcode: string, tag: string }[]): void,
    (e: 'apply'): void,
    (e: 'applyFields', frameworks: string[]): void,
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

        <span v-if="changes?.subfields.length == 0 && changes?.missingSubfields.length == 0"> No changes needed </span>

        <div class="columns">
            <div v-if="changes?.missingFields && changes.missingFields.length > 0">
                <h5> Missing fields: </h5>
                <ul>
                    <li v-for="desc in changes.missingFields">
                        <strong>{{ desc.tag }}</strong>
                        <span v-if="desc.frameworkcode"> in framework <strong>{{ desc.frameworkcode }}</strong> </span>
                        <span v-if="!desc.frameworkcode"> in <strong>Default framework</strong> </span>
                    </li>
                </ul>
                <button
                  type='button'
                  class='btn btn-primary'
                  @click="emit('addMissingFields', changes.missingFields)"
                >
                  Add missing fields
                </button>
            </div>

            <div v-if="changes?.fields && changes.fields.length > 0">
                <div v-for="desc in changes.fields">
                    <h5>
                        Settings change in field <strong> {{ desc.tag }}</strong>
                        <span v-if="desc.frameworkcode"> in framework <strong>{{ desc.frameworkcode }}</strong>:</span>
                        <span v-if="!desc.frameworkcode"> in <strong>Default framework</strong>:</span>
                        <ul>
                            <li v-for="change in desc.changes">
                                {{ change.key }} from {{ change.from }} to {{ change.to }}
                            </li>
                        </ul>
                    </h5>
                </div>
                <div>
                  <button
                    type='button'
                    class='btn btn-primary'
                    @click="emit('applyFields', changes.fields.map(d => d.frameworkcode || ''))"
                  >
                    Apply changes to fields
                  </button>
                </div>
            </div>

            <div v-if="changes?.missingSubfields && changes.missingSubfields.length > 0">
                <h5> Missing subfields: </h5>
                <ul>
                    <li v-for="desc in changes.missingSubfields">
                        <strong>{{ desc[1] }}_{{ desc[2] }}</strong>
                        <span v-if="desc[0]"> in framework <strong>{{ desc[0] }}</strong> </span>
                        <span v-if="!desc[0]"> in <strong>Default framework</strong> </span>
                    </li>
                </ul>
                <button
                  type='button'
                  class='btn btn-primary'
                  @click="emit('addMissingSubfields', changes.missingSubfields.map(desc => ({ frameworkcode: desc[0] || '', code: desc[2] })))"
                >
                  Add missing subfields
                </button>
            </div>

            <div v-if="changes?.subfields && changes.subfields.length > 0">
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
                <div>
                  <button
                    type='button'
                    class='btn btn-primary'
                    @click="emit('apply')"
                  >
                    Apply changes to subfields
                  </button>
                </div>
            </div>
        </div>
      </fieldset>
</template>

<style scoped>
.columns {
    display: flex;
    gap: 5px;
}

.columns div {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    border: solid 1px;
    border-color: lightgray;
}
</style>
