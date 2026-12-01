<script setup>
import { computed, reactive } from 'vue';

const props = defineProps({
    headers: { type: Array, required: true, default: () => [] },
    items: { type: Array, required: true, default: () => [] },
    titulo: { type: String, default: 'Tabela de Itens' },
    search: { type: String, default: '' },
});

const emit = defineEmits(['update:search']);
const multiSearch = reactive({});
const groupControls = reactive({});

const colunasFiltraveis = computed(() => props.headers.filter((h) => h.title !== ''));

function expandAll() {
    Object.values(groupControls).forEach((header) => {
        header.toggleGroup(header.item);
    });
}

// computed: só refaz o trabalho quando a lista ou algum filtro de coluna muda
const filteredData = computed(() => {
    const filtros = Object.entries(multiSearch)
        .filter(([, valor]) => valor)
        .map(([chave, valor]) => [chave, valor.toString().toUpperCase()]);
    if (!filtros.length) return props.items;
    return props.items.filter((item) =>
        filtros.every(([chave, valor]) => (JSON.stringify(item[chave]) || '').toUpperCase().includes(valor))
    );
});
</script>

<template>
    <v-data-table
        :headers="headers"
        :items="filteredData"
        :items-per-page="-1"
        hide-default-footer
        item-value="nome"
        fixed-header
        hover
        show-expand
        expand-on-click
        density="compact"
        :group-by="[{ key: 'grupo' }]"
        class="tabela-itens"
    >
        <template #top>
            <v-toolbar flat color="transparent">
                <v-toolbar-title class="font-tormenta text-center texto-vermelho">
                    {{ titulo }}
                </v-toolbar-title>
            </v-toolbar>
            <v-text-field
                :model-value="search"
                density="compact"
                placeholder="Buscar em todas as colunas..."
                prepend-inner-icon="mdi-magnify"
                class="mt-1 px-2"
                clearable
                hide-details
                @update:model-value="(val) => emit('update:search', val ?? '')"
            />
        </template>

        <template v-for="header in colunasFiltraveis" :key="header.key" #[`header.${header.key}`]>
            <div @click.stop>
                <v-text-field
                    v-model="multiSearch[header.key]"
                    class="pa-0"
                    :label="header.title"
                    variant="underlined"
                    clearable
                    hide-details
                    @click:clear="multiSearch[header.key] = ''"
                />
            </div>
        </template>

        <template #header.data-table-group>
            <div class="d-flex align-center cursor-pointer" @click="expandAll">
                Grupos<v-icon class="ml-1" size="x-small">mdi-expand-all-outline</v-icon>
            </div>
        </template>

        <template #group-header="{ item, columns, toggleGroup, isGroupOpen }">
            <template :ref="() => { groupControls[item.value] = { item, toggleGroup, isGroupOpen } }" />
            <tr>
                <td :colspan="columns.length">
                    <div class="d-flex align-center cursor-pointer" @click="toggleGroup(item)">
                        <v-btn
                            :icon="isGroupOpen(item) ? '$expand' : '$next'"
                            color="medium-emphasis"
                            density="comfortable"
                            size="small"
                            variant="outlined"
                        />
                        <span class="ms-4 rotulo">{{ item.value }}</span>
                    </div>
                </td>
            </tr>
        </template>

        <template #expanded-row="{ columns, item }">
            <tr>
                <td :colspan="columns.length" class="py-2">
                    <v-sheet class="pa-3">
                        <p class="livro livro-justificado mb-0" v-html="item.descricao" />
                    </v-sheet>
                </td>
            </tr>
        </template>

        <template #item.arma="{ item }">
            <span class="livro-justificado" v-html="item.arma" />
        </template>
        <template #item.armadura_escudo="{ item }">
            <span class="livro-justificado" v-html="item.armadura_escudo" />
        </template>
        <template #item.esoterico="{ item }">
            <span class="livro-justificado" v-html="item.esoterico" />
        </template>
    </v-data-table>
</template>

<style scoped>
.tabela-itens {
    max-height: 75vh;
    border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
    border-radius: var(--raio);
}
.tabela-itens :deep(.v-toolbar-title) {
    margin-inline-start: 0;
}
.tabela-itens :deep(th) {
    font-variant: small-caps;
    font-weight: 700;
    letter-spacing: 0.03em;
}
.cursor-pointer {
    cursor: pointer;
}
</style>
