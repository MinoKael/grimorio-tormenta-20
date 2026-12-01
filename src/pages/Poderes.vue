<script setup>
import { computed, ref } from 'vue';
import { useDisplay } from 'vuetify';
import PageBanner from '../components/PageBanner.vue';
import PoderCard from '../components/PoderCard.vue';
import DialogPoder from '../components/DialogPoder.vue';
import PaginacaoBarra from '../components/PaginacaoBarra.vue';
import { useFiltroPoderesStore } from '../stores/filtroPoderes';
import { usePaginacao } from '../composables/usePaginacao';

const filtros = useFiltroPoderesStore();
const { mdAndUp } = useDisplay();

const { porPagina, pagina, mostrandoTudo, totalPaginas, deslocamento, visiveis } = usePaginacao(
    computed(() => filtros.filteredJson)
);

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
        <PageBanner titulo="Poderes" subtitulo="Gerais, de classe, de origem, concedidos e mais" />

        <div class="pagina layout-leitura" :class="{ 'layout-leitura--aberto': leituraLateral }">
        <section class="layout-leitura__lista">
            <div class="barra-busca">
                <div class="grade-filtros grade-filtros--larga">
                    <v-text-field
                        v-model="filtros.filtroPesquisa.nome"
                        label="Poder"
                        placeholder="Acuidade com Arma..."
                        prepend-inner-icon="mdi-magnify"
                        clearable
                        hide-details
                        @update:model-value="filtros.filtrarComAtraso"
                    />
                    <v-text-field
                        v-model="filtros.filtroPesquisa.texto"
                        label="Procurar no texto"
                        placeholder="Com uma ação padrão..."
                        prepend-inner-icon="mdi-text-search"
                        clearable
                        hide-details
                        @update:model-value="filtros.filtrarComAtraso"
                    />
                </div>
                <div class="grade-filtros grade-filtros--larga">
                    <v-autocomplete
                        v-model="filtros.filtroPesquisa.tags"
                        :items="filtros.filtroOpcoes.Tags"
                        item-value="value"
                        item-title="name"
                        label="Tags"
                        multiple
                        clearable
                        chips
                        closable-chips
                        hide-details
                        @update:model-value="filtros.filterPoderes"
                    />
                    <v-select
                        v-model="filtros.filtroPesquisa.referencia"
                        :items="filtros.filtroOpcoes.Referência"
                        label="Referência"
                        multiple
                        clearable
                        chips
                        closable-chips
                        hide-details
                        @update:model-value="filtros.filterPoderes"
                    />
                </div>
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
                {{ filtros.filteredJson.length }} de {{ filtros.jsonPoderes.length }} poderes encontrados
            </p>

            <div v-if="filtros.filteredJson.length" class="grade-cartas">
                <PoderCard
                    v-for="(poder, i) in visiveis"
                    :key="poder.id"
                    :poder="poder"
                    :ativa="dialogoAberto && deslocamento + i === indiceAberto"
                    @abrir="abrir(i)"
                />
            </div>
            <v-alert v-else type="info" variant="tonal" icon="mdi-book-search-outline">
                Nenhum poder combina com a busca. Tente remover algum filtro.
            </v-alert>

            <PaginacaoBarra
                v-model:pagina="pagina"
                v-model:por-pagina="porPagina"
                :total-paginas="totalPaginas"
                :mostrando-tudo="mostrandoTudo"
            />
        </section>

        <DialogPoder v-model="dialogoAberto" v-model:indice="indiceAberto" />
        </div>
    </div>
</template>

<style scoped>
.grade-filtros--larga {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
}
</style>
