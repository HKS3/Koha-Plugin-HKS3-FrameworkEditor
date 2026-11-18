<script setup lang="ts">
import { ref } from 'vue';

const emit = defineEmits<{
    (e: 'submit', field: string, subfield: string): void,
}>();
const error = ref<string|null>(null);

const onSubmit = (ev: Event) => {
    ev.preventDefault();
    const data = new FormData(ev.currentTarget as HTMLFormElement);
    const input = data.get('input') as string;

    if (input !== '001' && input.length != 4) {
        error.value = 'Invalid input format: expected 4 characters (or "001")';
        return;
    }

    let field, subfield;
    if (input === '001') {
        field = '001';
        subfield = '@';
    } else {
        field = input.substr(0, 3);
        subfield = input.substr(3, 1);
    }
    emit('submit', field, subfield);
};
</script>

<template>
    <fieldset>
        <legend>Choose a field and subfield to work on:</legend>
        <form @submit="onSubmit">
          <input
              type="text"
              name="input"
              placeholder="123x"
          />
          <button type="submit"> Load </button>
        </form>
        <div v-if="error"> {{ error }} </div>
    </fieldset>
</template>
