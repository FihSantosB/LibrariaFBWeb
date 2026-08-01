document.addEventListener("DOMContentLoaded", function () {

    const campoTotalItens =
            document.getElementById("totalItens");

    const campoTotalEmprestimos =
            document.getElementById("totalEmprestimos");

    const campoTotalReservas =
            document.getElementById("totalReservas");

    carregarTotais();

    async function carregarTotais() {

        try {
            const respostas = await Promise.all([
                fetch("/api/itens/total"),
                fetch("/api/emprestimos/ativos/total"),
                fetch("/api/reservas/ativas/total")
            ]);

            const algumaRespostaComErro =
                    respostas.some(function (resposta) {
                        return !resposta.ok;
                    });

            if (algumaRespostaComErro) {
                throw new Error(
                        "Não foi possível carregar os totais."
                );
            }

            const dados = await Promise.all(
                    respostas.map(function (resposta) {
                        return resposta.json();
                    })
            );

            campoTotalItens.textContent =
                    dados[0].total;

            campoTotalEmprestimos.textContent =
                    dados[1].total;

            campoTotalReservas.textContent =
                    dados[2].total;

        } catch (erro) {

            campoTotalItens.textContent = "-";
            campoTotalEmprestimos.textContent = "-";
            campoTotalReservas.textContent = "-";

            console.error(erro);
        }
    }
});