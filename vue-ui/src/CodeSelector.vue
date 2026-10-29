<script setup lang="ts">
import { onMounted, ref } from 'vue';

const selected = defineModel<string[]>({ required: true });

const onSubmit = (ev: Event) => {
    ev.preventDefault();
    const data = new FormData(ev.currentTarget as HTMLFormElement);
    const code = data.get('code') as string;
    if (code && !selected.value.includes(code)) {
        selected.value = [...selected.value, code];
    }
    (ev.currentTarget as HTMLFormElement).reset();
};

const remove = (code: string) => {
    selected.value = selected.value.filter(c => c !== code);
};
</script>

<template>
    <fieldset>
        <legend>Select subfields (codes):</legend>
        <form class="grid" @submit="onSubmit">
          <input
              type="text"
              name="code"
              placeholder="Choose subfield (code)..."
          />
          <button type="submit"> Add </button>
        </form>
        <span>
            <span v-for="code in selected" :key="code">
                {{ code }} &nbsp;
                <button type="button" @click="() => remove(code)"> Remove </button>
            </span>
        </span>
    </fieldset>
</template>

<style scoped>
.grid {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 5px;
    justify-items: start;
}
</style>
