<script setup>
import { OPCOES_POR_PAGINA } from '../composables/usePaginacao';

const pagina = defineModel('pagina', { type: Number, default: 1 });
const porPagina = defineModel('porPagina', { type: [Number, String], default: 30 });
defineProps({
    totalPaginas: { type: Number, default: 1 },
    mostrandoTudo: { type: Boolean, default: false },
});
</script>

<template>
    <div class="paginacao">
        <div class="paginacao__tamanho">
            <span class="text-body-2">Itens por página</span>
            <v-select
                v-model="porPagina"
                :items="OPCOES_POR_PAGINA"
                density="compact"
                hide-details
                aria-label="Itens por página"
            />
        </div>
        <v-pagination
            v-if="!mostrandoTudo"
            v-model="pagina"
            :length="totalPaginas"
            :total-visible="3"
            density="comfortable"
            active-color="tormentaText"
            class="paginacao__paginas"
        />
    </div>
</template>

<style scoped>
.paginacao {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 24px;
}
.paginacao__tamanho {
    display: flex;
    align-items: center;
    gap: 10px;
}
.paginacao__tamanho .v-select {
    width: 110px;
}
.paginacao__paginas {
    flex: 1 1 260px;
    min-width: 0;
}
</style>
