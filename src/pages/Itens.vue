<script setup>
import { ref, onMounted, reactive, computed, shallowReactive } from 'vue';
import { getData } from '../plugins/global.js';
import DataTableItens from '../components/DataTableItens.vue';
import PageBanner from '../components/PageBanner.vue';
import { normalizeString } from '../utils/texto';

const itens = shallowReactive({
    armas: { data: [] },
    armaduras_escudos: {},
    itens_gerais: {},
    itens_superiores: {},
    itens_magicos: {},
});
const carregando = ref(true);

const search = reactive({});
const selecionada = ref('armas');

const CATEGORIAS_MAGICAS = ['armas', 'armaduras_escudos', 'acessorios', 'esotericos'];
const juntar = (campo) =>
    computed(() =>
        CATEGORIAS_MAGICAS.flatMap((cat) => {
            const bloco = itens.itens_magicos?.[cat];
            return bloco?.[campo] || (campo === 'especificos' ? bloco?.especificas : null) || [];
        })
    );
const encantosMagicos = juntar('encantos');
const especificosMagicos = juntar('especificos');

const coluna = (title, key) => ({ title, key, align: 'start' });
const expandir = { title: '', key: 'data-table-expand' };

/**
 * Cada tabela guarda as linhas já ordenadas e com o texto de busca
 * normalizado (calculado uma vez, quando os dados chegam). Digitar só filtra.
 */
function criarTabela({ nome, title, icon, headers, fonte, campos, ordenar = true }) {
    const linhas = computed(() => {
        const origem = [...(fonte() || [])];
        if (ordenar) origem.sort((a, b) => a.nome.localeCompare(b.nome));
        return origem.map((item) => ({
            item,
            texto: (campos ? campos.map((c) => item[c]) : Object.values(item))
                .map(normalizeString)
                .join('\u0001'),
        }));
    });
    const items = computed(() => {
        const termo = normalizeString(search[nome]);
        return termo
            ? linhas.value.filter((l) => l.texto.includes(termo)).map((l) => l.item)
            : linhas.value.map((l) => l.item);
    });
    return { nome, title, icon, headers: [expandir, ...headers], items };
}

const tabelas = [
    criarTabela({
        nome: 'armas',
        title: 'Armas',
        icon: 'mdi-sword',
        headers: [
            coluna('Arma', 'nome'),
            coluna('Proposito', 'proposito'),
            coluna('Empunhadura', 'empunhadura'),
            coluna('Preço', 'preco'),
            coluna('Dano', 'dano'),
            coluna('Crítico', 'critico'),
            coluna('Alcance', 'alcance'),
            coluna('Tipo', 'tipo'),
            coluna('Espaços', 'espacos'),
            coluna('Referência', 'referencia'),
        ],
        fonte: () => itens.armas?.data,
        campos: ['nome', 'proposito', 'empunhadura', 'preco', 'dano', 'critico', 'alcance', 'tipo', 'espacos', 'referencia', 'descricao'],
    }),
    criarTabela({
        nome: 'armaduras_escudos',
        title: 'Armaduras e Escudos',
        icon: 'mdi-shield-half-full',
        headers: [
            coluna('Nome', 'nome'),
            coluna('Preço', 'preco'),
            coluna('Bônus', 'bonus'),
            coluna('Penalidade', 'penalidade'),
            coluna('Espaços', 'espacos'),
            coluna('Referência', 'referencia'),
        ],
        fonte: () => itens.armaduras_escudos?.data,
        campos: ['nome', 'preco', 'bonus', 'penalidade', 'espacos', 'referencia', 'descricao'],
    }),
    criarTabela({
        nome: 'itens_gerais',
        title: 'Itens Gerais',
        icon: 'mdi-sack',
        headers: [coluna('Nome', 'nome'), coluna('Preço', 'preco'), coluna('Espaços', 'espacos'), coluna('Referência', 'referencia')],
        fonte: () => itens.itens_gerais?.data,
        campos: ['nome', 'preco', 'espacos', 'referencia', 'descricao'],
    }),
    criarTabela({
        nome: 'melhorias',
        title: 'Melhorias',
        icon: 'mdi-hammer-screwdriver',
        headers: [coluna('Nome', 'nome'), coluna('Efeito', 'efeito'), coluna('Referência', 'referencia')],
        fonte: () => itens.itens_superiores?.melhorias,
    }),
    criarTabela({
        nome: 'material_especial',
        title: 'Materiais Especiais',
        icon: 'mdi-diamond-stone',
        headers: [
            coluna('Nome', 'nome'),
            coluna('Arma', 'arma'),
            coluna('Armadura e Escudo', 'armadura_escudo'),
            coluna('Esotérico', 'esoterico'),
            coluna('Referência', 'referencia'),
        ],
        fonte: () => itens.itens_superiores?.material_especial,
    }),
    criarTabela({
        nome: 'encantos',
        title: 'Encantos',
        icon: 'mdi-star-four-points',
        headers: [coluna('Nome', 'nome'), coluna('Referência', 'referencia')],
        fonte: () => encantosMagicos.value,
        campos: ['nome', 'tipo', 'efeito', 'preco', 'referencia'],
        ordenar: false,
    }),
    criarTabela({
        nome: 'itens_magicos',
        title: 'Itens Mágicos',
        icon: 'mdi-crystal-ball',
        headers: [coluna('Nome', 'nome'), coluna('Categoria', 'categoria'), coluna('Preço', 'preco'), coluna('Referência', 'referencia')],
        fonte: () => especificosMagicos.value,
        campos: ['nome', 'tipo', 'descricao', 'preco', 'referencia'],
        ordenar: false,
    }),
];
tabelas.forEach((t) => (search[t.nome] = ''));

const tabelaAtual = computed(() => tabelas.find((t) => t.nome === selecionada.value) || tabelas[0]);

const headersHabilidades = [coluna('Nome', 'nome'), coluna('Descrição', 'descricao'), coluna('Referência', 'referencia')];

onMounted(async () => {
    const data = await getData(import.meta.env.VITE_ITENS_API_URL);
    if (data) Object.assign(itens, data);
    carregando.value = false;
});
</script>

<template>
    <div>
        <PageBanner titulo="Itens" subtitulo="Armas, armaduras, equipamento geral e itens mágicos" />

        <section class="pagina">
            <v-chip-group
                v-model="selecionada"
                mandatory
                show-arrows
                selected-class="chip-ativo"
                class="seletor-tabela"
            >
                <v-chip
                    v-for="tabela in tabelas"
                    :key="tabela.nome"
                    :value="tabela.nome"
                    :prepend-icon="tabela.icon"
                    variant="outlined"
                    size="large"
                    class="font-tormenta-xs"
                >
                    {{ tabela.title }}
                </v-chip>
            </v-chip-group>

            <v-progress-linear v-if="carregando" indeterminate color="tormentaText" class="mb-4" />

            <DataTableItens
                :titulo="tabelaAtual.title"
                :headers="tabelaAtual.headers"
                :items="tabelaAtual.items.value"
                :search="search[tabelaAtual.nome]"
                @update:search="search[tabelaAtual.nome] = $event"
            />

            <v-expansion-panels v-if="tabelaAtual.nome === 'armas'" multiple class="mt-4">
                <v-expansion-panel>
                    <v-expansion-panel-title class="font-tormenta-sm texto-vermelho">
                        Tabela Dano de Armas
                    </v-expansion-panel-title>
                    <v-expansion-panel-text>
                        <div class="livro" v-html="itens.armas?.tabela_dano_armas" />
                    </v-expansion-panel-text>
                </v-expansion-panel>
                <v-expansion-panel>
                    <v-expansion-panel-title class="font-tormenta-sm texto-vermelho">
                        Habilidades de Armas
                    </v-expansion-panel-title>
                    <v-expansion-panel-text>
                        <v-data-table
                            :items="itens.armas?.habilidades || []"
                            :headers="headersHabilidades"
                            item-value="nome"
                            :items-per-page="-1"
                            hide-default-footer
                            fixed-header
                        >
                            <template #item.descricao="{ item }">
                                <span class="livro" v-html="item.descricao" />
                            </template>
                        </v-data-table>
                    </v-expansion-panel-text>
                </v-expansion-panel>
            </v-expansion-panels>
        </section>
    </div>
</template>

<style scoped>
.seletor-tabela {
    margin-bottom: 12px;
}
.seletor-tabela :deep(.v-slide-group__content) {
    justify-content: center;
}
.seletor-tabela :deep(.chip-ativo) {
    color: rgb(var(--v-theme-on-tormentaText));
    background: rgb(var(--v-theme-tormentaText));
    border-color: rgb(var(--v-theme-tormentaText));
}
.seletor-tabela :deep(.chip-ativo .v-chip__overlay) {
    opacity: 0;
}
</style>
