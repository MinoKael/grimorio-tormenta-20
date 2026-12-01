<script setup>
import { ref, onMounted } from 'vue';
import { getData } from '../plugins/global.js';
import PageBanner from '../components/PageBanner.vue';

const condicoes = ref([]);
const carregando = ref(true);

onMounted(async () => {
    condicoes.value = (await getData(import.meta.env.VITE_CONDICOES_API_URL)) || [];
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

            <v-progress-linear v-if="carregando" indeterminate color="tormentaText" />
            <v-alert v-else-if="!condicoes.length" type="warning" variant="tonal">
                Não foi possível carregar as condições.
            </v-alert>

            <!-- verbetes em colunas, no formato do livro: "Termo. texto" -->
            <div v-else class="verbetes">
                <article v-for="condicao in condicoes" :key="condicao.id" class="verbete">
                    <h3 class="verbete__nome">{{ condicao.nome }}.</h3>
                    <div class="livro livro-justificado" v-html="condicao.descricao" />
                    <hr class="ornamento verbete__separador" />
                </article>
            </div>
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
