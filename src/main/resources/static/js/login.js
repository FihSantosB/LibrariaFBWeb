document.addEventListener("DOMContentLoaded", function () {

    const formLogin = document.getElementById("formLogin");

    const campoEmail = document.getElementById("email");
    const campoSenha = document.getElementById("senha");

    const erroEmail = document.getElementById("erroEmail");
    const erroSenha = document.getElementById("erroSenha");

    const mensagemLogin =
            document.getElementById("mensagemLogin");

    formLogin.addEventListener("submit", function (evento) {

        evento.preventDefault();

        limparMensagens();

        const email = campoEmail.value.trim();
        const senha = campoSenha.value.trim();

        let formularioValido = true;

        if (email === "") {
            mostrarErro(
                    campoEmail,
                    erroEmail,
                    "Informe o e-mail."
            );

            formularioValido = false;

        } else if (!emailValido(email)) {
            mostrarErro(
                    campoEmail,
                    erroEmail,
                    "Informe um e-mail válido."
            );

            formularioValido = false;
        }

        if (senha === "") {
            mostrarErro(
                    campoSenha,
                    erroSenha,
                    "Informe a senha."
            );

            formularioValido = false;

        } else if (senha.length < 6) {
            mostrarErro(
                    campoSenha,
                    erroSenha,
                    "A senha deve possuir pelo menos 6 caracteres."
            );

            formularioValido = false;
        }

        if (!formularioValido) {
            mensagemLogin.textContent =
                    "Verifique os campos destacados.";

            mensagemLogin.style.color = "#c62828";
            return;
        }

        mensagemLogin.textContent =
                "Login validado com sucesso!";

        mensagemLogin.style.color = "#2e7d32";

        setTimeout(function () {
            window.location.href = "dashboard.html";
        }, 800);
    });

    function mostrarErro(campo, localMensagem, mensagem) {
        campo.classList.add("campo-invalido");
        localMensagem.textContent = mensagem;
    }

    function limparMensagens() {
        campoEmail.classList.remove("campo-invalido");
        campoSenha.classList.remove("campo-invalido");

        erroEmail.textContent = "";
        erroSenha.textContent = "";
        mensagemLogin.textContent = "";
    }

    function emailValido(email) {
        const expressao =
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        return expressao.test(email);
    }
});