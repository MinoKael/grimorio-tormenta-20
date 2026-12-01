<template>
    <v-footer class="rodape" app absolute>
        <div class="rodape__conteudo">
            <div class="d-flex align-center justify-center ga-2">
                <span>2025 —</span>
                <span class="text-button">MinoKael</span>
                <v-btn
                    density="compact"
                    variant="text"
                    icon="mdi-twitter"
                    aria-label="MinoKael no X"
                    href="https://x.com/MinoKael/"
                    target="_blank"
                    rel="noopener"
                />
            </div>
            <div class="text-caption text-center">
                Tormenta 20 é um produto de
                <a href="https://jamboeditora.com.br/" target="_blank" rel="noopener">Jambô Editora</a>
                e seus respectivos criadores, todos os direitos reservados. Este é um projeto de fã e
                não possui fins lucrativos.
            </div>
        </div>
    </v-footer>
</template>

<style scoped>
/* barra vermelha de rodapé, como a do livro */
.rodape {
    color: #fff;
    background: var(--banner-fundo) !important;
    border-top: 3px solid var(--banner-brilho);
}
.rodape__conteudo {
    width: 100%;
    display: grid;
    gap: 4px;
    padding-block: 4px;
}
.rodape a {
    color: rgb(var(--v-theme-ouro));
    font-weight: 700;
    text-decoration: none;
}
.rodape a:hover {
    text-decoration: underline;
}
</style>
