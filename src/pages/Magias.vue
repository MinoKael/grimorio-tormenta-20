<script setup>
import { computed, ref } from 'vue';
import { useDisplay } from 'vuetify';
import PageBanner from '../components/PageBanner.vue';
import MagiaCard from '../components/MagiaCard.vue';
import DialogCard from '../components/DialogCard.vue';
import Filtros from '../components/Filtros.vue';
import PaginacaoBarra from '../components/PaginacaoBarra.vue';
import { useFiltrosMagiasStore } from '../stores/filtrosMagias';
import { usePaginacao } from '../composables/usePaginacao';

const filtros = useFiltrosMagiasStore();
const { mdAndUp } = useDisplay();

const { porPagina, pagina, mostrandoTudo, totalPaginas, deslocamento, visiveis } = usePaginacao(
    // a store troca a lista inteira a cada filtro; shallowRef mantém isso barato
    computed(() => filtros.filteredJson)
);

const painelAberto = ref(mdAndUp.value ? 0 : undefined);
const dialogoAberto = ref(false);
// no desktop a leitura vira uma coluna ao lado da lista
const leituraLateral = computed(() => dialogoAberto.value && mdAndUp.value);
const indiceAberto = ref(0);

function abrir(posicaoNaPagina) {
    indiceAberto.value = deslocamento.value + posicaoNaPagina;
    dialogoAberto.value = true;
}
</script>

<template>
    <div>
        <PageBanner titulo="Magias" subtitulo="Arcanas, divinas e universais" />

        <div class="pagina layout-leitura" :class="{ 'layout-leitura--aberto': leituraLateral }">
        <section class="layout-leitura__lista">
            <div class="barra-busca">
                <div class="grade-filtros grade-filtros--larga">
                    <v-text-field
                        v-model="filtros.filtroPesquisa.nome"
                        label="Magia"
                        placeholder="Bola de Fogo..."
                        prepend-inner-icon="mdi-magnify"
                        clearable
                        hide-details
                        @update:model-value="filtros.filtrarComAtraso"
                    />
                    <v-text-field
                        v-model="filtros.filtroPesquisa.texto"
                        label="Procurar no texto"
                        placeholder="Dano de fogo..."
                        prepend-inner-icon="mdi-text-search"
                        clearable
                        hide-details
                        @update:model-value="filtros.filtrarComAtraso"
                    />
                </div>
                <v-select
                    v-model="filtros.filtroPesquisa.referencia"
                    :items="filtros.filtroOpcoes.Referência"
                    label="Referência"
                    multiple
                    clearable
                    chips
                    hide-details
                    @update:model-value="filtros.filterMagias"
                />
                <v-expansion-panels v-model="painelAberto" variant="accordion">
                    <v-expansion-panel>
                        <v-expansion-panel-title>
                            <span class="font-weight-bold">Filtros avançados</span>
                            <v-chip
                                v-if="filtros.filtrosAtivos"
                                size="x-small"
                                color="tormentaText"
                                class="ml-2"
                            >
                                {{ filtros.filtrosAtivos }}
                            </v-chip>
                        </v-expansion-panel-title>
                        <v-expansion-panel-text>
                            <Filtros />
                        </v-expansion-panel-text>
                    </v-expansion-panel>
                </v-expansion-panels>
                <div class="d-flex justify-end">
                    <v-btn
                        variant="text"
                        color="tormentaText"
                        prepend-icon="mdi-filter-remove-outline"
                        @click="filtros.resetFiltro"
                    >
                        Limpar filtros
                    </v-btn>
                </div>
            </div>

            <p class="contagem">
                {{ filtros.filteredJson.length }} de {{ filtros.jsonMagias.length }} magias encontradas
            </p>

            <div v-if="filtros.filteredJson.length" class="grade-cartas">
                <MagiaCard
                    v-for="(magia, i) in visiveis"
                    :key="magia.id"
                    :magia="magia"
                    :ativa="dialogoAberto && deslocamento + i === indiceAberto"
                    @abrir="abrir(i)"
                />
            </div>
            <v-alert v-else type="info" variant="tonal" icon="mdi-book-search-outline">
                Nenhuma magia combina com a busca. Tente remover algum filtro.
            </v-alert>

            <PaginacaoBarra
                v-model:pagina="pagina"
                v-model:por-pagina="porPagina"
                :total-paginas="totalPaginas"
                :mostrando-tudo="mostrandoTudo"
            />
        </section>

        <DialogCard v-model="dialogoAberto" v-model:indice="indiceAberto" />
        </div>
    </div>
</template>
