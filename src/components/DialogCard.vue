<script setup>
import { computed } from 'vue';
import DialogLeitura from './DialogLeitura.vue';
import { useFiltrosMagiasStore } from '../stores/filtrosMagias';
import { destacar, separarRotulo } from '../utils/texto';

/** Diálogo único das magias: a página só informa qual índice abrir. */
const aberto = defineModel({ type: Boolean, default: false });
const indice = defineModel('indice', { type: Number, default: 0 });

const filtros = useFiltrosMagiasStore();
const magia = computed(() => filtros.filteredJson[indice.value]);

const CAMPOS = [
    ['Execução', 'execucao'],
    ['Alcance', 'alcance'],
    ['Alvo', 'alvo'],
    ['Área', 'area'],
    ['Efeito', 'efeito'],
    ['Duração', 'duracao'],
    ['Resistência', 'resistencia'],
    ['Referência', 'referencia'],
];
const estatisticas = computed(() =>
    CAMPOS.filter(([, chave]) => magia.value?.[chave]).map(([rotulo, chave]) => ({
        rotulo,
        valor: magia.value[chave],
    }))
);
const textoComDestaque = computed(() =>
    magia.value ? destacar(magia.value.texto, filtros.filtroPesquisa.texto) : ''
);
const aprimoramentos = computed(() =>
    (magia.value?.aprimoramentos || []).map((linha) => {
        const { rotulo, corpo } = separarRotulo(linha);
        const html = rotulo ? `<span class="rotulo">${rotulo}</span>${corpo}` : corpo;
        return destacar(html, filtros.filtroPesquisa.texto);
    })
);
</script>

<template>
    <DialogLeitura v-model="aberto" v-model:indice="indice" :total="filtros.filteredJson.length">
        <template v-if="magia">
            <h2 class="leitura-titulo">{{ magia.nome }}</h2>
            <p class="subtitulo-livro text-center mb-4">
                {{ magia.tipo }} {{ magia.circulo }} ({{ magia.escola }})
                <span class="custo-pm ml-2">{{ magia.custo }} PM</span>
            </p>

            <p class="livro estatisticas">
                <span v-for="campo in estatisticas" :key="campo.rotulo" class="estatisticas__item">
                    <span class="rotulo">{{ campo.rotulo }}:</span> {{ campo.valor }}
                </span>
            </p>

            <hr class="ornamento" />

            <div class="livro livro-justificado text-pre-wrap" v-html="textoComDestaque" />

            <template v-if="aprimoramentos.length">
                <hr class="ornamento" />
                <p
                    v-for="(item, i) in aprimoramentos"
                    :key="i"
                    class="livro livro-justificado"
                    v-html="item"
                />
            </template>
        </template>
    </DialogLeitura>
</template>

<style scoped>
.estatisticas {
    margin: 0;
}
.estatisticas__item:not(:last-child)::after {
    content: '; ';
}
</style>
