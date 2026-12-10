<script setup>
import { onMounted, defineAsyncComponent, computed } from 'vue';
import { useDisplay } from 'vuetify';
import Footer from './components/Footer.vue';
import ThemeToggle from './components/ThemeToggle.vue';
import Magias from './pages/Magias.vue';
import { useFiltrosMagiasStore } from './stores/filtrosMagias';
import { useFiltroPoderesStore } from './stores/filtroPoderes';
import { useGlobalStore } from './stores/globalStore';

// Só Magias (aba inicial) vai no pacote principal; o resto baixa quando a aba abre.
const Poderes = defineAsyncComponent(() => import('./pages/Poderes.vue'));
const Condicoes = defineAsyncComponent(() => import('./pages/Condicoes.vue'));
const Itens = defineAsyncComponent(() => import('./pages/Itens.vue'));
const Viagens = defineAsyncComponent(() => import('./pages/Viagens.vue'));
const Forja = defineAsyncComponent(() => import('./pages/Forja.vue'));
const Token = defineAsyncComponent(() => import('./pages/Token.vue'));

const ABAS = [
    { id: 1, nome: 'Magias', icone: 'mdi-auto-fix', pagina: Magias, dados: 'magias' },
    { id: 2, nome: 'Poderes', icone: 'mdi-lightning-bolt', pagina: Poderes, dados: 'poderes' },
    { id: 3, nome: 'Condições', icone: 'mdi-skull-crossbones-outline', pagina: Condicoes, evento: 'Condicoes' },
    { id: 4, nome: 'Itens', icone: 'mdi-sword-cross', pagina: Itens },
    { id: 5, nome: 'Viagens', icone: 'mdi-map-marker-path', pagina: Viagens },
    { id: 6, nome: 'Forja', icone: 'mdi-anvil', pagina: Forja },
    { id: 7, nome: 'Token', icone: 'mdi-account-circle-outline', pagina: Token },
];

const filtrosMagiasStore = useFiltrosMagiasStore();
const filtroPoderesStore = useFiltroPoderesStore();
const globalStore = useGlobalStore();
const { smAndUp, lgAndUp } = useDisplay();
const slotDasAbas = computed(() => (lgAndUp.value ? 'default' : 'extension'));

// Magias e Poderes dependem da API; as demais abas não, então nunca ficam presas a ela.
const FONTES = {
    magias: { store: filtrosMagiasStore, carregar: () => filtrosMagiasStore.loadMagias(), vazio: () => !filtrosMagiasStore.jsonMagias.length },
    poderes: { store: filtroPoderesStore, carregar: () => filtroPoderesStore.loadPoderes(), vazio: () => !filtroPoderesStore.jsonPoderes.length },
};
function estado(fonte) {
    if (!fonte) return 'pronto';
    const { store, vazio } = FONTES[fonte];
    if (store.loading) return 'carregando';
    return vazio() ? 'erro' : 'pronto';
}

function incluirEvento(tab) {
    // o gtag pode não existir (bloqueador de anúncios): analytics nunca deve quebrar a aba
    window.gtag?.('event', `clique_${tab}`, {
        event_category: 'interacao',
        event_label: `Botão ${tab}`,
    });
}

onMounted(() => {
    // em paralelo; cada aba aparece assim que o seu dado chega
    Object.values(FONTES).forEach((fonte) => fonte.carregar());
});
</script>

<template>
    <v-app>
        <v-app-bar flat class="topo" :height="56" :extension-height="48">
            <template #title>
                <span class="topo__titulo">
                    {{ smAndUp ? 'Grimório Tormenta 20' : 'Grimório T20' }}
                </span>
            </template>

            <template #[slotDasAbas]>
                <v-tabs
                    :model-value="globalStore.currentTab"
                    :align-tabs="lgAndUp ? 'center' : 'start'"
                    color="white"
                    slider-color="ouro"
                    show-arrows
                    class="topo__tabs"
                    @update:model-value="globalStore.setCurrentTab"
                >
                    <v-tab
                        v-for="aba in ABAS"
                        :key="aba.id"
                        :value="aba.id"
                        :prepend-icon="smAndUp ? aba.icone : undefined"
                        :aria-label="aba.nome"
                        @click="incluirEvento(aba.evento || aba.nome)"
                    >
                        {{ aba.nome }}
                    </v-tab>
                </v-tabs>
            </template>

            <template #append>
                <ThemeToggle />
            </template>
        </v-app-bar>

        <v-main>
            <v-tabs-window
                :model-value="globalStore.currentTab"
                @update:model-value="globalStore.setCurrentTab"
            >
                <!-- cada aba só é montada na primeira vez que é aberta -->
                <v-tabs-window-item
                    v-for="aba in ABAS"
                    :key="aba.id"
                    :value="aba.id"
                    :transition="false"
                    :reverse-transition="false"
                >
                    <v-container
                        v-if="estado(aba.dados) === 'carregando'"
                        class="estado d-flex flex-column align-center justify-center ga-4"
                    >
                        <v-progress-circular indeterminate color="tormentaText" size="64" width="7" />
                        <div class="font-tormenta">Carregando dados...</div>
                    </v-container>
                    <v-container
                        v-else-if="estado(aba.dados) === 'erro'"
                        class="estado d-flex flex-column align-center justify-center ga-4"
                    >
                        <v-alert type="error" variant="tonal" max-width="520" icon="mdi-cloud-off-outline">
                            Não foi possível carregar os dados de {{ aba.nome.toLowerCase() }}. Verifique a conexão e tente de novo.
                        </v-alert>
                        <v-btn color="tormentaText" prepend-icon="mdi-refresh" @click="FONTES[aba.dados].carregar()">
                            Tentar de novo
                        </v-btn>
                    </v-container>
                    <component :is="aba.pagina" v-else />
                </v-tabs-window-item>
            </v-tabs-window>
        </v-main>
        <Footer />
    </v-app>
</template>

<style scoped>
/* mesmo vermelho do banner da página, sem emenda: os dois formam um bloco só */
.v-toolbar.topo {
    color: #fff !important;
    background: var(--banner-fundo) !important;
}
.estado {
    min-height: 60vh;
}
.topo :deep(.v-toolbar-title) {
    flex: 0 1 auto; /* o título não disputa espaço com as abas */
    min-width: 0;
}
.topo__titulo {
    display: block;
    font-family: 'Tormenta20', var(--fonte-ui);
    word-spacing: -0.4ch;
    text-shadow: 0 2px 0 rgba(0, 0, 0, 0.45);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.topo__tabs {
    flex: 1 1 auto;
    min-width: 0;
    max-width: 100%;
}
</style>
