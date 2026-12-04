
// ==================================
// ELEMENTOS DO HTML
// ==================================

const formulario = document.getElementById("loginForm");

const email = document.getElementById("email");

const senha = document.getElementById("senha");

const botaoEntrar = document.querySelector(".btn-login");

const botaoSenha = document.getElementById("toggleSenha");

const mensagem = document.getElementById("mensagem");


// ==================================
// MOSTRAR E OCULTAR SENHA
// ==================================

botaoSenha.addEventListener("click", function () {

    if (senha.type === "password") {

        senha.type = "text";

        botaoSenha.textContent = "Ocultar";

    } else {

        senha.type = "password";

        botaoSenha.textContent = "Mostrar";

    }

});


// ==================================
// EXIBIR MENSAGENS
// ==================================

function exibirMensagem(texto, tipo) {

    mensagem.textContent = texto;

    mensagem.className = "mensagem " + tipo;

}


// ==================================
// VALIDAR E-MAIL
// ==================================

function validarEmail(valor) {

    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return formatoEmail.test(valor);

}


// ==================================
// BOTÃO ENTRAR
// ==================================

formulario.addEventListener("submit", function (event) {

    // Impede o envio enquanto não existe autenticação PHP
    event.preventDefault();

    const emailDigitado = email.value.trim();

    const senhaDigitada = senha.value;

    // Verificar campos vazios
    if (emailDigitado === "" || senhaDigitada === "") {

        exibirMensagem(
            "Preencha todos os campos!",
            "erro"
        );

        return;

    }

    // Verificar formato do e-mail
    if (!validarEmail(emailDigitado)) {

        exibirMensagem(
            "Digite um e-mail válido!",
            "erro"
        );

        return;

    }

    // Simulação de envio
    exibirMensagem(
        "Dados validados! A autenticação será implementada com PHP.",
        "sucesso"
    );

});


// ==================================
// LIMPAR MENSAGEM AO DIGITAR
// ==================================

email.addEventListener("input", function () {

    mensagem.textContent = "";

});

senha.addEventListener("input", function () {

    mensagem.textContent = "";

});
