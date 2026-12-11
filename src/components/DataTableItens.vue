<script setup>
import { computed, reactive, watch } from 'vue';
import { destacar, limparHtml, normalizeString } from '../utils/texto';

const props = defineProps({
    categoria: { type: String, required: true },
    headers: { type: Array, required: true, default: () => [] },
    items: { type: Array, required: true, default: () => [] },
    titulo: { type: String, default: 'Tabela de Itens' },
    search: { type: String, default: '' },
    searchTexto: { type: String, default: '' },
    textoDestaque: { type: String, default: '' },
});

const emit = defineEmits(['update:search', 'update:searchTexto', 'limpar']);

// Mantém filtros por coluna e ordenação separados por categoria.
const multiSearchPorCategoria = reactive({});
const sortByPorCategoria = reactive({});
const groupControls = reactive({});

watch(
    () => props.categoria,
    () => {
        Object.keys(groupControls).forEach((k) => delete groupControls[k]);
    }
);

const multiSearch = computed(() => {
    if (!multiSearchPorCategoria[props.categoria]) {
        multiSearchPorCategoria[props.categoria] = {};
    }
    return multiSearchPorCategoria[props.categoria];
});

const sortByAtual = computed({
    get: () => sortByPorCategoria[props.categoria] || [],
    set: (val) => {
        sortByPorCategoria[props.categoria] = val;
    },
});

const colunasFiltraveis = computed(() => props.headers.filter((h) => h.title !== ''));

function parsePreco(valor) {
    if (valor == null) return -1;
    const texto = String(valor).trim();
    if (!texto || /^[–—-]+$/.test(texto) || /^T\$\s*[–—-]+$/i.test(texto)) return -1;
    const match = texto.match(/\d[\d.]*(?:,\d+)?/);
    if (!match) return -1;
    const num = Number(match[0].replace(/\./g, '').replace(',', '.'));
    return Number.isFinite(num) ? num : -1;
}

const customKeySort = {
    preco: (a, b) => parsePreco(a) - parsePreco(b),
};

function expandAll() {
    Object.values(groupControls).forEach((header) => {
        header.toggleGroup(header.item);
    });
}

function limparTudo() {
    Object.keys(multiSearch.value).forEach((k) => {
        multiSearch.value[k] = '';
    });
    emit('limpar');
}

// computed: só refaz o trabalho quando a lista ou algum filtro de coluna muda
const filteredData = computed(() => {
    const filtros = Object.entries(multiSearch.value)
        .filter(([, valor]) => valor)
        .map(([chave, valor]) => [chave, normalizeString(valor)]);
    if (!filtros.length) return props.items;
    return props.items.filter((item) =>
        filtros.every(([chave, valor]) => normalizeString(limparHtml(item[chave])).includes(valor))
    );
});
</script>

<template>
    <v-data-table
        v-model:sort-by="sortByAtual"
        :headers="headers"
        :items="filteredData"
        :custom-key-sort="customKeySort"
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
            <div class="grade-filtros grade-filtros--larga px-2 pb-1">
                <v-text-field
                    :model-value="search"
                    density="compact"
                    label="Buscar nas colunas"
                    placeholder="Buscar em todas as colunas..."
                    prepend-inner-icon="mdi-magnify"
                    clearable
                    hide-details
                    @update:model-value="(val) => emit('update:search', val ?? '')"
                />
                <v-text-field
                    :model-value="searchTexto"
                    density="compact"
                    label="Procurar no texto"
                    placeholder="Fornece +2 em..."
                    prepend-inner-icon="mdi-text-search"
                    clearable
                    hide-details
                    @update:model-value="(val) => emit('update:searchTexto', val ?? '')"
                />
            </div>
            <div class="d-flex justify-end px-2 pb-1">
                <v-btn
                    variant="text"
                    size="small"
                    color="tormentaText"
                    prepend-icon="mdi-filter-remove-outline"
                    @click="limparTudo"
                >
                    Limpar filtros
                </v-btn>
            </div>
        </template>

        <template
            v-for="header in colunasFiltraveis"
            :key="header.key"
            #[`header.${header.key}`]="{ column, isSorted, toggleSort, getSortIcon }"
        >
            <div class="d-flex align-center ga-1" @click.stop>
                <v-text-field
                    v-model="multiSearch[header.key]"
                    class="pa-0 flex-grow-1"
                    :label="header.title"
                    variant="underlined"
                    clearable
                    hide-details
                    @click:clear="multiSearch[header.key] = ''"
                />
                <v-btn
                    v-if="column.sortable"
                    :icon="getSortIcon(column)"
                    size="x-small"
                    variant="text"
                    density="compact"
                    :color="isSorted(column) ? 'tormentaText' : undefined"
                    :class="['btn-ordenar', { 'btn-ordenar--ativo': isSorted(column) }]"
                    :title="`Ordenar por ${header.title}`"
                    :aria-label="`Ordenar por ${header.title}`"
                    @click="toggleSort(column)"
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
                        <p
                            class="livro livro-justificado mb-0"
                            v-html="destacar(item.descricao, textoDestaque)"
                        />
                    </v-sheet>
                </td>
            </tr>
        </template>

        <template #item.efeito="{ item }">
            <span class="livro-justificado" v-html="destacar(item.efeito, textoDestaque)" />
        </template>
        <template #item.arma="{ item }">
            <span class="livro-justificado" v-html="destacar(item.arma, textoDestaque)" />
        </template>
        <template #item.armadura_escudo="{ item }">
            <span class="livro-justificado" v-html="destacar(item.armadura_escudo, textoDestaque)" />
        </template>
        <template #item.esoterico="{ item }">
            <span class="livro-justificado" v-html="destacar(item.esoterico, textoDestaque)" />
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
.btn-ordenar {
    opacity: 0.45;
}
.btn-ordenar:hover,
.btn-ordenar--ativo {
    opacity: 1;
}
.cursor-pointer {
    cursor: pointer;
}
</style>
