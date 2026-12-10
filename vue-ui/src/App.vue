<script setup lang="ts">
import { ref, watch } from 'vue';
import FrameworkSelector from './FrameworkSelector.vue';
import TagSelector from './TagSelector.vue';
import CodeSelector from './CodeSelector.vue';
import FieldEditor from './FieldEditor.vue';
import SubfieldEditor from './SubfieldEditor.vue';
import ChangesPreview from './ChangesPreview.vue';
import QuickStart from './QuickStart.vue';
import { describeChanges, EditedSettings } from './utils';
import type { ChangeDescription } from './utils';
import {
    createField, createSubfield,
    getFieldSettings, getFrameworks, getSubfieldSettings,
    setFieldSettings, setSubfieldSettings,
    EmptyFieldSettings
} from './api';
import type { FieldSettings } from './api';

enum LogType { INFO, ERROR }
interface LogMessage {
    type: LogType,
    timestamp: Date,
    message: string,
}
const frameworks           = ref<string[]>([]);
const tag                  = ref<string|null>(null);
const codes                = ref<string[]>([]);
const subfieldSettings     = ref(new EditedSettings());
const fieldSettings        = ref<FieldSettings>({ ...EmptyFieldSettings });
const canLoadFromFramework = ref(false);
const cannotLoadReason     = ref<string|null>(null);
const changes              = ref<ChangeDescription|null>(null);
const logs                 = ref<LogMessage[]>([]);

function log(type: LogType, message: string) {
    logs.value = [{ type, message, timestamp: new Date() }, ...logs.value];
    logs.value = logs.value.slice(0, 5);
}
function logError(message: string) { log(LogType.ERROR, message) }
function logInfo(message: string) { log(LogType.INFO, message) }

watch([frameworks, tag, codes, fieldSettings, subfieldSettings], () => {
    changes.value = null;
}, { deep: true });

watch([frameworks, codes], () => {
    if (frameworks.value.length == 1 && codes.value.length == 1) {
        canLoadFromFramework.value = true;
    } else {
        canLoadFromFramework.value = false;
        cannotLoadReason.value = 'Only one framework and one subfield code can be selected';
    }
}, { deep: true, immediate: true });

const loadSettingsFromFramework = async () => {
    if (!tag.value) return;

    const promises = [];

    promises.push(getFieldSettings(frameworks.value, [tag.value]).then(s => {
        if (s.length == 1) {
            fieldSettings.value = s[0]!;
        } else if (s.length == 0) {
            canLoadFromFramework.value = false;
            cannotLoadReason.value = 'Field not found';
        } else {
            canLoadFromFramework.value = false;
            cannotLoadReason.value = 'Only one framework code can be selected';
        }
    }).catch(err => {
        canLoadFromFramework.value = false;
        cannotLoadReason.value = 'Error: see logs';
        logError(`Failed to load field settings from framework: ${err.message}`);
        console.error(err);
    }));

    promises.push(getSubfieldSettings(frameworks.value, [tag.value], codes.value).then(s => {
        if (s.length == 1) {
            subfieldSettings.value = EditedSettings.fromApiSettings(s[0]!);
        } else if (s.length == 0) {
            canLoadFromFramework.value = false;
            cannotLoadReason.value = 'No subfields found';
        } else {
            canLoadFromFramework.value = false;
            cannotLoadReason.value = 'Only one framework and one subfield code can be selected';
        }
    }).catch(err => {
        canLoadFromFramework.value = false;
        cannotLoadReason.value = 'Error: see logs';
        logError(`Failed to load subfield settings from framework: ${err.message}`);
        console.error(err);
    }));

    await Promise.allSettled(promises);
};

const previewChanges = async () => {
    if (!tag.value) return;
    const currentFieldSettings = await getFieldSettings(frameworks.value, [tag.value]);
    const currentSubfieldSettings = await getSubfieldSettings(frameworks.value, [tag.value], codes.value);

    changes.value = describeChanges(
        frameworks.value,
        [tag.value!],
        codes.value,
        currentFieldSettings,
        fieldSettings.value,
        currentSubfieldSettings,
        subfieldSettings.value.toApiSettings()
    );
};

const applyFieldChanges = async (frameworks: string[]) => {
    if (!tag.value) return;
    await setFieldSettings(frameworks, tag.value!, fieldSettings.value).then(
        () => {
            previewChanges();
            logInfo(`Field ${tag.value} edited successfully`);
        }
    ).catch(err => {
        logError(`Failed to apply field changes: ${err.message}`);
        console.error(err);
    });
};

const applyChanges = () => {
    if (!tag.value) return;
    setSubfieldSettings(frameworks.value, [tag.value], codes.value, subfieldSettings.value.toApiSettings()).then(
        () => {
            previewChanges();
            logInfo(`Subfield${codes.value.length > 0 ? 's' : ''} ${tag.value}${codes.value.join(',')} edited successfully`);
        }
    ).catch(err => {
        logError(`Failed to apply sub field changes: ${err.message}`);
        console.error(err);
    });
};

const addMissingFields = async (fields: { frameworkcode: string, tag: string}[]) => {
    const requests = fields.map(f => createField(f.frameworkcode, f.tag, fieldSettings.value));
    const results = await Promise.allSettled(requests);
    for (const result of results) {
        if (result.status === 'rejected') {
            logError(`Failed to add missing fields: ${result.reason}`);
            console.error(result.reason);
        }
    }
    logInfo(`${fields.length} field${fields.length > 0 ? 's' : ''} created successfully`);
    await previewChanges();
};

const addMissingSubfields = async (subfields: { frameworkcode: string, code: string }[]) => {
    if (!tag.value) return;
    const requests = subfields.map(s => createSubfield(s.frameworkcode, tag.value!, s.code, subfieldSettings.value.toApiSettings()));
    const results = await Promise.allSettled(requests);
    for (const result of results) {
        if (result.status === 'rejected') {
            logError(`Failed to add missing subfields: ${result.reason}`);
            console.error(result.reason);
        }
    }
    logInfo(`${subfields.length} subfield${subfields.length > 0 ? 's' : ''} created successfully`);
    await previewChanges();
};

const quickStart = async (field: string, subfield: string) => {
    tag.value = field;
    codes.value = [subfield];

    const allFrameworks = await getFrameworks().then(allFrameworks => allFrameworks.map(fw => fw.frameworkcode));
    const fields = await getFieldSettings(allFrameworks, [field]);
    // default or first found
    const defaultField = fields.find(s => !s.frameworkcode) || fields[0];
    if (!defaultField) {
        logInfo(`Field not found in any framework`);
        return;
    }
    frameworks.value = [defaultField.frameworkcode];
    await loadSettingsFromFramework();
};
</script>

<template>
  <div style="display: flex; flex-direction: column; align-items: center; gap: 5px;">
      <QuickStart @submit="quickStart" />
      <div style="display: flex; flex-wrap: wrap;">
          <FrameworkSelector v-model="frameworks" />
          <div>
            <TagSelector v-model="tag" />
            <FieldEditor
                v-model="fieldSettings"
                :can-load-from-framework="canLoadFromFramework"
                :cannot-load-reason="cannotLoadReason"
                @load-from-framework="loadSettingsFromFramework"
            />
          </div>
          <div>
            <CodeSelector v-model="codes" />
            <SubfieldEditor
                v-model="subfieldSettings"
                :can-load-from-framework="canLoadFromFramework"
                :cannot-load-reason="cannotLoadReason"
                @load-from-framework="loadSettingsFromFramework"
            />
          </div>
      </div>
      <div>
          <ChangesPreview
              :changes="changes"
              @preview="previewChanges"
              @apply="applyChanges"
              @applyFields="applyFieldChanges"
              @addMissingFields="addMissingFields"
              @addMissingSubfields="addMissingSubfields"
          />
      </div>
  </div>
  <div v-if="logs.length > 0">
      <legend>
          Log messages:
      </legend>
      <ul>
        <li v-for="log in logs">
          <div :class="log.type === LogType.ERROR ? 'alert alert-danger' : ''"> {{ log.timestamp.toLocaleTimeString() }}: {{ log.message }} </div>
        </li>
      </ul>
  </div>
</template>
