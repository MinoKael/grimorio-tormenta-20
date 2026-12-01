<script setup>
import { onBeforeUnmount, ref, watch } from 'vue';
import { useDisplay } from 'vuetify';

/**
 * Leitura de magias e poderes. No desktop abre como uma coluna estreita ao
 * lado da lista (como a coluna do livro), fixa na tela; no celular continua
 * sendo um diálogo em tela cheia. Anterior/próximo, setas e Esc funcionam
 * nos dois, e o atalho só existe enquanto a leitura está aberta.
 */
const props = defineProps({
    modelValue: { type: Boolean, default: false },
    indice: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
});
const emit = defineEmits(['update:modelValue', 'update:indice']);

const { mdAndUp } = useDisplay();
const corpo = ref(null);

function fechar() {
    emit('update:modelValue', false);
}
function anterior() {
    if (props.indice > 0) emit('update:indice', props.indice - 1);
}
function proximo() {
    if (props.indice < props.total - 1) emit('update:indice', props.indice + 1);
}
function aoTeclar(evento) {
    // não rouba as setas de quem está digitando na busca
    const alvo = evento.target;
    if (alvo instanceof HTMLElement && alvo.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (evento.key === 'ArrowLeft') anterior();
    else if (evento.key === 'ArrowRight') proximo();
    else if (evento.key === 'Escape' && mdAndUp.value) fechar();
}

watch(
    () => props.modelValue,
    (aberto) => {
        if (aberto) window.addEventListener('keydown', aoTeclar);
        else window.removeEventListener('keydown', aoTeclar);
    }
);
// ao trocar de item, o texto novo começa do topo
watch(
    () => props.indice,
    () => corpo.value?.scrollTo?.({ top: 0 })
);
onBeforeUnmount(() => window.removeEventListener('keydown', aoTeclar));
</script>

<template>
    <aside v-if="mdAndUp && modelValue" class="painel" aria-label="Leitura">
        <div class="painel__faixa" aria-hidden="true" />
        <div class="painel__barra">
            <v-btn
                icon="mdi-arrow-left"
                size="small"
                variant="text"
                aria-label="Anterior"
                :disabled="indice <= 0"
                @click="anterior"
            />
            <span class="painel__posicao">{{ indice + 1 }} / {{ total }}</span>
            <v-btn
                icon="mdi-arrow-right"
                size="small"
                variant="text"
                aria-label="Próximo"
                :disabled="indice >= total - 1"
                @click="proximo"
            />
            <v-spacer />
            <v-btn icon="mdi-close" size="small" variant="text" aria-label="Fechar" @click="fechar" />
        </div>
        <div ref="corpo" class="painel__corpo">
            <slot />
        </div>
    </aside>

    <v-dialog
        v-else-if="!mdAndUp"
        :model-value="modelValue"
        max-width="820"
        scrollable
        fullscreen
        transition="dialog-bottom-transition"
        @update:model-value="emit('update:modelValue', $event)"
    >
        <v-card class="leitura">
            <div class="leitura__faixa" aria-hidden="true" />
            <v-card-text class="leitura__corpo">
                <slot />
            </v-card-text>
            <v-divider />
            <v-card-actions class="leitura__acoes">
                <v-btn
                    icon="mdi-arrow-left"
                    aria-label="Anterior"
                    :disabled="indice <= 0"
                    @click="anterior"
                />
                <v-btn
                    class="flex-grow-1 font-tormenta-sm"
                    color="tormentaText"
                    variant="flat"
                    @click="fechar"
                >
                    Fechar
                </v-btn>
                <v-btn
                    icon="mdi-arrow-right"
                    aria-label="Próximo"
                    :disabled="indice >= total - 1"
                    @click="proximo"
                />
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>

<style scoped>
/* ---- coluna fixa (desktop) ---- */
.painel {
    position: sticky;
    top: 116px;
    display: flex;
    flex-direction: column;
    max-height: calc(100vh - 116px - 16px);
    min-width: 450px!important;
    overflow: hidden;
    color: rgb(var(--v-theme-on-surface));
    background: rgb(var(--v-theme-surface));
    border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
    border-radius: var(--raio);
    box-shadow: var(--sombra-carta-hover);
}
.painel__faixa {
    flex: none;
    height: 8px;
    background: var(--banner-fundo);
    border-bottom: 2px solid var(--banner-brilho);
}
.painel__barra {
    flex: none;
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 4px 8px;
    border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.painel__posicao {
    min-width: 5.5em;
    text-align: center;
    font-size: 0.8rem;
    color: rgb(var(--v-theme-subtitulo));
}
.painel__corpo {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    padding: 18px 20px 24px;
}

/* ---- tela cheia (celular) ---- */
.leitura {
    overflow: hidden;
}
.leitura__faixa {
    flex: none;
    height: 10px;
    background: var(--banner-fundo);
    border-bottom: 2px solid var(--banner-brilho);
}
.leitura__corpo {
    padding: 16px 16px 8px;
}
.leitura__acoes {
    gap: 8px;
    padding: 10px 16px;
}
</style>
