<script setup>
import { ref, onMounted, reactive, computed, shallowReactive } from 'vue';
import { getData } from '../plugins/global.js';
import DataTableItens from '../components/DataTableItens.vue';
import PageBanner from '../components/PageBanner.vue';
import { debounce, limparHtml, normalizeString } from '../utils/texto';

const itens = shallowReactive({
    armas: { data: [] },
    armaduras_escudos: {},
    itens_gerais: {},
    itens_superiores: {},
    itens_magicos: {},
});
const carregando = ref(true);

const search = reactive({});
const searchTexto = reactive({});
const filtrosAplicados = reactive({});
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
 * Cada tabela guarda as linhas já ordenadas e com o texto das colunas e da
 * descrição normalizados separadamente (calculado uma vez, quando os dados
 * chegam). Cada categoria mantém seus próprios termos de busca.
 */
function criarTabela({ nome, title, icon, headers, fonte, campos, camposTexto = ['descricao'], ordenar = true }) {
    const linhas = computed(() => {
        const origem = [...(fonte() || [])];
        if (ordenar) origem.sort((a, b) => a.nome.localeCompare(b.nome));
        return origem.map((item) => ({
            item,
            textoColunas: (campos ? campos.map((c) => item[c]) : Object.values(item))
                .map((v) => normalizeString(limparHtml(v)))
                .join('\u0001'),
            textoDescricao: camposTexto
                .map((c) => normalizeString(limparHtml(item[c])))
                .join('\u0001'),
        }));
    });

    const aplicar = debounce(() => {
        filtrosAplicados[nome] = {
            geral: search[nome] || '',
            texto: searchTexto[nome] || '',
        };
    }, 180);

    const atualizarBusca = (valor) => {
        search[nome] = valor ?? '';
        aplicar();
    };
    const atualizarBuscaTexto = (valor) => {
        searchTexto[nome] = valor ?? '';
        aplicar();
    };

    const items = computed(() => {
        const termoGeral = normalizeString(filtrosAplicados[nome]?.geral);
        const termoTexto = normalizeString(filtrosAplicados[nome]?.texto);
        if (!termoGeral && !termoTexto) return linhas.value.map((l) => l.item);
        return linhas.value
            .filter((l) => {
                if (termoGeral && !l.textoColunas.includes(termoGeral)) return false;
                if (termoTexto && !l.textoDescricao.includes(termoTexto)) return false;
                return true;
            })
            .map((l) => l.item);
    });

    const textoDestaque = computed(() => filtrosAplicados[nome]?.texto || '');

    return {
        nome,
        title,
        icon,
        headers: [expandir, ...headers],
        items,
        textoDestaque,
        atualizarBusca,
        atualizarBuscaTexto,
        limparBusca: () => {
            aplicar.cancel();
            search[nome] = '';
            searchTexto[nome] = '';
            filtrosAplicados[nome] = { geral: '', texto: '' };
        },
    };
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
        campos: ['nome', 'proposito', 'empunhadura', 'preco', 'dano', 'critico', 'alcance', 'tipo', 'espacos', 'referencia', 'grupo'],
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
        campos: ['nome', 'preco', 'bonus', 'penalidade', 'espacos', 'referencia', 'grupo'],
    }),
    criarTabela({
        nome: 'itens_gerais',
        title: 'Itens Gerais',
        icon: 'mdi-sack',
        headers: [coluna('Nome', 'nome'), coluna('Preço', 'preco'), coluna('Espaços', 'espacos'), coluna('Referência', 'referencia')],
        fonte: () => itens.itens_gerais?.data,
        campos: ['nome', 'preco', 'espacos', 'referencia', 'grupo'],
    }),
    criarTabela({
        nome: 'melhorias',
        title: 'Melhorias',
        icon: 'mdi-hammer-screwdriver',
        headers: [coluna('Nome', 'nome'), coluna('Efeito', 'efeito'), coluna('Referência', 'referencia')],
        fonte: () => itens.itens_superiores?.melhorias,
        campos: ['nome', 'efeito', 'referencia', 'grupo'],
        camposTexto: ['descricao', 'efeito'],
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
        campos: ['nome', 'arma', 'armadura_escudo', 'esoterico', 'referencia'],
        camposTexto: ['descricao', 'arma', 'armadura_escudo', 'esoterico'],
    }),
    criarTabela({
        nome: 'encantos',
        title: 'Encantos',
        icon: 'mdi-star-four-points',
        headers: [coluna('Nome', 'nome'), coluna('Referência', 'referencia')],
        fonte: () => encantosMagicos.value,
        campos: ['nome', 'tipo', 'efeito', 'preco', 'referencia', 'grupo'],
        camposTexto: ['descricao', 'efeito'],
        ordenar: false,
    }),
    criarTabela({
        nome: 'itens_magicos',
        title: 'Itens Mágicos',
        icon: 'mdi-crystal-ball',
        headers: [coluna('Nome', 'nome'), coluna('Categoria', 'categoria'), coluna('Preço', 'preco'), coluna('Referência', 'referencia')],
        fonte: () => especificosMagicos.value,
        campos: ['nome', 'categoria', 'tipo', 'preco', 'referencia', 'grupo'],
        ordenar: false,
    }),
];
tabelas.forEach((t) => {
    search[t.nome] = '';
    searchTexto[t.nome] = '';
    filtrosAplicados[t.nome] = { geral: '', texto: '' };
});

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
                :categoria="tabelaAtual.nome"
                :titulo="tabelaAtual.title"
                :headers="tabelaAtual.headers"
                :items="tabelaAtual.items.value"
                :search="search[tabelaAtual.nome]"
                :search-texto="searchTexto[tabelaAtual.nome]"
                :texto-destaque="tabelaAtual.textoDestaque.value"
                @update:search="tabelaAtual.atualizarBusca"
                @update:search-texto="tabelaAtual.atualizarBuscaTexto"
                @limpar="tabelaAtual.limparBusca"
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
