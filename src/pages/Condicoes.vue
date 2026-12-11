<script setup>
import { reactive, ref, shallowRef, onMounted } from 'vue';
import { getData } from '../plugins/global.js';
import PageBanner from '../components/PageBanner.vue';
import { debounce, destacar, limparHtml, normalizeString } from '../utils/texto';

const condicoes = shallowRef([]);
const condicoesFiltradas = shallowRef([]);
const carregando = ref(true);

const filtroPesquisa = reactive({
    nome: '',
    texto: '',
});
const textoDestaque = ref('');

// textos já normalizados, na mesma ordem de condicoes (feito uma vez, no load)
let indice = [];

function filtrarCondicoes() {
    const termoNome = normalizeString(filtroPesquisa.nome);
    const termoTexto = normalizeString(filtroPesquisa.texto);

    const origem = condicoes.value;
    const resultado = [];
    for (let i = 0; i < origem.length; i++) {
        const linha = indice[i];
        if (termoNome && !linha.nome.includes(termoNome)) continue;
        if (termoTexto && !linha.texto.includes(termoTexto)) continue;
        resultado.push(origem[i]);
    }
    condicoesFiltradas.value = resultado;
    textoDestaque.value = filtroPesquisa.texto || '';
}

const filtrarComAtraso = debounce(filtrarCondicoes, 180);

function resetFiltro() {
    filtroPesquisa.nome = '';
    filtroPesquisa.texto = '';
    filtrarComAtraso.cancel();
    filtrarCondicoes();
}

onMounted(async () => {
    const bruto = (await getData(import.meta.env.VITE_CONDICOES_API_URL)) || [];
    indice = bruto.map((condicao) => ({
        nome: normalizeString(condicao.nome),
        texto: normalizeString(limparHtml(condicao.descricao)),
    }));
    condicoes.value = bruto;
    condicoesFiltradas.value = bruto;
    carregando.value = false;
});
</script>

<template>
    <div>
        <PageBanner titulo="Condições" />

        <section class="pagina">
            <p class="aviso-condicoes livro text-center">
                A menos que especificado o contrário, as condições terminam no fim da cena.
            </p>

            <div class="barra-busca">
                <div class="grade-filtros grade-filtros--larga">
                    <v-text-field
                        v-model="filtroPesquisa.nome"
                        label="Condição"
                        placeholder="Abalado..."
                        prepend-inner-icon="mdi-magnify"
                        clearable
                        hide-details
                        @update:model-value="filtrarComAtraso"
                    />
                    <v-text-field
                        v-model="filtroPesquisa.texto"
                        label="Procurar no texto"
                        placeholder="Testes de perícia..."
                        prepend-inner-icon="mdi-text-search"
                        clearable
                        hide-details
                        @update:model-value="filtrarComAtraso"
                    />
                </div>
                <div class="d-flex justify-end">
                    <v-btn
                        variant="text"
                        color="tormentaText"
                        prepend-icon="mdi-filter-remove-outline"
                        @click="resetFiltro"
                    >
                        Limpar filtros
                    </v-btn>
                </div>
            </div>

            <v-progress-linear v-if="carregando" indeterminate color="tormentaText" />
            <v-alert v-else-if="!condicoes.length" type="warning" variant="tonal">
                Não foi possível carregar as condições.
            </v-alert>
            <template v-else>
                <p class="contagem">
                    {{ condicoesFiltradas.length }} de {{ condicoes.length }} condições encontradas
                </p>

                <!-- verbetes em colunas, no formato do livro: "Termo. texto" -->
                <div v-if="condicoesFiltradas.length" class="verbetes">
                    <article v-for="condicao in condicoesFiltradas" :key="condicao.id" class="verbete">
                        <h3 class="verbete__nome">{{ condicao.nome }}.</h3>
                        <div
                            class="livro livro-justificado"
                            v-html="destacar(condicao.descricao, textoDestaque)"
                        />
                        <hr class="ornamento verbete__separador" />
                    </article>
                </div>
                <v-alert v-else type="info" variant="tonal" icon="mdi-book-search-outline">
                    Nenhuma condição combina com a busca. Tente remover algum filtro.
                </v-alert>
            </template>
        </section>
    </div>
</template>

<style scoped>
.aviso-condicoes {
    margin: 0 auto 20px;
    max-width: 60ch;
    font-style: italic;
    color: rgb(var(--v-theme-subtitulo));
}
.verbetes {
    column-width: 340px;
    column-gap: 36px;
    column-rule: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.verbete {
    break-inside: avoid;
    margin-bottom: 4px;
}
.verbete__separador {
    margin: 16px 0 14px;
}
.verbete:last-child .verbete__separador {
    display: none;
}
.verbete__nome {
    margin: 0 0 2px;
    font-family: var(--fonte-livro);
    font-size: 1.05rem;
    font-weight: 700;
    font-variant: small-caps;
    letter-spacing: 0.05em;
    color: rgb(var(--v-theme-tormentaText));
}
</style>
