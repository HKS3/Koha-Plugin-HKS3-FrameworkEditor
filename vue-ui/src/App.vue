<script setup lang="ts">
import { ref, watch } from 'vue';
import FrameworkSelector from './FrameworkSelector.vue';
import TagSelector from './TagSelector.vue';
import CodeSelector from './CodeSelector.vue';
import SubfieldEditor from './SubfieldEditor.vue';
import ChangesPreview from './ChangesPreview.vue';
import { describeChanges, EditedSettings } from './utils';
import type { ChangeDescription } from './utils';
import { createSubfields, getSubfieldSettings, setSubfieldSettings } from './api';

const frameworks           = ref(['BKS']);
const tag                  = ref('650');
const codes                = ref(['a']);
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
    getSubfieldSettings(frameworks.value, [tag.value], codes.value).then(currentSettings => {
        changes.value = describeChanges(frameworks.value, [tag.value], codes.value, currentSettings, settings.value.toApiSettings());
    });
};

const applyChanges = () => {
    setSubfieldSettings(frameworks.value, [tag.value], codes.value, settings.value.toApiSettings()).then(
        () => previewChanges()
    ).catch(err => {
        console.error(err.message);
    });
};

const addMissingSubfields = (subfields: string[]) => {
    createSubfields(frameworks.value, [tag.value], subfields, settings.value.toApiSettings()).then(
        () => previewChanges()
    ).catch(err => {
        console.error(err.message);
    });
};
</script>

<template>
  <div style="display: flex; flex-direction: column; align-items: center; gap: 5px;">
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
