<script setup>
import { useFiltrosMagiasStore } from '../stores/filtrosMagias';

const filtros = useFiltrosMagiasStore();

// "Círculo" -> "circulo": mesma chave usada pela store
const chave = (rotulo) => filtros.normalizeString(rotulo);
</script>

<template>
    <div class="grade-filtros">
        <template v-for="(opcoes, rotulo) in filtros.filtroOpcoes" :key="rotulo">
            <v-select
                v-if="rotulo !== 'Referência'"
                v-model="filtros.filtroPesquisa[chave(rotulo)]"
                :label="rotulo"
                :items="opcoes"
                multiple
                clearable
                hide-details
                @update:model-value="filtros.filterMagias"
            >
                <template #selection="{ item, index }">
                    <v-chip v-if="index === 0" size="small" label class="mr-1">{{ item.title }}</v-chip>
                    <span
                        v-if="index === 1"
                        class="text-caption texto-subtitulo"
                    >
                        +{{ filtros.filtroPesquisa[chave(rotulo)].length - 1 }}
                    </span>
                </template>
            </v-select>
        </template>
    </div>
</template>
