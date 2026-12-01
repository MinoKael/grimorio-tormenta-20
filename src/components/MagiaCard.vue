<script setup>
import { computed } from 'vue';

const props = defineProps({
    magia: { type: Object, required: true },
    ativa: { type: Boolean, default: false },
});
defineEmits(['abrir']);

const resumo = computed(() =>
    [
        ['Execução', props.magia.execucao],
        ['Alcance', props.magia.alcance],
        ['Duração', props.magia.duracao],
    ].filter(([, valor]) => valor)
);
</script>

<template>
    <div
        class="carta"
        :class="{ 'carta--ativa': ativa }"
        :aria-pressed="ativa"
        role="button"
        tabindex="0"
        :aria-label="`Abrir ${magia.nome}`"
        @click="$emit('abrir')"
        @keydown.enter.prevent="$emit('abrir')"
        @keydown.space.prevent="$emit('abrir')"
    >
        <div class="d-flex align-start justify-space-between ga-2">
            <h3 class="carta__nome">{{ magia.nome }}</h3>
            <span class="custo-pm">{{ magia.custo }} PM</span>
        </div>
        <div class="carta__meta subtitulo-livro">
            {{ magia.tipo }} {{ magia.circulo }} ({{ magia.escola }})
        </div>
        <div v-if="resumo.length" class="resumo livro">
            <span v-for="[rotulo, valor] in resumo" :key="rotulo" class="resumo__item">
                <span class="rotulo">{{ rotulo }}:</span> {{ valor }}
            </span>
        </div>
        <div class="carta__rodape">
            <span class="rotulo">Referência:</span> {{ magia.referencia }}
        </div>
    </div>
</template>

<style scoped>
.resumo {
    font-size: 0.88rem;
    line-height: 1.45;
}
.resumo__item:not(:last-child)::after {
    content: '; ';
}
</style>
