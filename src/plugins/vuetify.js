import '@mdi/font/css/materialdesignicons.css';
import 'vuetify/styles';
import { createVuetify } from 'vuetify';
import { VNumberInput } from 'vuetify/labs/VNumberInput';

export const CHAVE_TEMA = 'grimorio-tema';

/** O modo escuro é o padrão; só vira claro se a pessoa escolheu isso antes. */
export function temaSalvo() {
    try {
        return localStorage.getItem(CHAVE_TEMA) === 'light' ? 'light' : 'dark';
    } catch {
        return 'dark';
    }
}

/*
 * Paleta tirada das páginas do livro: papel off-white, vermelho do título
 * (#cf2a29), vermelho de rótulo (#b72a2b), marrom (#833421), cinza do
 * subtítulo (#706f6f) e dourado (#f9d97a). O vermelho do escuro é um pouco
 * mais claro para manter contraste sobre fundo escuro.
 */
const claro = {
    dark: false,
    colors: {
        background: '#F3F0EC',
        surface: '#FBF9F6',
        'surface-variant': '#EAE4DD',
        'on-surface-variant': '#4A4442',
        primary: '#B72A2B',
        'on-primary': '#FFFFFF',
        secondary: '#833421',
        'on-secondary': '#FFFFFF',
        accent: '#F9D97A',
        error: '#B3261E',
        info: '#2F6F9F',
        success: '#3F7D3A',
        warning: '#B7791F',
        tormentaText: '#B72A2B',
        'on-tormentaText': '#FFFFFF',
        subtitulo: '#706F6F',
        ouro: '#F9D97A',
    },
    variables: {
        'border-color': '#2B1D1A',
        'border-opacity': 0.16,
    },
};

const escuro = {
    dark: true,
    colors: {
        background: '#161314',
        surface: '#201C1D',
        'surface-variant': '#2C2627',
        'on-surface-variant': '#CFC6C3',
        primary: '#C8322F',
        'on-primary': '#FFFFFF',
        secondary: '#C98A6B',
        'on-secondary': '#1A1110',
        accent: '#F9D97A',
        error: '#E5655D',
        info: '#5CBBF6',
        success: '#73B56C',
        warning: '#E0A94A',
        tormentaText: '#E5504A',
        'on-tormentaText': '#FFFFFF',
        subtitulo: '#A8A19E',
        ouro: '#F9D97A',
    },
};

export default createVuetify({
    // sem `components`/`directives`: o vite-plugin-vuetify importa só o que o template usa
    components: { VNumberInput },
    defaults: {
        VTextField: { variant: 'outlined', density: 'comfortable', color: 'tormentaText' },
        VSelect: { variant: 'outlined', density: 'comfortable', color: 'tormentaText' },
        VAutocomplete: { variant: 'outlined', density: 'comfortable', color: 'tormentaText' },
        VCard: { rounded: 'lg' },
    },
    theme: {
        defaultTheme: temaSalvo(),
        themes: { light: claro, dark: escuro },
    },
});
