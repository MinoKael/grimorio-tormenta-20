<script setup>
defineProps({
    titulo: { type: String, required: true },
    subtitulo: { type: String, default: '' },
});
</script>

<template>
    <header class="banner">
        <h1 class="banner__titulo">{{ titulo }}</h1>
        <p v-if="subtitulo" class="banner__subtitulo">{{ subtitulo }}</p>
    </header>
</template>

<style scoped>
/* Continuação do cabeçalho: mesmo vermelho, largura total, sem emenda. */
.banner {
    padding: 4px 16px 20px;
    text-align: center;
    color: #fff;
    background: var(--banner-fundo);
    border-bottom: 3px solid var(--banner-brilho);
}

.banner__titulo {
    margin: 0;
    font-family: 'Tormenta20', var(--fonte-ui);
    font-weight: 400;
    font-size: clamp(1.9rem, 6vw, 3rem);
    line-height: 1.05;
    word-spacing: -0.4ch;
    letter-spacing: 0.02em;
    text-shadow: 0 2px 0 rgba(0, 0, 0, 0.5), 0 0 16px rgba(0, 0, 0, 0.35);
}

.banner__subtitulo {
    margin: 6px 0 0;
    font-family: var(--fonte-livro);
    font-size: 0.95rem;
    font-style: italic;
    color: rgba(255, 255, 255, 0.88);
    text-wrap: balance;
}
</style>
