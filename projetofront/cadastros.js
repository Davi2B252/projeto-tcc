
// ==================================
// ELEMENTOS DO FORMULÁRIO
// ==================================

const formulario = document.getElementById("cadastroForm");

const nome = document.getElementById("nome");

const email = document.getElementById("email");

const senha = document.getElementById("senha");

const confirmarSenha = document.getElementById("confirmarSenha");

const mensagem = document.getElementById("mensagemCadastro");


// ==================================
// MOSTRAR E OCULTAR SENHAS
// ==================================

const botoesSenha = document.querySelectorAll(".btn-password");

botoesSenha.forEach(function (botao) {

    botao.addEventListener("click", function () {

        const campo = document.getElementById(
            botao.dataset.target
        );

        if (campo.type === "password") {

            campo.type = "text";

            botao.textContent = "Ocultar";

        } else {

            campo.type = "password";

            botao.textContent = "Mostrar";

        }

    });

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

    const formato = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return formato.test(valor);

}


// ==================================
// VALIDAR SENHA
// ==================================

function validarSenha(valor) {

    return valor.length >= 8;

}


// ==================================
// CRIAR CONTA
// ==================================

formulario.addEventListener("submit", function (event) {

    // Impede o envio do formulário nesta etapa
    event.preventDefault();

    const nomeDigitado = nome.value.trim();

    const emailDigitado = email.value.trim();

    const senhaDigitada = senha.value;

    const confirmacaoDigitada = confirmarSenha.value;


    // Verificar campos vazios
    if (
        nomeDigitado === "" ||
        emailDigitado === "" ||
        senhaDigitada === "" ||
        confirmacaoDigitada === ""
    ) {

        exibirMensagem(
            "Preencha todos os campos!",
            "erro"
        );

        return;

    }


    // Verificar nome
    if (nomeDigitado.length < 3) {

        exibirMensagem(
            "Digite seu nome completo!",
            "erro"
        );

        return;

    }


    // Verificar e-mail
    if (!validarEmail(emailDigitado)) {

        exibirMensagem(
            "Digite um e-mail válido!",
            "erro"
        );

        return;

    }


    // Verificar tamanho da senha
    if (!validarSenha(senhaDigitada)) {

        exibirMensagem(
            "A senha precisa ter pelo menos 8 caracteres!",
            "erro"
        );

        return;

    }


    // Verificar confirmação
    if (senhaDigitada !== confirmacaoDigitada) {

        exibirMensagem(
            "As senhas não coincidem!",
            "erro"
        );

        return;

    }


    // Cadastro validado
    exibirMensagem(
        "Cadastro validado com sucesso! Aguarde a integração com o banco de dados.",
        "sucesso"
    );

    console.log("Nome:", nomeDigitado);

    console.log("E-mail:", emailDigitado);

});


// ==================================
// LIMPAR MENSAGENS AO DIGITAR
// ==================================

const campos = [
    nome,
    email,
    senha,
    confirmarSenha
];

campos.forEach(function (campo) {

    campo.addEventListener("input", function () {

        mensagem.textContent = "";

        mensagem.className = "mensagem";

    });

});
