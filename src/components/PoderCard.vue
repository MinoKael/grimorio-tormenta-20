<script setup>
import { useFiltroPoderesStore } from '../stores/filtroPoderes';

defineProps({
    poder: { type: Object, required: true },
    ativa: { type: Boolean, default: false },
});
defineEmits(['abrir']);

const filtros = useFiltroPoderesStore();
</script>

<template>
    <div
        class="carta"
        :class="{ 'carta--ativa': ativa }"
        :aria-pressed="ativa"
        role="button"
        tabindex="0"
        :aria-label="`Abrir ${poder.nome}`"
        @click="$emit('abrir')"
        @keydown.enter.prevent="$emit('abrir')"
        @keydown.space.prevent="$emit('abrir')"
    >
        <h3 class="carta__nome">{{ poder.nome }}</h3>
        <div v-if="poder.tags?.length" class="d-flex flex-wrap ga-1">
            <span v-for="tag in poder.tags" :key="tag" class="etiqueta">
                {{ filtros.convertTag(tag) }}
            </span>
        </div>
        <div class="carta__rodape">
            <span class="rotulo">Referência:</span> {{ poder.referencia }}
        </div>
    </div>
</template>
