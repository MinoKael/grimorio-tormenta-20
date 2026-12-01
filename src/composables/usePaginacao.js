import { computed, ref, watch } from 'vue';

export const OPCOES_POR_PAGINA = [30, 50, 'Tudo'];

/**
 * Paginação de uma lista reativa. Volta para a página 1 quando a lista muda
 * (nova busca/filtro) ou quando o tamanho da página muda.
 */
export function usePaginacao(lista, padrao = 30) {
    const porPagina = ref(padrao);
    const pagina = ref(1);

    const mostrandoTudo = computed(() => porPagina.value === 'Tudo');
    const totalPaginas = computed(() =>
        mostrandoTudo.value ? 1 : Math.max(1, Math.ceil(lista.value.length / porPagina.value))
    );
    /** Posição do primeiro item da página dentro da lista inteira. */
    const deslocamento = computed(() =>
        mostrandoTudo.value ? 0 : (Math.min(pagina.value, totalPaginas.value) - 1) * porPagina.value
    );
    const visiveis = computed(() =>
        mostrandoTudo.value
            ? lista.value
            : lista.value.slice(deslocamento.value, deslocamento.value + porPagina.value)
    );

    watch([lista, porPagina], () => {
        pagina.value = 1;
    });

    return { porPagina, pagina, mostrandoTudo, totalPaginas, deslocamento, visiveis };
}
