<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { getTags } from './api';

const selected = defineModel<string|null>({ required: true });

const tagDescriptions = ref<{ [tag: string]: string }>({});
const error = ref<string|null>(null);

onMounted(() => {
    getTags().then(
        tds => tagDescriptions.value = tds
    ).catch(
        err => error.value = err.message
    );
});

const clear = () => {
    selected.value = null;
}

const onSubmit = (ev: Event) => {
    ev.preventDefault();
    const data = new FormData(ev.currentTarget as HTMLFormElement);
    const tag = data.get('tag') as string;
    selected.value = tag;
    (ev.currentTarget as HTMLFormElement).reset();
};
</script>

<template>
    <fieldset>
        <legend>Select field (tag):</legend>
        <form class="grid" @submit="onSubmit">
            <input
                type="search"
                name="tag"
                list="tagDescriptions"
                placeholder="Choose field (tag)..."
            />
            <button type="submit"> Add </button>
        </form>
        <datalist id="tagDescriptions">
            <option v-for="t in tagDescriptions" :key="t" :value="t"> {{ t }} {{ tagDescriptions[t] }} </option>
        </datalist>
            <div v-if="error"> {{ error }} </div>
            <span v-if="selected">
                {{ selected }}
                <span v-if="tagDescriptions && tagDescriptions[selected]">
                    {{ tagDescriptions[selected] }}
                </span>
                &nbsp;
                <button type="button" @click="clear"> Remove </button>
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
