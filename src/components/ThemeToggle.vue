<script setup>
import { computed } from 'vue';
import { useTheme } from 'vuetify';
import { CHAVE_TEMA } from '../plugins/vuetify';

const tema = useTheme();
const escuro = computed(() => tema.global.name.value === 'dark');

function alternar() {
    const proximo = escuro.value ? 'light' : 'dark';
    tema.global.name.value = proximo;
    document.documentElement.setAttribute('data-tema', proximo);
    try {
        localStorage.setItem(CHAVE_TEMA, proximo);
    } catch {
        /* armazenamento bloqueado: o tema vale só nesta visita */
    }
}
</script>

<template>
    <v-btn
        :icon="escuro ? 'mdi-weather-sunny' : 'mdi-weather-night'"
        :aria-label="escuro ? 'Mudar para o modo claro' : 'Mudar para o modo escuro'"
        :title="escuro ? 'Modo claro' : 'Modo escuro'"
        variant="text"
        @click="alternar"
    />
</template>
