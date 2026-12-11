import { defineStore } from 'pinia';
import { computed, reactive, ref, shallowRef } from 'vue';
import { getData } from '../plugins/global';
import { debounce, limparHtml, normalizeString } from '../utils/texto';

const base = {
    nome: '',
    texto: '',
    tags: [],
    referencia: [],
};

const PREDEFINED_TAGS = [
    { name: "Poder Geral", value: "poder_geral" },
    { name: "Poder de Classe", value: "poder_classe" },
    { name: "Poder de Combate", value: "poder_combate" },
    { name: "Poder de Destino", value: "poder_destino" },
    { name: "Poder de Magia", value: "poder_magia" },
    { name: "Poder Concedido", value: "poder_concedido" },
    { name: "Poder de Aprimoramento", value: "poder_aprimoramento" },
    { name: "Poder da Tormenta", value: "poder_tormenta" },
    { name: "Poder de Origem", value: "poder_origem" },
    { name: "Marca da Distinção", value: "marca_distincao" },
    { name: "Poder de Distinção", value: "poder_distincao" },
    { name: "Poder de Raça", value: "poder_raca" },
    { name: "Poder de Grupo", value: "poder_grupo" },
    { name: "Habilidade de Raça", value: "habilidade_raca" },
    { name: "Habilidade de Classe", value: "habilidade_classe" },
    { name: "Efeito Mágico", value: "efeito_magico" },
    { name: "Efeito de Medo", value: "efeito_medo" },
    { name: "Efeito Mental", value: "efeito_mental" },
    { name: "Efeito de Veneno", value: "efeito_veneno" },
    { name: "Efeito de Metabolismo", value: "efeito_metabolismo" },
    { name: "Aharadak", value: "aharadak" },
    { name: "Allihanna", value: "allihanna" },
    { name: "Arsenal", value: "arsenal" },
    { name: "Azgher", value: "azgher" },
    { name: "Hyninn", value: "hyninn" },
    { name: "Kallyadranoch", value: "kallyadranoch" },
    { name: "Khalmyr", value: "khalmyr" },
    { name: "Lena", value: "lena" },
    { name: "Lin-Wu", value: "lin_wu" },
    { name: "Marah", value: "marah" },
    { name: "Megalokk", value: "megalokk" },
    { name: "Nimb", value: "nimb" },
    { name: "Oceano", value: "oceano" },
    { name: "Sszzaas", value: "sszzaas" },
    { name: "Tanna-Toh", value: "tanna_toh" },
    { name: "Tenebra", value: "tenebra" },
    { name: "Thwor", value: "thwor" },
    { name: "Thyatis", value: "thyatis" },
    { name: "Valkaria", value: "valkaria" },
    { name: "Wynna", value: "wynna" },
    { name: "Humano", value: "humano" },
    { name: "Anão", value: "anao" },
    { name: "Dahllan", value: "dahllan" },
    { name: "Elfo", value: "elfo" },
    { name: "Goblin", value: "goblin" },
    { name: "Lefou", value: "lefou" },
    { name: "Minotauro", value: "minotauro" },
    { name: "Qareen", value: "qareen" },
    { name: "Golem", value: "golem" },
    { name: "Hynne", value: "hynne" },
    { name: "Kliren", value: "kliren" },
    { name: "Medusa", value: "medusa" },
    { name: "Osteon", value: "osteon" },
    { name: "Sereia/Tritão", value: "sereia_tritao" },
    { name: "Sílfide", value: "silfide" },
    { name: "Suraggel", value: "suraggel" },
    { name: "Aggelus", value: "aggelus" },
    { name: "Sulfure", value: "sulfure" },
    { name: "Trog", value: "trog" },
    { name: "Arcanista", value: "arcanista" }, 
    { name: "Bárbaro", value: "barbaro" }, 
    { name: "Bardo", value: "bardo" }, 
    { name: "Bucaneiro", value: "bucaneiro" }, 
    { name: "Caçador", value: "cacador" }, 
    { name: "Cavaleiro", value: "cavaleiro" }, 
    { name: "Clérigo", value: "clerigo" },
    { name: "Druida", value: "druida" }, 
    { name: "Guerreiro", value: "guerreiro" }, 
    { name: "Inventor", value: "inventor" }, 
    { name: "Ladino", value: "ladino" }, 
    { name: "Lutador", value: "lutador" }, 
    { name: "Nobre", value: "nobre" }, 
    { name: "Paladino", value: "paladino" },
    { name: "Bugbear", value: "bugbear" },
    { name: "Centauro", value: "centauro" },
    { name: "Ceratops", value: "ceratops" },
    { name: "Elfo-do-mar", value: "elfo_mar" },
    { name: "Finntroll", value: "finntroll" },
    { name: "Gnoll", value: "gnoll" },
    { name: "Golem", value: "golem" },
    { name: "Harpia", value: "harpia" },
    { name: "Hobgoblin", value: "hobgoblin" },
    { name: "Kallyanach", value: "kallyanach" },
    { name: "Kaijin", value: "kaijin" },
    { name: "Kappa", value: "kappa" },
    { name: "Kobolds", value: "kobolds" },
    { name: "Mashin", value: "mashin" },
    { name: "Meio-orc", value: "meio_orc" },
    { name: "Minauro", value: "minauro" },
    { name: "Moreau", value: "moreau" },
    { name: "Nagah", value: "nagah" },
    { name: "Nezumi", value: "nezumi" },
    { name: "Ogro", value: "ogro" },
    { name: "Orc", value: "orc" },
    { name: "Pteros", value: "pteros" },
    { name: "Soterrado", value: "soterrado" },
    { name: "Tabrachi", value: "tabrachi" },
    { name: "Tengu", value: "tengu" },
    { name: "Trog Anão", value: "trog_anao" },
    { name: "Velocis", value: "velocis" },
    { name: "Voracis", value: "voracis" },
    { name: "Yidishan", value: "yidishan" },
    { name: "Herança Coruja", value: "heranca_coruja" },
    { name: "Herança Hiena", value: "heranca_hiena" },
    { name: "Herança Raposa", value: "heranca_raposa" },
    { name: "Herança Serpente", value: "heranca_serpente" },
    { name: "Herança Búfalo", value: "heranca_bufalo" },
    { name: "Herança Coelho", value: "heranca_coelho" },
    { name: "Herança Crocodilo", value: "heranca_crocodilo" },
    { name: "Herança Gato", value: "heranca_gato" },
    { name: "Herança Leão", value: "heranca_leao" },
    { name: "Herança Lobo", value: "heranca_lobo" },
    { name: "Herança Morcego", value: "heranca_morcego" },
    { name: "Herança Urso", value: "heranca_urso" },
    { name: "Frade", value: "frade" },
    { name: "Duende", value: "duende" },
    { name: "Eiradaan", value: "eiradaan" },
    { name: "Galokk", value: "galokk" },
    { name: "Meio-Elfo", value: "meio_elfo" },
    { name: "Sátiro", value: "satiro" },
    { name: "Treinador", value: "treinador" },
    { name: "Alquimista", value: "alquimista"  },
    { name: "Atleta", value: "atleta" },
    { name: "Burguês", value: "burgues" },
    { name: "Duelista", value: "duelista" },
    { name: "Ermitão", value: "ermitao" },
    { name: "Inovador", value: "inovador" },
    { name: "Machado de Pedra", value: "machado_pedra" },
    { name: "Magimarcialista", value: "magimarcialista" },
    { name: "Necromante", value: "necromante" },
    { name: "Santo", value: "santo" },
    { name: "Seteiro", value: "seteiro" },
    { name: "Usurpador", value: "usurpador" },
    { name: "Vassalo", value: "vassalo" },
    { name: "Ventanista", value: "ventanista" },
    { name: "Bufão de Hyninn", value: "bufao_hyninn" },
    { name: "Cavaleiro da Luz", value: "cavaleiro_luz" },
    { name: "Cavaleiro de Khalmyr", value: "cavaleiro_khalmyr" },
    { name: "Colecionador Monstruoso", value: "colecionador_monstruoso" },
    { name: "Dançarina de Marah", value: "dancarina_marah" },
    { name: "Detetive de Tanna-Toh", value: "detetive_tanna_toh" },
    { name: "Exegeta do Akzath", value: "exegeta_akzath" },
    { name: "Forjador Litúrgico", value: "forjador_liturgico" },
    { name: "Guardião da Realidade", value: "guardiao_realidade" },
    { name: "Herói Henshin", value: "heroi_henshin" },
    { name: "Improvisador de Lena", value: "improvisador_lena" },
    { name: "Inquisidor de Wynna", value: "inquisidor_wynna" },
    { name: "Mestre de Armearia", value: "mestre_armearia" },
    { name: "Numeromante", value: "numeromante" },
    { name: "Pacificador", value: "pacificador" },
    { name: "Pregador", value: "pregador" },
    { name: "Sombra de Tenebra", value: "sombra_tenebra" },
    { name: "Sortudo de Nimb", value: "sortudo_nimb" },
    { name: "Sumo-Sacerdote", value: "sumo_sacerdote" },
    { name: "Taumaturgista", value: "taumaturgista" },
    { name: "Teurgista Hermético", value: "teurgista_hermetico" },
    { name: "Tibarita", value: "tibarita" },
    { name: "Tirano do Terceiro", value: "tirano_terceiro" },
    { name: "Mauziell, A Deusa das Avós", value: "mauziell" },
    { name: "Tibar, O Deus do Comércio", value: "tibar" },
    { name: "Gwendolynn, A Deusa da Liberdade", value: "gwendolynn" },
    { name: "Hippion, O Deus Menor dos Cavalos", value: "hippion" },
    { name: "Inghlblhpholstgt, O Grande Deus Sapo", value: "deus_sapo" },
    { name: "A Espada Deus", value: "espada_deus" },
    { name: "Akok, O Deus dos Lobos", value: "akok" },
    { name: "Altair, O Deus das Montanhas", value: "altair" },
    { name: "Anilatir, A Deusa da Inspiração", value: "anilatir" },
    { name: "Apis, A Deusa das Abelas", value: "apis" },
    { name: "Artaphan, O Deus da Amizade", value: "artaphan" },
    { name: "Ayllana, A Deusa das Sereias", value: "ayllana" },
    { name: "Beluhga, A Dragoa-Rainha do Gelo", value: "beluhga" },
    { name: "Benthos, O Dragão-Rei dos Mares", value: "benthos" },
    { name: "Betsumial, O Deus dos Vigias", value: "betsumial" },
    { name: "Blinar, O Deus das Máscaras", value: "blinar" },
    { name: "Caerdellach, O Deus dos Unicórnios", value: "caerdellach" },
    { name: "Canastra, O Deus das Armadilhas", value: "canastra" },
    { name: "Canora, A Deusa da Canção", value: "canora" },
    { name: "Cette, O Deus dos Arqueiros", value: "cette" },
    { name: "Champarr, O Deus dos Jogos", value: "champarr" },
    { name: "Dahriol, O Deus dos Selos", value: "dahriol" },
    { name: "Drumak, O Deus do Duelo", value: "drumak" },
    { name: "Dunsark, O Deus dos Mercenários", value: "dunsark" },
    { name: "Elrophin, O Deus da Vaidade", value: "elrophin" },
    { name: "Escamandra, A Deusa da Permanência", value: "escamandra" },
    { name: "Esmeralda, A Deusa das Joias", value: "esmeralda" },
    { name: "Garanaam, O Deus das Charadas", value: "garanaam" },
    { name: "Garth, O Deus da Pólvora", value: "garth" },
    { name: "Goharom, O Deus dos Machados", value: "goharom" },
    { name: "Granto, O Deus dos Escultores", value: "granto" },
    { name: "Gratissa, A Deusa da Hospitalidade", value: "gratissa" },
    { name: "Hurlaagh, O Deus dos Hobgoblins", value: "hurlaagh" },
    { name: "Hydora, O Dragão-Rei das Nuvens", value: "hydora" },
    { name: "Irione, O Deus da Sedução", value: "irione" },
    { name: "Jandra, A Deusa das Boas Maneiras", value: "jandra" },
    { name: "Klangor, O Deus das Armaduras", value: "klangor" },
    { name: "Kurur Lianth, O Deus Vulcão de Khubar", value: "kurur_lianth" },
    { name: "Laan, O Deus das Viagens", value: "laan" },
    { name: "Lamashtu, A Deusa da Matança", value: "lamashtu" },
    { name: "Lupan, O Deus dos Caçadores", value: "lupan" },
    { name: "Luvithy, A Deusa da Peste", value: "luvithy" },
    { name: "Marina, A Deusa dos Marinheiros", value: "marina" },
    { name: "Mzzileyn, O Dragão-Rei das Trevas", value: "mzzileyn" },
    { name: "Nerelim, A Deusa da Água Doce", value: "nerelim" },
    { name: "Neruíte, A Deusa do Sono", value: "neruite" },
    { name: "O Deus Cristal de Urielka", value: "deus_cristal" },
    { name: "O Deus das Cidades", value: "deus_cidades" },
    { name: "O Deus do Medo", value: "deus_medo" },
    { name: "Piscigeros, O Deus dos Homens-Peixes", value: "piscigeros" },
    { name: "Rhond, O Deus das Armas", value: "rhond" },
    { name: "Sartan, O Deus da Desolação", value: "sartan" },
    { name: "Sckhar, O Dragão-Rei do Fogo", value: "sckhar" },
    { name: "Sunnary, A Deusa da Culinária", value: "sunnary" },
    { name: "Tamagrah, O Deus da Ilha Viva", value: "tamagrah" },
    { name: "Teldiskan, O Gigante Máximo", value: "teldiskan" },
    { name: "Tessalus, O Deus dos Elfos-do-Mar", value: "tessalus" },
    { name: "Toris, A Deusa de Jalar", value: "toris" },
    { name: "Tukala, A Deusa dos Texugos Alados", value: "tukala" },
    { name: "Ur, O Deus dos Carvalhos", value: "ur" },
    { name: "Yasshara, A Deusa da Opressão", value: "yasshara" },
    { name: "Zadbblein, A Dragoa-Rainha das Florestas", value: "zadbblein" },
    { name: "Zakharov, O Deus da Bravura", value: "zakharov" },
    { name: "Aeronauta Goblin", value: "aeronauta_goblin" },
    { name: "Algoz da Tormenta", value: "algoz_tormenta" },
    { name: "Amazona", value: "amazona" },
    { name: "Armadilheiro Mestre", value: "armadilheiro_mestre" },
    { name: "Arqueiro de Lenórienn", value: "arqueiro_lenorienn" },
    { name: "Bruxo da Tormenta", value: "bruxo_tormenta" },
    { name: "Caçador de Cabeças", value: "caçador_cabecas" },
    { name: "Caçador de Dragões", value: "caçador_dragoes" },
    { name: "Campeão de Dojo", value: "campeao_dojo" },
    { name: "Capitão do Conclave Pirata", value: "capitão_pirata" },
    { name: "Carteador", value: "carteador" },
    { name: "Cavaleiro do Corvo", value: "cavaleiro_corvo" },
    { name: "Cavaleiro Feerico", value: "cavaleiro_feerico" },
    { name: "Chapéu-Preto", value: "chapeu_preto" },
    { name: "Cobaia dos Medicos Monstros", value: "cobaia_medicos_monstros" },
    { name: "Dracomante Real", value: "dracomante_real" },
    { name: "Drogadora", value: "drogadora" },
    { name: "Engenhoqueiro Goblin", value: "engenhoqueiro_goblin" },
    { name: "Escapista Magnífico", value: "escapista_magnifico" },
    { name: "Gigante Furioso", value: "gigante_furioso" },
    { name: "Ginete de Namalkah", value: "ginete_namalkah" },
    { name: "Guerreiro Mágico", value: "guerreiro_magico" },
    { name: "Infiltrador de Wynlla", value: "infiltrador_wynlla" },
    { name: "Mago da Ordem do Vazio", value: "mago_ordem_vazio" },
    { name: "Mago de Batalha de Wynlla", value: "mago_batalha_wynlla" },
    { name: "Médico de Salistick", value: "medico_salistick" },
    { name: "Mestre Bêbado", value: "mestre_bebado" },
    { name: "Mestre Cozinheiro", value: "mestre_cozinheiro" },
    { name: "Mestre dos Desejos", value: "mestre_desejos" },
    { name: "Mestre Mahou-Jutsu", value: "mestre_mahou_jutsu" },
    { name: "Mosqueteiro de Rishantor", value: "mosqueteiro_rishantor" },
    { name: "Mutagenista", value: "mutagenista" },
    { name: "Pistoleiro de Smokestone", value: "pistoleiro_smokestone" },
    { name: "Professor de Magia", value: "professor_magia" },
    { name: "Senador", value: "senador" },
    { name: "Vigarista", value: "vigarista" }
];

export const useFiltroPoderesStore = defineStore('filtroPoderes', () => {
    const filtroPesquisa = reactive({ ...base });
    const jsonPoderes = shallowRef([]);
    const filteredJson = shallowRef([]);
    const loading = ref(true);

    // textos já normalizados, na ordem de jsonPoderes (feito uma vez, no load)
    let indice = [];

    async function loadPoderes() {
        loading.value = true;
        const bruto = (await getData(import.meta.env.VITE_PODERES_API_URL)) || [];
        indice = bruto.map((poder) => ({
            nome: normalizeString(poder.nome),
            texto: normalizeString(limparHtml(poder.texto)),
            referencia: normalizeString(poder.referencia),
        }));
        jsonPoderes.value = bruto;
        filteredJson.value = bruto;
        loading.value = false;
    }

    function resetFiltro() {
        Object.keys(base).forEach((chave) => {
            filtroPesquisa[chave] = Array.isArray(base[chave]) ? [] : base[chave];
        });
        filterPoderes();
    }

    const filtroOpcoes = reactive({
        Tags: PREDEFINED_TAGS,
        Referência: ['Tormenta 20', 'Dragão Brasil', 'Guia de NPCs','Atlas de Arton', 'Ameaças de Arton', 'Deuses de Arton', 'Heróis de Arton', 'Guia de Deuses Menores']
    });

    function filterPoderes() {
        const termoNome = normalizeString(filtroPesquisa.nome);
        const termoTexto = normalizeString(filtroPesquisa.texto);
        const tags = filtroPesquisa.tags;
        const referencias = filtroPesquisa.referencia.map(normalizeString);

        const origem = jsonPoderes.value;
        const resultado = [];
        for (let i = 0; i < origem.length; i++) {
            const linha = indice[i];
            if (termoNome && !linha.nome.includes(termoNome)) continue;
            if (termoTexto && !linha.texto.includes(termoTexto)) continue;
            if (tags.length) {
                const doPoder = origem[i].tags;
                if (!Array.isArray(doPoder) || !tags.some((t) => doPoder.includes(t))) continue;
            }
            if (referencias.length && !referencias.some((r) => linha.referencia.includes(r))) continue;
            resultado.push(origem[i]);
        }
        filteredJson.value = resultado;
    }

    /** Para campos de texto: espera a pessoa parar de digitar. */
    const filtrarComAtraso = debounce(filterPoderes, 180);

    const filtrosAtivos = computed(
        () => (filtroPesquisa.tags.length ? 1 : 0) + (filtroPesquisa.referencia.length ? 1 : 0)
    );

    const nomesDasTags = new Map(PREDEFINED_TAGS.map((t) => [t.value, t.name]));
    function convertTag(tag) {
        return nomesDasTags.get(tag) ?? tag;
    }

    return {
        loadPoderes,
        loading,
        filterPoderes,
        filtrarComAtraso,
        filteredJson,
        jsonPoderes,
        resetFiltro,
        normalizeString,
        filtroPesquisa,
        filtroOpcoes,
        filtrosAtivos,
        convertTag
    };
})
