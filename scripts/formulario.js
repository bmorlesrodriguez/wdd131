const produtos = [
  {
    id: "fc-1888",
    nome: "capacitor de fluxo",
    classificacaomedia: 4.5
  },
  {
    id: "fc-2050",
    nome: "fios elétricos",
    classificacaomedia: 4.7
  },
  {
    id: "fs-1987",
    nome: "circuitos de tempo",
    classificacaomedia: 3.5
  },
  {
    id: "ac-2000",
    nome: "reator de baixa tensão",
    classificacaomedia: 3.9
  },
  {
    id: "jj-1969",
    nome: "equalizador de distorção",
    classificacaomedia: 5.0
  }
];

const nomeProduto = (id) => produtos.find((produto) => produto.id === id)?.nome ?? id;

document.addEventListener("DOMContentLoaded", () => {
  const seletorProduto = document.querySelector("#produto");

  if (seletorProduto) {
    produtos.forEach((produto) => {
      const opcao = document.createElement("option");
      opcao.value = produto.id;
      opcao.textContent = produto.nome;
      seletorProduto.append(opcao);
    });
  }

  const year = new Date().getFullYear();
  const yearElement = document.querySelector("#ano-atual") || document.querySelector("#copyright-year");
  if (yearElement) {
    yearElement.textContent = year;
  }

  const modifiedElement = document.querySelector("#ultima-modificacao") || document.querySelector("#last-modified");
  if (modifiedElement) {
    const modifiedDate = new Date(document.lastModified);
    const validDate = Number.isNaN(modifiedDate.getTime()) ? new Date() : modifiedDate;
    const isoTimestamp = validDate.toISOString();
    const pad = (value) => String(value).padStart(2, "0");
    const displayTimestamp = pad(validDate.getMonth() + 1) + "/" +
      pad(validDate.getDate()) + "/" + validDate.getFullYear() + " " +
      pad(validDate.getHours()) + ":" + pad(validDate.getMinutes()) + ":" +
      pad(validDate.getSeconds());

    if (modifiedElement instanceof HTMLTimeElement) {
      modifiedElement.dateTime = isoTimestamp;
    }
    modifiedElement.textContent = displayTimestamp;
  }

  const resumo = document.querySelector("#review-summary");
  if (!resumo) {
    return;
  }

  const parametros = new URLSearchParams(window.location.search);
  const produto = parametros.get("produto");
  const classificacao = parametros.get("classificacao");
  const instalacao = parametros.get("instalacao");
  const formularioValido = produto && classificacao && instalacao;
  const estado = document.querySelector("#confirmation-state");
  const contador = document.querySelector("#review-count");

  if (!formularioValido) {
    estado.hidden = true;
    document.querySelector("#missing-review").hidden = false;
    return;
  }

  const campos = {
    "summary-product": nomeProduto(produto),
    "summary-rating": classificacao + " " + (classificacao === "1" ? "estrela" : "estrelas"),
    "summary-date": new Date(instalacao + "T12:00:00").toLocaleDateString("pt-BR"),
    "summary-features": parametros.getAll("recursos").join(", ") || "Nenhum recurso selecionado",
    "summary-review": parametros.get("avaliacao") || "Nenhuma avaliação escrita",
    "summary-name": parametros.get("usuario") || "Não informado"
  };

  Object.entries(campos).forEach(([id, valor]) => {
    document.getElementById(id).textContent = valor;
  });

  let totalAvaliacoes = 0;
  try {
    totalAvaliacoes = Number.parseInt(localStorage.getItem("springBloomsReviewCount") ?? "0", 10);
    if (!Number.isFinite(totalAvaliacoes) || totalAvaliacoes < 0) {
      totalAvaliacoes = 0;
    }
    totalAvaliacoes += 1;
    localStorage.setItem("springBloomsReviewCount", String(totalAvaliacoes));
  } catch {
    totalAvaliacoes = null;
  }

  contador.textContent = totalAvaliacoes === null
    ? "Obrigada por compartilhar sua avaliação!"
    : "Você já concluiu " + totalAvaliacoes + " " + (totalAvaliacoes === 1 ? "avaliação" : "avaliações") + ".";
});




