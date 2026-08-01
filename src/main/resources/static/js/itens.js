document.addEventListener("DOMContentLoaded", function () {

    const API_URL = "/api/itens";

    const formItem = document.getElementById("formItem");

    const campoTitulo = document.getElementById("titulo");
    const campoAutor = document.getElementById("autor");
    const campoTipo = document.getElementById("tipo");

    const campoQuantidade =
            document.getElementById("quantidade");

    const erroTitulo =
            document.getElementById("erroTitulo");

    const erroAutor =
            document.getElementById("erroAutor");

    const erroTipo =
            document.getElementById("erroTipo");

    const erroQuantidade =
            document.getElementById("erroQuantidade");

    const mensagemItem =
            document.getElementById("mensagemItem");

    const buscaItem =
            document.getElementById("buscaItem");

    const corpoTabela =
            document.getElementById("corpoTabelaItens");

    const mensagemListaVazia =
            document.getElementById("mensagemListaVazia");

    carregarItens();

    formItem.addEventListener(
            "submit",
            async function (evento) {

                evento.preventDefault();
                limparValidacoes();

                const titulo = campoTitulo.value.trim();
                const autor = campoAutor.value.trim();
                const tipo = campoTipo.value;

                const quantidadeTexto =
                        campoQuantidade.value.trim();

                let formularioValido = true;

                if (titulo === "") {
                    mostrarErro(
                            campoTitulo,
                            erroTitulo,
                            "Informe o título."
                    );

                    formularioValido = false;
                }

                if (autor === "") {
                    mostrarErro(
                            campoAutor,
                            erroAutor,
                            "Informe o autor."
                    );

                    formularioValido = false;
                }

                if (tipo === "") {
                    mostrarErro(
                            campoTipo,
                            erroTipo,
                            "Selecione o tipo."
                    );

                    formularioValido = false;
                }

                if (quantidadeTexto === "") {
                    mostrarErro(
                            campoQuantidade,
                            erroQuantidade,
                            "Informe a quantidade."
                    );

                    formularioValido = false;

                } else if (Number(quantidadeTexto) < 0) {

                    mostrarErro(
                            campoQuantidade,
                            erroQuantidade,
                            "A quantidade não pode ser negativa."
                    );

                    formularioValido = false;
                }

                if (!formularioValido) {
                    mensagemItem.textContent =
                            "Verifique os campos destacados.";

                    mensagemItem.style.color = "#c62828";
                    return;
                }

                const novoItem = {
                    titulo: titulo,
                    autor: autor,
                    tipo: tipo,
                    quantidade: Number(quantidadeTexto)
                };

                try {
                    const resposta = await fetch(API_URL, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify(novoItem)
                    });

                    if (!resposta.ok) {
                        throw new Error(
                                "Não foi possível cadastrar o item."
                        );
                    }

                    formItem.reset();

                    mensagemItem.textContent =
                            "Item cadastrado com sucesso!";

                    mensagemItem.style.color = "#2e7d32";

                    await carregarItens();

                } catch (erro) {

                    mensagemItem.textContent =
                            erro.message;

                    mensagemItem.style.color = "#c62828";
                }
            }
    );

    buscaItem.addEventListener(
            "input",
            async function () {

                await carregarItens(
                        buscaItem.value.trim()
                );
            }
    );

    corpoTabela.addEventListener(
            "click",
            async function (evento) {

                if (!evento.target.classList.contains(
                        "botao-excluir")) {

                    return;
                }

                const idItem =
                        evento.target.dataset.id;

                const confirmou = window.confirm(
                        "Deseja realmente excluir este item?"
                );

                if (!confirmou) {
                    return;
                }

                try {
                    const resposta = await fetch(
                            `${API_URL}/${idItem}`,
                            {
                                method: "DELETE"
                            }
                    );

                    if (!resposta.ok) {
                        throw new Error(
                                "Não foi possível excluir o item."
                        );
                    }

                    buscaItem.value = "";

                    await carregarItens();

                } catch (erro) {

                    mensagemItem.textContent =
                            erro.message;

                    mensagemItem.style.color = "#c62828";
                }
            }
    );

    async function carregarItens(titulo = "") {

        try {
            const parametroBusca =
                    titulo === ""
                    ? ""
                    : `?titulo=${encodeURIComponent(titulo)}`;

            const resposta = await fetch(
                    API_URL + parametroBusca
            );

            if (!resposta.ok) {
                throw new Error(
                        "Não foi possível carregar os itens."
                );
            }

            const itens = await resposta.json();

            renderizarTabela(itens);

        } catch (erro) {

            corpoTabela.innerHTML = "";

            mensagemListaVazia.style.display =
                    "block";

            mensagemListaVazia.textContent =
                    erro.message;
        }
    }

    function renderizarTabela(itens) {

        corpoTabela.innerHTML = "";

        if (itens.length === 0) {

            mensagemListaVazia.style.display =
                    "block";

            mensagemListaVazia.textContent =
                    "Nenhum item cadastrado.";

            return;
        }

        mensagemListaVazia.style.display = "none";

        itens.forEach(function (item) {

            const linha = document.createElement("tr");

            linha.innerHTML = `
                <td>${item.id}</td>
                <td>${item.titulo}</td>
                <td>${item.autor}</td>
                <td>${item.tipo}</td>
                <td>${item.quantidade}</td>
                <td>
                    <button
                        type="button"
                        class="botao-excluir"
                        data-id="${item.id}">
                        Excluir
                    </button>
                </td>
            `;

            corpoTabela.appendChild(linha);
        });
    }

    function mostrarErro(
            campo,
            localMensagem,
            mensagem) {

        campo.classList.add("campo-invalido");
        localMensagem.textContent = mensagem;
    }

    function limparValidacoes() {

        const campos = [
            campoTitulo,
            campoAutor,
            campoTipo,
            campoQuantidade
        ];

        campos.forEach(function (campo) {
            campo.classList.remove("campo-invalido");
        });

        erroTitulo.textContent = "";
        erroAutor.textContent = "";
        erroTipo.textContent = "";
        erroQuantidade.textContent = "";
        mensagemItem.textContent = "";
    }
});