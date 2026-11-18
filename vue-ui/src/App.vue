<script setup lang="ts">
import { ref, watch } from 'vue';
import FrameworkSelector from './FrameworkSelector.vue';
import TagSelector from './TagSelector.vue';
import CodeSelector from './CodeSelector.vue';
import SubfieldEditor from './SubfieldEditor.vue';
import ChangesPreview from './ChangesPreview.vue';
import QuickStart from './QuickStart.vue';
import { describeChanges, EditedSettings } from './utils';
import type { ChangeDescription } from './utils';
import { createSubfields, getFrameworks, getSubfieldSettings, setSubfieldSettings } from './api';

const frameworks           = ref<string[]>([]);
const tag                  = ref<string|null>(null);
const codes                = ref<string[]>([]);
const settings             = ref(new EditedSettings());
const canLoadFromFramework = ref(false);
const cannotLoadReason     = ref<string|null>(null);
const changes              = ref<ChangeDescription|null>(null);

watch([frameworks, tag, codes, settings], () => {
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

const loadSettingsFromFramework = () => {
    if (!tag.value) return;
    getSubfieldSettings(frameworks.value, [tag.value], codes.value).then(s => {
        if (s.length == 1) {
            settings.value = EditedSettings.fromApiSettings(s[0]!);
        } else if (s.length == 0) {
            canLoadFromFramework.value = false;
            cannotLoadReason.value = 'No subfields found';
        } else {
            canLoadFromFramework.value = false;
            cannotLoadReason.value = 'Only one framework and one subfield code can be selected';
            console.error(s);
        }
    }).catch(err => {
        canLoadFromFramework.value = false;
        cannotLoadReason.value = 'Fatal error: see logs';
        console.error(err.message);
    });
};

const previewChanges = () => {
    if (!tag.value) return;
    getSubfieldSettings(frameworks.value, [tag.value], codes.value).then(currentSettings => {
        changes.value = describeChanges(frameworks.value, [tag.value!], codes.value, currentSettings, settings.value.toApiSettings());
    });
};

const applyChanges = () => {
    if (!tag.value) return;
    setSubfieldSettings(frameworks.value, [tag.value], codes.value, settings.value.toApiSettings()).then(
        () => previewChanges()
    ).catch(err => {
        console.error(err.message);
    });
};

const addMissingSubfields = (subfields: string[]) => {
    if (!tag.value) return;
    createSubfields(frameworks.value, [tag.value], subfields, settings.value.toApiSettings()).then(
        () => previewChanges()
    ).catch(err => {
        console.error(err.message);
    });
};

const quickStart = (field: string, subfield: string) => {
    getFrameworks().then(
        allFrameworks => allFrameworks.map(fw => fw.frameworkcode)
    ).then(
        allFrameworks => getSubfieldSettings(allFrameworks, [field], [subfield])
    ).then(settings => {
        // default or first found
        const framework = settings.find(s => !s.frameworkcode) || settings[0];
        if (!framework) {
            console.error("NOT FOUND"); // FIXME
            return;
        }
        frameworks.value = [framework.frameworkcode || ''];
        tag.value = field;
        codes.value = [subfield];
        loadSettingsFromFramework();
    });
};
</script>

<template>
  <div style="display: flex; flex-direction: column; align-items: center; gap: 5px;">
      <QuickStart @submit="quickStart" />
      <div style="display: flex; flex-wrap: wrap;">
          <FrameworkSelector v-model="frameworks" />
          <TagSelector v-model="tag" />
          <CodeSelector v-model="codes" />
          <SubfieldEditor
              v-model="settings"
              :can-load-from-framework="canLoadFromFramework"
              :cannot-load-reason="cannotLoadReason"
              @load-from-framework="loadSettingsFromFramework"
          />
      </div>
      <div>
          <ChangesPreview
              :changes="changes"
              @preview="previewChanges"
              @apply="applyChanges"
              @addMissingSubfields="addMissingSubfields"
          />
      </div>
  </div>
</template>
