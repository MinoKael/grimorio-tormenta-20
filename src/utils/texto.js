/**
 * Normaliza para comparação: sem acentos, sem espaços, minúsculo.
 * Única implementação usada por stores e páginas.
 */
export function normalizeString(valor) {
    if (valor == null) return '';
    if (typeof valor !== 'string') return String(valor);
    return valor
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/\s/g, '')
        .toLowerCase();
}

/** Chave de ordenação alfabética que ignora acentos e caixa. */
export function chaveOrdem(valor) {
    return (valor ?? '')
        .toString()
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toUpperCase();
}

/** Atraso para campos de texto: evita refiltrar a lista a cada tecla. */
export function debounce(fn, ms = 180) {
    let id = 0;
    const atrasada = (...args) => {
        clearTimeout(id);
        id = setTimeout(() => fn(...args), ms);
    };
    atrasada.cancel = () => clearTimeout(id);
    return atrasada;
}

/** Separa "+1 PM: texto" em rótulo e corpo, sem quebrar quando não há ":". */
export function separarRotulo(linha) {
    const texto = String(linha ?? '');
    const i = texto.indexOf(':');
    if (i < 0) return { rotulo: '', corpo: texto };
    return { rotulo: texto.slice(0, i + 1), corpo: texto.slice(i + 1) };
}

/**
 * Envolve em <mark> as ocorrências de `busca` em `original`, ignorando
 * acentos e espaços (mesma regra do filtro).
 */
export function destacar(original, busca) {
    if (!original || !busca) return original;
    const alvo = normalizeString(busca);
    if (!alvo) return original;

    const caracteres = [];
    const posicoes = [];
    for (let i = 0; i < original.length; i++) {
        const norm = normalizeString(original[i]);
        for (let j = 0; j < norm.length; j++) {
            caracteres.push(norm[j]);
            posicoes.push(i);
        }
    }

    const texto = caracteres.join('');
    let resultado = '';
    let ultimo = 0;
    let indice = texto.indexOf(alvo);
    if (indice < 0) return original;

    while (indice >= 0) {
        const inicio = posicoes[indice];
        const fim = posicoes[indice + alvo.length - 1] + 1;
        if (inicio >= ultimo) {
            resultado += original.slice(ultimo, inicio);
            resultado += `<mark>${original.slice(inicio, fim)}</mark>`;
            ultimo = fim;
        }
        indice = texto.indexOf(alvo, indice + alvo.length);
    }
    return resultado + original.slice(ultimo);
}
