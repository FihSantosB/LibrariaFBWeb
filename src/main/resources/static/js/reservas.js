document.addEventListener("DOMContentLoaded", function () {

    const API_RESERVAS = "/api/reservas";
    const API_ITENS = "/api/itens";

    const formReserva =
            document.getElementById("formReserva");

    const campoNomeUsuario =
            document.getElementById(
                    "nomeUsuarioReserva"
            );

    const campoItem =
            document.getElementById("itemReserva");

    const erroNomeUsuario =
            document.getElementById(
                    "erroNomeUsuarioReserva"
            );

    const erroItem =
            document.getElementById(
                    "erroItemReserva"
            );

    const mensagemReserva =
            document.getElementById(
                    "mensagemReserva"
            );

    const corpoTabela =
            document.getElementById(
                    "corpoTabelaReservas"
            );

    const mensagemListaVazia =
            document.getElementById(
                    "mensagemReservasVazias"
            );

    carregarDadosIniciais();

    formReserva.addEventListener(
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
                            erroItem,
                            "Selecione um item."
                    );

                    formularioValido = false;
                }

                if (!formularioValido) {

                    mensagemReserva.textContent =
                            "Verifique os campos destacados.";

                    mensagemReserva.style.color =
                            "#c62828";

                    return;
                }

                const dados = {
                    usuario: nomeUsuario,
                    itemId: itemId
                };

                try {
                    const resposta = await fetch(
                            API_RESERVAS,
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
                                + "a reserva."
                        );
                    }

                    formReserva.reset();

                    mensagemReserva.textContent =
                            "Reserva registrada com sucesso!";

                    mensagemReserva.style.color =
                            "#2e7d32";

                    await carregarDadosIniciais();

                } catch (erro) {

                    mensagemReserva.textContent =
                            erro.message;

                    mensagemReserva.style.color =
                            "#c62828";
                }
            }
    );

    corpoTabela.addEventListener(
            "click",
            async function (evento) {

                if (!evento.target.classList.contains(
                        "botao-cancelar")) {

                    return;
                }

                const idReserva =
                        evento.target.dataset.id;

                const confirmou =
                        window.confirm(
                                "Deseja cancelar esta reserva?"
                        );

                if (!confirmou) {
                    return;
                }

                try {
                    const resposta = await fetch(
                            `${API_RESERVAS}`
                            + `/${idReserva}/cancelar`,
                            {
                                method: "PATCH"
                            }
                    );

                    const conteudo =
                            await resposta.json();

                    if (!resposta.ok) {
                        throw new Error(
                                conteudo.mensagem
                                || "Não foi possível cancelar "
                                + "a reserva."
                        );
                    }

                    mensagemReserva.textContent =
                            "Reserva cancelada com sucesso!";

                    mensagemReserva.style.color =
                            "#2e7d32";

                    await carregarReservas();

                } catch (erro) {

                    mensagemReserva.textContent =
                            erro.message;

                    mensagemReserva.style.color =
                            "#c62828";
                }
            }
    );

    async function carregarDadosIniciais() {

        await preencherListaDeItens();
        await carregarReservas();
    }

    async function preencherListaDeItens() {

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
                        + " - Quantidade: "
                        + item.quantidade;

                campoItem.appendChild(opcao);
            });

        } catch (erro) {

            mensagemReserva.textContent =
                    erro.message;

            mensagemReserva.style.color =
                    "#c62828";
        }
    }

    async function carregarReservas() {

        try {
            const resposta =
                    await fetch(API_RESERVAS);

            if (!resposta.ok) {
                throw new Error(
                        "Não foi possível carregar "
                        + "as reservas."
                );
            }

            const reservas =
                    await resposta.json();

            renderizarTabela(reservas);

        } catch (erro) {

            corpoTabela.innerHTML = "";

            mensagemListaVazia.style.display =
                    "block";

            mensagemListaVazia.textContent =
                    erro.message;
        }
    }

    function renderizarTabela(reservas) {

        corpoTabela.innerHTML = "";

        if (reservas.length === 0) {

            mensagemListaVazia.style.display =
                    "block";

            mensagemListaVazia.textContent =
                    "Nenhuma reserva registrada.";

            return;
        }

        mensagemListaVazia.style.display = "none";

        reservas.forEach(function (reserva) {

            const linha =
                    document.createElement("tr");

            let classeStatus =
                    "status-reserva-ativa";

            if (reserva.status === "CANCELADA") {

                classeStatus =
                        "status-reserva-cancelada";
            }

            if (reserva.status === "EXPIRADA") {

                classeStatus =
                        "status-reserva-expirada";
            }

            const botaoDesabilitado =
                    reserva.status !== "ATIVA"
                    ? "disabled"
                    : "";

            linha.innerHTML = `
                <td>${reserva.id}</td>
                <td>${reserva.usuario}</td>
                <td>${reserva.itemTitulo}</td>
                <td>
                    ${formatarData(
                        reserva.dataReserva
                    )}
                </td>
                <td>
                    ${formatarData(
                        reserva.dataExpiracao
                    )}
                </td>
                <td class="${classeStatus}">
                    ${reserva.status}
                </td>
                <td>
                    <button
                        type="button"
                        class="botao-cancelar"
                        data-id="${reserva.id}"
                        ${botaoDesabilitado}>
                        Cancelar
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

        return new Date(
                dataTexto
        ).toLocaleDateString("pt-BR");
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
        erroItem.textContent = "";
        mensagemReserva.textContent = "";
    }
});