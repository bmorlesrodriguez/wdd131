"use strict";

const templos = [
  {
    nomeDoTemplo: "Aba Nigeria",
    localizacao: "Aba, Nigéria",
    consagracao: "2005, 7 de agosto",
    area: 11500,
    urlDaImagem:
      "https://content.churchofjesuschrist.org/templesldsorg/bc/Temples/photo-galleries/aba-nigeria/400x250/aba-nigeria-temple-lds-273999-wallpaper.jpg"
  },
  {
    nomeDoTemplo: "Manti Utah",
    localizacao: "Manti, Utah, Estados Unidos",
    consagracao: "1888, 21 de maio",
    area: 74792,
    urlDaImagem:
      "https://content.churchofjesuschrist.org/templesldsorg/bc/Temples/photo-galleries/manti-utah/400x250/manti-temple-768192-wallpaper.jpg"
  },
  {
    nomeDoTemplo: "Payson Utah",
    localizacao: "Payson, Utah, Estados Unidos",
    consagracao: "2015, 7 de junho",
    area: 96630,
    urlDaImagem:
      "https://content.churchofjesuschrist.org/templesldsorg/bc/Temples/photo-galleries/payson-utah/400x225/payson-utah-temple-exterior-1416671-wallpaper.jpg"
  },
  {
    nomeDoTemplo: "Yigo Guam",
    localizacao: "Yigo, Guam",
    consagracao: "2020, 2 de maio",
    area: 6861,
    urlDaImagem:
      "https://content.churchofjesuschrist.org/templesldsorg/bc/Temples/photo-galleries/yigo-guam/400x250/yigo_guam_temple_2.jpg"
  },
  {
    nomeDoTemplo: "Washington D.C.",
    localizacao: "Kensington, Maryland, Estados Unidos",
    consagracao: "1974, 19 de novembro",
    area: 156558,
    urlDaImagem:
      "https://content.churchofjesuschrist.org/templesldsorg/bc/Temples/photo-galleries/washington-dc/400x250/washington_dc_temple-exterior-2.jpeg"
  },
  {
    nomeDoTemplo: "Lima Peru",
    localizacao: "Lima, Peru",
    consagracao: "1986, 10 de janeiro",
    area: 9600,
    urlDaImagem:
      "https://content.churchofjesuschrist.org/templesldsorg/bc/Temples/photo-galleries/lima-peru/400x250/lima-peru-temple-evening-1075606-wallpaper.jpg"
  },
  {
    nomeDoTemplo: "Cidade do México, México",
    localizacao: "Cidade do México, México",
    consagracao: "1983, 2 de dezembro",
    area: 116642,
    urlDaImagem:
      "https://content.churchofjesuschrist.org/templesldsorg/bc/Temples/photo-galleries/mexico-city-mexico/400x250/mexico-city-temple-exterior-1518361-wallpaper.jpg"
  },
  {
    nomeDoTemplo: "Salt Lake Utah",
    localizacao: "Salt Lake City, Utah, Estados Unidos",
    consagracao: "1893, 6 de abril",
    area: 382207,
    urlDaImagem:
      "https://www.churchofjesuschrist.org/imgs/bb20ac26429ab0478980168fbcac032c25dfb3d9/full/1200%2C/0/default"
  },
  {
    nomeDoTemplo: "Provo City Center",
    localizacao: "Provo, Utah, Estados Unidos",
    consagracao: "2016, 20 de março",
    area: 85084,
    urlDaImagem:
      "https://www.churchofjesuschrist.org/imgs/ac0830150e1847c82dcb5fc0c01ecbf94d29af5f/full/1200%2C/0/default"
  },
  {
    nomeDoTemplo: "Roma, Itália",
    localizacao: "Roma, Itália",
    consagracao: "2019, 10 de março",
    area: 41010,
    urlDaImagem:
      "https://www.churchofjesuschrist.org/imgs/bf73f132564c2d84658d4cd8d4a3c9fab184dd22/full/1200%2C/0/default"
  }
,
  {
    nomeDoTemplo: "São Paulo, Brazil",
    localizacao: "São Paulo, Brasil",
    consagracao: "1978, 30 de outubro",
    area: 59246,
    urlDaImagem:
      "https://assets.churchofjesuschrist.org/9e/49/9e49d0f341d5afcd33165fb4bcd2c13158dd23b7/sao_paulo_brazil_temple_lds.jpeg"
  },
  {
    nomeDoTemplo: "Tokyo, Japan",
    localizacao: "Tokyo, Japão",
    consagracao: "1980, 27 de outubro",
    area: 53997,
    urlDaImagem:
      "https://www.churchofjesuschrist.org/imgs/4f1313d912b16ff535921025812d2332ca0f8e99/full/1200%2C/0/default"
  },
  {
    nomeDoTemplo: "Madrid, Spain",
    localizacao: "Madrid, Espanha",
    consagracao: "1999, 19 de março",
    area: 45800,
    urlDaImagem:
      "https://www.churchofjesuschrist.org/imgs/8214b00f30ee068b60608c931cabfe2c716573fb/full/1200%2C/0/default"
  },
  {
    nomeDoTemplo: "Montreal, Quebec",
    localizacao: "Longueuil, Quebec, Canadá",
    consagracao: "2000, 4 de junho",
    area: 11550,
    urlDaImagem:
      "https://www.churchofjesuschrist.org/imgs/a37af6daf1c38fc27bc77f904a46a60adbdfe67b/full/1200%2C/0/default"
  },
  {
    nomeDoTemplo: "Seoul, Korea",
    localizacao: "Seoul, Coreia do Sul",
    consagracao: "1985, 14 de dezembro",
    area: 28057,
    urlDaImagem:
      "https://www.churchofjesuschrist.org/imgs/3fecf4a56f00806d3ec61c770e157f27156065b0/full/1200%2C/0/default"
  },
  {
    nomeDoTemplo: "Indianapolis, Indiana",
    localizacao: "Carmel, Indiana, Estados Unidos",
    consagracao: "2015, 23 de agosto",
    area: 34000,
    urlDaImagem:
      "https://www.churchofjesuschrist.org/imgs/d263e088c07f2ace211618e088e63b1388da90a1/full/1200%2C/0/default"
  }
];