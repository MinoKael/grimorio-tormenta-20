import { defineStore } from 'pinia';
import { computed, reactive, ref, shallowRef } from 'vue';
import { getData } from '../plugins/global';
import { chaveOrdem, debounce, limparHtml, normalizeString } from '../utils/texto';

const base = {
    nome: '',
    texto: '',
    tipo: [],
    circulo: [],
    escola: [],
    execucao: [],
    alcance: [],
    alvo: [],
    area: [],
    efeito: [],
    duracao: [],
    resistencia: [],
    referencia: [],
};

// campos filtrados por texto (menos nome e efeito, que têm regra própria)
const CAMPOS_LISTA = [
    ['alcance', 'Alcance'],
    ['alvo', 'Alvo'],
    ['area', 'Área'],
    ['circulo'],
    ['duracao', 'Duração'],
    ['escola'],
    ['execucao', 'Execução'],
    ['resistencia', 'Resistência'],
    ['tipo'],
    ['referencia', 'Referência'],
];

export const useFiltrosMagiasStore = defineStore('filtrosMagias', () => {
    const filtroPesquisa = reactive({ ...base });
    const filtroOpcoes = reactive({
        Tipo: ['Arcana', 'Divina', 'Universal'],
        Círculo: [1, 2, 3, 4, 5],
        Escola: [
            'Abjuração',
            'Adivinhação',
            'Convocação',
            'Encantamento',
            'Evocação',
            'Ilusão',
            'Necromancia',
            'Transmutação',
        ],
        Execução: ['Livre', 'Reação', 'Padrão', 'Movimento', 'Completa', 'Outros'],
        Alcance: ['Pessoal', 'Toque', 'Curto', 'Médio', 'Longo', 'Ilimitado', 'Outros'],
        Alvo: ['Criatura', 'Objeto', 'Você', 'Outros'],
        Área: ['Cilindro', 'Cone', 'Cubo', 'Esfera', 'Linha', 'Quadrado', 'Outros'],
        Efeito: ['Efeitos'],
        Duração: ['Instantânea', 'Cena', 'Sustentada', 'Descarregada', 'Outros'],
        Resistência: ['Fortitude', 'Reflexos', 'Vontade', 'Outros'],
        Referência: [
            'Tormenta 20',
            'Dragão Brasil',
            'Guia de NPCs',
            'Atlas de Arton',
            'Ameaças de Arton',
            'Deuses de Arton',
            'Heróis de Arton',
        ],
    });

    // listas grandes: só a troca da lista inteira precisa ser reativa
    const jsonMagias = shallowRef([]);
    const filteredJson = shallowRef([]);
    const loading = ref(true);

    // campos já normalizados, na mesma ordem de jsonMagias (feito uma vez, no load)
    let indice = [];
    // opções normalizadas por filtro (feito uma vez)
    const opcoesNorm = {};
    for (const [campo, rotulo] of CAMPOS_LISTA) {
        if (rotulo && filtroOpcoes[rotulo]) opcoesNorm[campo] = filtroOpcoes[rotulo].map(normalizeString);
    }

    async function loadMagias() {
        loading.value = true;
        const bruto = (await getData(import.meta.env.VITE_MAGIAS_API_URL)) || [];
        const ordenadas = bruto
            .map((magia) => ({ magia, chave: chaveOrdem(magia.nome) }))
            .sort((a, b) => (a.chave < b.chave ? -1 : a.chave > b.chave ? 1 : 0))
            .map(({ magia }) => magia);

        indice = ordenadas.map((magia) => {
            const linha = {
                nome: normalizeString(magia.nome),
                texto: normalizeString(limparHtml(magia.texto)),
                aprimoramentos: (magia.aprimoramentos || []).map((a) => normalizeString(limparHtml(a))),
                nulo: {},
            };
            for (const [campo] of CAMPOS_LISTA) {
                linha[campo] = normalizeString(magia[campo]);
                linha.nulo[campo] = magia[campo] === null;
            }
            linha.efeitoNulo = magia.efeito === null;
            return linha;
        });
        jsonMagias.value = ordenadas;
        filteredJson.value = ordenadas;
        loading.value = false;
    }

    function resetFiltro() {
        Object.keys(base).forEach((chave) => {
            filtroPesquisa[chave] = Array.isArray(base[chave]) ? [] : base[chave];
        });
        filterMagias();
    }

    function filterMagias() {
        const termoNome = normalizeString(filtroPesquisa.nome);
        const termoTexto = normalizeString(filtroPesquisa.texto);
        const efeitoOk =
            filtroPesquisa.efeito.length === 0 ||
            (filtroPesquisa.efeito.length === 1 && filtroPesquisa.efeito[0] === 'Efeitos');
        const efeitoExigeValor = filtroPesquisa.efeito.length === 1;

        // só os filtros ativos entram no laço
        const ativos = CAMPOS_LISTA.filter(([campo]) => filtroPesquisa[campo].length > 0).map(([campo]) => ({
            campo,
            valores: filtroPesquisa[campo].map(normalizeString),
            outros: filtroPesquisa[campo].includes('Outros'),
            opcoes: opcoesNorm[campo] || [],
        }));

        const origem = jsonMagias.value;
        const resultado = [];
        for (let i = 0; i < origem.length; i++) {
            const linha = indice[i];
            if (termoNome && !linha.nome.includes(termoNome)) continue;
            if (
                termoTexto &&
                !linha.texto.includes(termoTexto) &&
                !linha.aprimoramentos.some((a) => a.includes(termoTexto))
            ) {
                continue;
            }
            if (!efeitoOk) continue;
            if (efeitoExigeValor && linha.efeitoNulo) continue;

            let passa = true;
            for (const filtro of ativos) {
                const valor = linha[filtro.campo];
                const casa =
                    filtro.valores.some((v) => valor.includes(v)) ||
                    (filtro.outros && !linha.nulo[filtro.campo] && !filtro.opcoes.some((o) => valor.includes(o)));
                if (!casa) {
                    passa = false;
                    break;
                }
            }
            if (passa) resultado.push(origem[i]);
        }
        filteredJson.value = resultado;
    }

    /** Para campos de texto: espera a pessoa parar de digitar. */
    const filtrarComAtraso = debounce(filterMagias, 180);

    const filtrosAtivos = computed(() => {
        let total = 0;
        for (const chave of Object.keys(base)) {
            if (chave === 'nome' || chave === 'texto') continue;
            if (filtroPesquisa[chave]?.length) total++;
        }
        return total;
    });

    return {
        loadMagias,
        loading,
        filterMagias,
        filtrarComAtraso,
        filteredJson,
        jsonMagias,
        resetFiltro,
        normalizeString,
        filtroPesquisa,
        filtroOpcoes,
        filtrosAtivos,
    };
});
