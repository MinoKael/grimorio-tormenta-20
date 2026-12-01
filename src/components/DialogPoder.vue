<script setup>
import { computed } from 'vue';
import DialogLeitura from './DialogLeitura.vue';
import { useFiltroPoderesStore } from '../stores/filtroPoderes';
import { destacar } from '../utils/texto';

/** Diálogo único dos poderes: a página só informa qual índice abrir. */
const aberto = defineModel({ type: Boolean, default: false });
const indice = defineModel('indice', { type: Number, default: 0 });

const filtros = useFiltroPoderesStore();
const poder = computed(() => filtros.filteredJson[indice.value]);
// recalcula só quando o poder aberto ou o termo buscado mudam
const textoComDestaque = computed(() =>
    poder.value ? destacar(poder.value.texto, filtros.filtroPesquisa.texto) : ''
);
</script>

<template>
    <DialogLeitura v-model="aberto" v-model:indice="indice" :total="filtros.filteredJson.length">
        <template v-if="poder">
            <h2 class="leitura-titulo">{{ poder.nome }}</h2>
            <div v-if="poder.tags?.length" class="d-flex justify-center flex-wrap ga-1 mb-3">
                <span v-for="tag in poder.tags" :key="tag" class="etiqueta etiqueta--cheia">
                    {{ filtros.convertTag(tag) }}
                </span>
            </div>
            <p class="livro text-center mb-0">
                <span class="rotulo">Referência:</span> {{ poder.referencia }}
            </p>

            <hr class="ornamento" />

            <div class="livro livro-justificado text-pre-wrap" v-html="textoComDestaque" />
        </template>
    </DialogLeitura>
</template>
