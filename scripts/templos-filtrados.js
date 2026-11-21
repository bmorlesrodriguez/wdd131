"use strict";

const menu = document.querySelector("#menu-principal");
const menuToggle = document.querySelector(".menu-toggle");
const filterButtons = document.querySelectorAll(".filter-button");
const gallery = document.querySelector("#temple-gallery");
const emptyMessage = document.querySelector("#empty-message");
const status = document.querySelector("#filter-status");

const filtros = {
  todos: () => true,
  antigo: (templo) => Number.parseInt(templo.consagracao, 10) < 1900,
  novo: (templo) => Number.parseInt(templo.consagracao, 10) > 2000,
  grande: (templo) => templo.area > 90000,
  pequeno: (templo) => templo.area < 10000
};

function criarDetalhe(rotulo, valor) {
  const linha = document.createElement("div");
  linha.className = "temple-detail-row";

  const termo = document.createElement("dt");
  termo.textContent = rotulo;

  const descricao = document.createElement("dd");
  descricao.textContent = valor;

  linha.append(termo, descricao);
  return linha;
}

function criarCartao(templo) {
  const cartao = document.createElement("article");
  cartao.className = "temple-card";

  const nome = document.createElement("h2");
  nome.textContent = templo.nomeDoTemplo;

  const detalhes = document.createElement("dl");
  detalhes.className = "temple-details";
  detalhes.append(
    criarDetalhe("Localização:", templo.localizacao),
    criarDetalhe("Dedicado:", templo.consagracao),
    criarDetalhe("Tamanho:", templo.area + " sq ft")
  );

  const figura = document.createElement("figure");
  figura.className = "temple-photo";

  const imagem = document.createElement("img");
  imagem.src = templo.urlDaImagem;
  imagem.alt = templo.nomeDoTemplo;
  imagem.width = 400;
  imagem.height = 250;
  imagem.loading = "lazy";
  imagem.decoding = "async";
  figura.append(imagem);

  cartao.append(nome, detalhes, figura);
  return cartao;
}

function setMenu(open) {
  menu.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
}

function renderizarTemplos(filtro) {
  const selecionar = filtros[filtro] || filtros.todos;
  const templosVisiveis = templos.filter(selecionar);
  const cartoes = templosVisiveis.map(criarCartao);

  gallery.replaceChildren(...cartoes);
  emptyMessage.hidden = templosVisiveis.length > 0;

  const quantidade = templosVisiveis.length;
  status.textContent =
    "Mostrando " + quantidade + (quantidade === 1 ? " templo." : " templos.");
}

function aplicarFiltro(botao, event) {
  event.preventDefault();

  filterButtons.forEach((item) => {
    const selecionado = item === botao;
    item.classList.toggle("is-active", selecionado);
    if (selecionado) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });

  renderizarTemplos(botao.dataset.filter);
  setMenu(false);
}

filterButtons.forEach((botao) => {
  botao.addEventListener("click", (event) => aplicarFiltro(botao, event));
});

menuToggle.addEventListener("click", () => {
  setMenu(!menu.classList.contains("is-open"));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.classList.contains("is-open")) {
    setMenu(false);
    menuToggle.focus();
  }
});

renderizarTemplos("todos");

document.querySelector("#current-year").textContent = new Date().getFullYear();

const modifiedTime = document.querySelector("#last-modified");
const modified = new Date(document.lastModified);
if (!Number.isNaN(modified.getTime())) {
  const modifiedISO = modified.toISOString();
  modifiedTime.dateTime = modifiedISO;
  modifiedTime.textContent = modifiedISO;
}