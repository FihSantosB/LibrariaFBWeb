document.addEventListener("DOMContentLoaded", function () {

    const API_EMPRESTIMOS = "/api/emprestimos";
    const API_ITENS = "/api/itens";

    const formEmprestimo =
            document.getElementById("formEmprestimo");

    const campoNomeUsuario =
            document.getElementById("nomeUsuario");

    const campoItem =
            document.getElementById("itemEmprestimo");

    const erroNomeUsuario =
            document.getElementById("erroNomeUsuario");

    const erroItemEmprestimo =
            document.getElementById("erroItemEmprestimo");

    const mensagemEmprestimo =
            document.getElementById("mensagemEmprestimo");

    const corpoTabela =
            document.getElementById(
                    "corpoTabelaEmprestimos"
            );

    const mensagemListaVazia =
            document.getElementById(
                    "mensagemEmprestimosVazios"
            );

    carregarDadosIniciais();

    formEmprestimo.addEventListener(
            "submit",
            async function (evento) {

                evento.preventDefault();
                limparValidacoes();

                const nomeUsuario =
                        campoNomeUsuario.value.trim();

                const itemId =
                        Number(campoItem.value);

                let formularioValido = true;

                if (nomeUsuario === "") {
                    mostrarErro(
                            campoNomeUsuario,
                            erroNomeUsuario,
                            "Informe o nome do usuário."
                    );

                    formularioValido = false;
                }

                if (campoItem.value === "") {
                    mostrarErro(
                            campoItem,
                            erroItemEmprestimo,
                            "Selecione um item."
                    );

                    formularioValido = false;
                }

                if (!formularioValido) {
                    mensagemEmprestimo.textContent =
                            "Verifique os campos destacados.";

                    mensagemEmprestimo.style.color =
                            "#c62828";

                    return;
                }

                const dados = {
                    usuario: nomeUsuario,
                    itemId: itemId
                };

                try {
                    const resposta = await fetch(
                            API_EMPRESTIMOS,
                            {
                                method: "POST",
                                headers: {
                                    "Content-Type":
                                            "application/json"
                                },
                                body: JSON.stringify(dados)
                            }
                    );

                    const conteudo =
                            await resposta.json();

                    if (!resposta.ok) {
                        throw new Error(
                                conteudo.mensagem
                                || "Não foi possível registrar "
                                + "o empréstimo."
                        );
                    }

                    formEmprestimo.reset();

                    mensagemEmprestimo.textContent =
                            "Empréstimo registrado com sucesso!";

                    mensagemEmprestimo.style.color =
                            "#2e7d32";

                    await carregarDadosIniciais();

                } catch (erro) {

                    mensagemEmprestimo.textContent =
                            erro.message;

                    mensagemEmprestimo.style.color =
                            "#c62828";
                }
            }
    );

    corpoTabela.addEventListener(
            "click",
            async function (evento) {

                if (!evento.target.classList.contains(
                        "botao-devolver")) {

                    return;
                }

                const idEmprestimo =
                        evento.target.dataset.id;

                const confirmou =
                        window.confirm(
                                "Confirmar a devolução do item?"
                        );

                if (!confirmou) {
                    return;
                }

                try {
                    const resposta = await fetch(
                            `${API_EMPRESTIMOS}`
                            + `/${idEmprestimo}/devolver`,
                            {
                                method: "PATCH"
                            }
                    );

                    const conteudo =
                            await resposta.json();

                    if (!resposta.ok) {
                        throw new Error(
                                conteudo.mensagem
                                || "Não foi possível registrar "
                                + "a devolução."
                        );
                    }

                    mensagemEmprestimo.textContent =
                            "Devolução registrada com sucesso!";

                    mensagemEmprestimo.style.color =
                            "#2e7d32";

                    await carregarDadosIniciais();

                } catch (erro) {

                    mensagemEmprestimo.textContent =
                            erro.message;

                    mensagemEmprestimo.style.color =
                            "#c62828";
                }
            }
    );

    async function carregarDadosIniciais() {

        await preencherItensDisponiveis();
        await carregarEmprestimos();
    }

    async function preencherItensDisponiveis() {

        campoItem.innerHTML = `
            <option value="">
                Selecione um item
            </option>
        `;

        try {
            const resposta = await fetch(API_ITENS);

            if (!resposta.ok) {
                throw new Error(
                        "Não foi possível carregar os itens."
                );
            }

            const itens = await resposta.json();

            itens.forEach(function (item) {

                const opcao =
                        document.createElement("option");

                opcao.value = item.id;

                opcao.textContent =
                        item.titulo
                        + " - Disponíveis: "
                        + item.quantidade;

                if (item.quantidade <= 0) {
                    opcao.disabled = true;
                }

                campoItem.appendChild(opcao);
            });

        } catch (erro) {

            mensagemEmprestimo.textContent =
                    erro.message;

            mensagemEmprestimo.style.color =
                    "#c62828";
        }
    }

    async function carregarEmprestimos() {

        try {
            const resposta =
                    await fetch(API_EMPRESTIMOS);

            if (!resposta.ok) {
                throw new Error(
                        "Não foi possível carregar "
                        + "os empréstimos."
                );
            }

            const emprestimos =
                    await resposta.json();

            renderizarTabela(emprestimos);

        } catch (erro) {

            corpoTabela.innerHTML = "";

            mensagemListaVazia.style.display =
                    "block";

            mensagemListaVazia.textContent =
                    erro.message;
        }
    }

    function renderizarTabela(emprestimos) {

        corpoTabela.innerHTML = "";

        if (emprestimos.length === 0) {

            mensagemListaVazia.style.display =
                    "block";

            mensagemListaVazia.textContent =
                    "Nenhum empréstimo registrado.";

            return;
        }

        mensagemListaVazia.style.display = "none";

        emprestimos.forEach(function (emprestimo) {

            const linha =
                    document.createElement("tr");

            const classeStatus =
                    emprestimo.status === "ATIVO"
                    ? "status-ativo"
                    : "status-devolvido";

            const botaoDesabilitado =
                    emprestimo.status !== "ATIVO"
                    ? "disabled"
                    : "";

            linha.innerHTML = `
                <td>${emprestimo.id}</td>
                <td>${emprestimo.usuario}</td>
                <td>${emprestimo.itemTitulo}</td>
                <td>
                    ${formatarData(
                        emprestimo.dataEmprestimo
                    )}
                </td>
                <td>
                    ${formatarData(
                        emprestimo.dataPrevista
                    )}
                </td>
                <td class="${classeStatus}">
                    ${emprestimo.status}
                </td>
                <td>
                    <button
                        type="button"
                        class="botao-devolver"
                        data-id="${emprestimo.id}"
                        ${botaoDesabilitado}>
                        Devolver
                    </button>
                </td>
            `;

            corpoTabela.appendChild(linha);
        });
    }

    function formatarData(dataTexto) {

        if (!dataTexto) {
            return "-";
        }

        const data = new Date(dataTexto);

        return data.toLocaleDateString("pt-BR");
    }

    function mostrarErro(
            campo,
            localMensagem,
            mensagem) {

        campo.classList.add("campo-invalido");
        localMensagem.textContent = mensagem;
    }

    function limparValidacoes() {

        campoNomeUsuario.classList.remove(
                "campo-invalido"
        );

        campoItem.classList.remove(
                "campo-invalido"
        );

        erroNomeUsuario.textContent = "";
        erroItemEmprestimo.textContent = "";
        mensagemEmprestimo.textContent = "";
    }
});