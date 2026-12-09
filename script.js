const SUPABASE_URL = "https://ipvmejqkddlhoidhkixs.supabase.co";
const SUPABASE_KEY = "sb_publishable_X7Xxf5Fk70Zsz-JCtntKKg_dMJ0YaS-";

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const SENHA_ADMIN = "escola2026";

let todosObjetos = [];
let modoAdminAtivo = false;

const listaObjetos = document.getElementById("listaObjetos");
const campoBusca = document.getElementById("campoBusca");
const filtroCategoria = document.getElementById("filtroCategoria");
const mensagemGeral = document.getElementById("mensagemGeral");
const bannerAdmin = document.getElementById("bannerAdmin");
const painelSolicitacoes = document.getElementById("painelSolicitacoes");
const listaSolicitacoes = document.getElementById("listaSolicitacoes");
const contadorSolicitacoes = document.getElementById("contadorSolicitacoes");

function exibirMensagem(texto, tipo) {
  mensagemGeral.textContent = texto;
  mensagemGeral.className = `mensagem ${tipo}`;
  setTimeout(() => {
    mensagemGeral.textContent = "";
    mensagemGeral.className = "mensagem";
  }, 5000);
}

function abrirModal(id) {
  document.getElementById(id).classList.remove("hidden");
}

function fecharModal(id) {
  document.getElementById(id).classList.add("hidden");
}

document.querySelectorAll(".btn-close").forEach((btn) => {
  btn.addEventListener("click", () => fecharModal(btn.dataset.close));
});

function converterImagemParaBase64(arquivo) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = (evento) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxLargura = 600;
        const escala = img.width > maxLargura ? maxLargura / img.width : 1;
        canvas.width = img.width * escala;
        canvas.height = img.height * escala;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.7));
      };
      img.onerror = reject;
      img.src = evento.target.result;
    };
    leitor.onerror = reject;
    leitor.readAsDataURL(arquivo);
  });
}

async function carregarObjetos() {
  const { data, error } = await supabaseClient
    .from("objetos")
    .select("*")
    .order("criado_em", { ascending: false });

  if (error) {
    console.error("Erro ao buscar objetos:", error);
    listaObjetos.innerHTML = `<p class="loading-text">Erro ao conectar com o banco: ${error.message}</p>`;
    return;
  }

  todosObjetos = data || [];
  renderizarObjetos();
  if (modoAdminAtivo) {
    carregarSolicitacoes();
  }
}

async function carregarSolicitacoes() {
  const { data, error } = await supabaseClient
    .from("solicitacoes")
    .select("*")
    .order("criado_em", { ascending: false });

  if (error) {
    listaSolicitacoes.innerHTML = `<p class="loading-text">Erro ao carregar solicitações: ${error.message}</p>`;
    return;
  }

  const pedidos = data || [];
  contadorSolicitacoes.textContent = `${pedidos.length} pendente(s)`;

  if (pedidos.length === 0) {
    listaSolicitacoes.innerHTML = `<p class="loading-text">Nenhuma solicitação de retirada no momento.</p>`;
    return;
  }

  listaSolicitacoes.innerHTML = pedidos
    .map((pedido) => {
      const objetoRelacionado = todosObjetos.find((obj) => obj.id === pedido.objeto_id);
      const nomeObjeto = objetoRelacionado ? objetoRelacionado.nome : `Item #${pedido.objeto_id}`;

      return `
        <div class="solicitacao-card">
          <h4>📦 Objeto: ${nomeObjeto}</h4>
          <p><strong>Aluno(a):</strong> ${pedido.nome_solicitante}</p>
          <p><strong>Turma / Contato:</strong> ${pedido.contato}</p>
          <p class="solicitacao-justificativa">"${pedido.justificativa}"</p>
          <div class="solicitacao-actions">
            <button type="button" class="btn-success" onclick="concluirEntrega(${pedido.id}, ${pedido.objeto_id})">
              ✓ Entregue ao dono
            </button>
            <button type="button" class="btn-danger" onclick="recusarSolicitacao(${pedido.id})">
              Recusar
            </button>
          </div>
        </div>
      `;
    })
    .join("");
}

function formatarData(dataISO) {
  if (!dataISO) return "";
  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}

function renderizarObjetos() {
  const termo = campoBusca.value.toLowerCase().trim();
  const categoria = filtroCategoria.value;

  const filtrados = todosObjetos.filter((item) => {
    const bateNome =
      item.nome.toLowerCase().includes(termo) ||
      item.descricao.toLowerCase().includes(termo) ||
      item.local_encontrado.toLowerCase().includes(termo);
    const bateCategoria = categoria === "todas" || item.categoria === categoria;
    return bateNome && bateCategoria;
  });

  if (filtrados.length === 0) {
    listaObjetos.innerHTML = `<p class="loading-text">Nenhum objeto encontrado com esses filtros.</p>`;
    return;
  }

  listaObjetos.innerHTML = filtrados
    .map(
      (item) => `
      <article class="item-card">
        <div class="item-image">
          ${
            item.foto
              ? `<img src="${item.foto}" alt="${item.nome}" onerror="this.parentElement.innerHTML='📦'">`
              : "📦"
          }
        </div>
        <div class="item-body">
          <div class="item-badges">
            <span class="badge-status">Encontrado</span>
            <span class="badge-category">${item.categoria}</span>
          </div>
          <h3>${item.nome}</h3>
          <p class="item-desc">${item.descricao}</p>
          <div class="item-meta">
            <span>📍 <strong>Local:</strong> ${item.local_encontrado}</span>
            <span>📅 <strong>Data:</strong> ${formatarData(item.data_encontrado)}</span>
          </div>
          <div class="item-actions">
            <button type="button" class="btn-primary" onclick="prepararReivindicacao(${item.id}, '${item.nome.replace(/'/g, "\\'")}')">
              É meu! Solicitar
            </button>
            ${
              modoAdminAtivo
                ? `<button type="button" class="btn-danger" onclick="removerObjeto(${item.id})">Excluir</button>`
                : ""
            }
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

campoBusca.addEventListener("input", renderizarObjetos);
filtroCategoria.addEventListener("change", renderizarObjetos);

document.getElementById("btnAbrirCadastro").addEventListener("click", () => {
  document.getElementById("dataObjeto").valueAsDate = new Date();
  abrirModal("modalCadastro");
});

document.getElementById("formCadastroObjeto").addEventListener("submit", async (e) => {
  e.preventDefault();

  const inputFoto = document.getElementById("fotoObjeto");
  let fotoBase64 = null;

  if (inputFoto.files && inputFoto.files[0]) {
    try {
      fotoBase64 = await converterImagemParaBase64(inputFoto.files[0]);
    } catch (erroImg) {
      exibirMensagem("Não foi possível processar a imagem selecionada.", "erro");
      return;
    }
  }

  const novoObjeto = {
    nome: document.getElementById("nomeObjeto").value.trim(),
    categoria: document.getElementById("categoriaObjeto").value,
    local_encontrado: document.getElementById("localObjeto").value.trim(),
    data_encontrado: document.getElementById("dataObjeto").value,
    descricao: document.getElementById("descricaoObjeto").value.trim(),
    foto: fotoBase64,
  };

  const { error } = await supabaseClient.from("objetos").insert([novoObjeto]);

  if (error) {
    console.error(error);
    exibirMensagem(`Erro ao salvar: ${error.message}`, "erro");
    return;
  }

  e.target.reset();
  fecharModal("modalCadastro");
  exibirMensagem("Objeto cadastrado com sucesso!", "sucesso");
  carregarObjetos();
});

window.prepararReivindicacao = function (id, nome) {
  document.getElementById("objetoIdReivindicar").value = id;
  document.getElementById("tituloItemReivindicado").textContent = `Objeto selecionado: ${nome}`;
  abrirModal("modalReivindicar");
};

document.getElementById("formReivindicar").addEventListener("submit", async (e) => {
  e.preventDefault();

  const novaSolicitacao = {
    objeto_id: Number(document.getElementById("objetoIdReivindicar").value),
    nome_solicitante: document.getElementById("nomeSolicitante").value.trim(),
    contato: document.getElementById("contatoSolicitante").value.trim(),
    justificativa: document.getElementById("justificativaSolicitante").value.trim(),
  };

  const { error } = await supabaseClient.from("solicitacoes").insert([novaSolicitacao]);

  if (error) {
    console.error(error);
    exibirMensagem(`Erro ao enviar solicitação: ${error.message}`, "erro");
    return;
  }

  e.target.reset();
  fecharModal("modalReivindicar");
  exibirMensagem("Solicitação enviada! Procure a secretaria/coordenação para retirar.", "sucesso");
  if (modoAdminAtivo) {
    carregarSolicitacoes();
  }
});

document.getElementById("btnModoAdmin").addEventListener("click", () => {
  if (modoAdminAtivo) {
    exibirMensagem("O modo administrador já está ativo.", "sucesso");
    return;
  }
  abrirModal("modalAdmin");
});

document.getElementById("formLoginAdmin").addEventListener("submit", (e) => {
  e.preventDefault();
  const senhaDigitada = document.getElementById("senhaAdmin").value;

  if (senhaDigitada === SENHA_ADMIN) {
    modoAdminAtivo = true;
    bannerAdmin.classList.remove("hidden");
    painelSolicitacoes.classList.remove("hidden");
    e.target.reset();
    fecharModal("modalAdmin");
    renderizarObjetos();
    carregarSolicitacoes();
    exibirMensagem("Modo Administrador ativado!", "sucesso");
  } else {
    alert("Senha incorreta!");
  }
});

document.getElementById("btnSairAdmin").addEventListener("click", () => {
  modoAdminAtivo = false;
  bannerAdmin.classList.add("hidden");
  painelSolicitacoes.classList.add("hidden");
  renderizarObjetos();
});

window.concluirEntrega = async function (solicitacaoId, objetoId) {
  if (!modoAdminAtivo) return;
  if (!confirm("Confirmar que o objeto foi devolvido ao dono? Isso removerá o item da vitrine.")) return;

  await supabaseClient.from("solicitacoes").delete().eq("objeto_id", objetoId);
  const { error } = await supabaseClient.from("objetos").delete().eq("id", objetoId);

  if (error) {
    exibirMensagem(`Erro ao concluir entrega: ${error.message}`, "erro");
    return;
  }

  exibirMensagem("Devolução concluída e objeto baixado do sistema!", "sucesso");
  carregarObjetos();
};

window.recusarSolicitacao = async function (solicitacaoId) {
  if (!modoAdminAtivo) return;
  if (!confirm("Deseja recusar e apagar esta solicitação?")) return;

  const { error } = await supabaseClient.from("solicitacoes").delete().eq("id", solicitacaoId);

  if (error) {
    exibirMensagem(`Erro ao recusar solicitação: ${error.message}`, "erro");
    return;
  }

  exibirMensagem("Solicitação removida.", "sucesso");
  carregarSolicitacoes();
};

window.removerObjeto = async function (id) {
  if (!modoAdminAtivo) return;
  if (!confirm("Tem certeza que deseja excluir este item definitivamente?")) return;

  await supabaseClient.from("solicitacoes").delete().eq("objeto_id", id);
  const { error } = await supabaseClient.from("objetos").delete().eq("id", id);

  if (error) {
    console.error(error);
    exibirMensagem(`Erro ao excluir: ${error.message}`, "erro");
    return;
  }

  exibirMensagem("Objeto removido com sucesso!", "sucesso");
  carregarObjetos();
};

carregarObjetos();