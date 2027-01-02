/* DADOS DO SITE: mude aqui preços, nomes e o número do WhatsApp. */
const WHATSAPP = "5553984586459"; // com 55 + DDD, só números

// Faixas de convidados. Cada lista "precos" abaixo segue esta mesma ordem.
const FAIXAS = [20, 30, 40, 50, 60, 70, 80, 90, 100];

// Uma escolha dentro do combo é escrita como lista: ["creps","fritas"] = crepes OU fritas.
const COMBOS = [
  { id: "c1", itens: ["cachorro", ["creps", "fritas"]], precos: [869, 979, 1067, 1133, 1199, 1254, 1320, 1397, 1474] },
  { id: "c2", itens: ["creps", "fritas"], precos: [815, 870, 925, 945, 1000, 1055, 1080, 1145, 1210] },
  { id: "c3", itens: ["hamburguer", ["creps", "fritas"]], precos: [1220, 1275, 1330, 1410, 1500, 1530, 1630, 1695, 1850] },
  { id: "c4", itens: ["creps", "fritas", "cachorro"], precos: [1210, 1365, 1475, 1585, 1695, 1805, 1915, 2015, 2135] },
  { id: "c5", itens: ["creps", "fritas", ["pizza", "pastel"]], precos: [1300, 1430, 1495, 1605, 1715, 1825, 1970, 2175, 2285] },
  { id: "c6", itens: ["creps", "cachorro", "churrosg"], precos: [1210, 1365, 1475, 1585, 1695, 1805, 1915, 2015, 2135] },
  { id: "c7", itens: ["creps", "fritas", "hamburguer"], precos: [1420, 1585, 1720, 1850, 1980, 2100, 2210, 2300, 2540] },
  { id: "c8", itens: ["hamburguer", ["creps", "fritas"], "churrosg"], precos: [1420, 1585, 1717, 1849, 1981, 2102, 2212, 2300, 2542] },
  { id: "c9", itens: ["hamburguer", "cachorro", ["fritas", "creps"]], precos: [1475, 1640, 1770, 1925, 2090, 2235, 2375, 2540, 2675] },
  { id: "c10", itens: ["hamburguer", ["pizza", "pastel"], ["fritas", "creps"]], precos: [1125, 1850, 1960, 2100, 2240, 2340, 2490, 2650, 2800] },
  { id: "c11", itens: ["frances", "fritas"], semBrinde: true, precos: [1050, 1200, 1300, 1400, 1600, 1750, 1900, 2070, 2200] },
];
// Trocar o brinde por churros tradicional (combos de 3 barraquinhas).
const TROCA_CHURROS = [88, 105, 121, 138, 154, 171, 187, 204, 220];

const BARRACAS = [
  { id: "hamburguer", cat: "lanches", nome: "Hambúrguer", precos: [826, 859, 870, 936, 991, 1046, 1090, 1178, 1310], titulo: "Vem com", lista: ["Pão com gergelim", "Bife de carne moída", "Salada (alface e tomate)", "Queijo mussarela", "Maionese caseira"] },
  { id: "cachorro", cat: "lanches", nome: "Cachorro Quente", precos: [495, 638, 693, 704, 759, 814, 847, 902, 957], titulo: "Vem com", lista: ["Pão de leite", "Salsicha Perdigão", "Molho caseiro", "Batata palha", "Milho e ervilha", "Maionese caseira"] },
  { id: "creps", cat: "lanches", nome: "Crepes", precos: [440, 440, 495, 495, 570, 570, 550, 550, 550], titulo: "Sabores doces e salgados", lista: ["Presunto e queijo", "Calabresa e queijo", "Queijo", "Queijo e goiabada", "Chocolate", "Doce de leite"] },
  { id: "frances", cat: "lanches", nome: "Crepes Francês", precos: [850, 1000, 1100, 1200, 1400, 1550, 1700, 1870, 2000], info: "Recheios salgados e doces.", sabores: {
    "Salgados": ["Presunto + queijo", "Frango + catupiry", "Calabresa + cebola + queijo", "Bacon + cheddar", "Bacon, calabresa, queijo e orégano", "Strogonoff de frango", "Pizza (presunto + queijo + tomate + orégano)", "4 queijos", "Frango + bacon + cheddar", "Carne de panela + barbecue + queijo", "Frango + requeijão + batata palha", "Carne de panela + queijo", "Carne de panela + cream cheese", "Brócolis, catupiry e queijo", "Marguerita", "Palmito e queijo", "Bacon + ovo + queijo", "Calabresa e queijo"],
    "Doces": ["Chocolate ao leite", "Chocolate branco", "Doce de leite", "Banana + canela + doce de leite", "Morango + chocolate", "Morango + leite condensado", "Coco + leite condensado", "Nutella + morango", "Nutella + banana", "Ouro Branco", "Sonho de Valsa", "Paçoca + leite condensado", "Chocolate + confete", "Chocolate branco + morango", "Doce de leite + coco"] } },
  { id: "fritas", cat: "lanches", nome: "Batata Frita", precos: [429, 484, 484, 539, 594, 649, 704, 759, 836], info: "Batatas fritas na hora, quentinhas e sequinhas." },
  { id: "gourmet", cat: "lanches", nome: "Batata Gourmet", precos: [484, 539, 539, 594, 704, 759, 759, 814, 891], titulo: "Vem com", lista: ["Batatas fritas", "Calabresa", "Bacon", "Cheddar", "Maionese"] },
  { id: "pizza", cat: "lanches", nome: "Pizza", precos: [550, 649, 704, 759, 814, 869, 924, 957, 1078], titulo: "Sabores", lista: ["Calabresa e queijo", "Queijo e presunto", "Strogonoff de frango"] },
  { id: "pastel", cat: "lanches", nome: "Pastel", precos: [550, 649, 704, 759, 814, 869, 924, 957, 1078], titulo: "Sabores", lista: ["Presunto e queijo", "Carne moída com ovo", "Frango com catupiry", "Queijo mussarela"] },
  { id: "churrosg", cat: "doces", nome: "Churros Gourmet", precos: [429, 484, 539, 594, 704, 759, 803, 858, 902], titulo: "Recheio e coberturas", lista: ["Doce de leite", "Confetis", "Gotas de chocolate", "Granulado", "Coco ralado"] },
  { id: "churros", cat: "doces", nome: "Churros Tradicional", precos: [374, 429, 484, 539, 594, 649, 704, 759, 792], info: "O clássico das festas." },
  { id: "acai", cat: "doces", nome: "Sorvete e Açaí", precos: [583, 660, 715, 770, 847, 902, 946, 1001, 1067], titulo: "Acompanhamentos", lista: ["Leite condensado", "Confetis", "Ovomaltine", "Granulado", "Gotas de chocolate", "Leite em pó"] },
  { id: "fondue", cat: "doces", nome: "Fondue de Chocolate", precos: [572, 682, 737, 792, 847, 902, 946, 1001, 1067], titulo: "Frutas", lista: ["Morango", "Abacaxi", "Kiwi", "Uva"] },
  { id: "algodao", cat: "doces", nome: "Algodão Doce", precos: [220, 220, 308, 308, 308, 308, 308, 308, 308], info: "Doce clássico que encanta todas as idades." },
  { id: "pipoca", cat: "doces", nome: "Pipoca", precos: [220, 220, 308, 308, 308, 308, 308, 308, 308], info: "Crocante e leve, ideal para animar." },
];

// Ingredientes opcionais, valor por pessoa. A chave é o id da barraquinha.
const TURBINE = {
  cachorro: [["Queijo ralado", 2], ["Ovo cozido", 1], ["Bacon", 3], ["Salsinha", 1]],
  hamburguer: [["Cheddar fatia", 2], ["Bacon", 1], ["Cebola roxa", 1], ["Cebola caramelizada", 1.5], ["Barbecue", 1.5]],
  creps: [["Frango", 3], ["Alcatra", 5], ["Bacon", 3], ["Carne de panela", 5], ["Brócolis", 1], ["Nutella", 5], ["Stikadinho", 3], ["Chocolate branco", 3], ["Paçoca", 2]],
  pizza: [["Alcatra", 5], ["Bacon", 4], ["Carne de panela", 5], ["Nutella", 5], ["Stikadinho", 4], ["Ouro Branco", 4]],
  pastel: [["Alcatra", 5], ["Bacon", 4], ["Carne de panela", 5], ["Nutella", 5], ["Stikadinho", 4], ["Ouro Branco", 4]], // iguais aos da pizza
  churrosg: [["Ouro Branco", 3], ["Sonho de Valsa", 3], ["Nutella", 5], ["Stikadinho", 3], ["Paçoca", 2], ["Chocolate branco", 2]],
  acai: [["Morango", 5], ["Banana", 2], ["Uva", 3], ["Nutella", 5]],
};

// Vendido por unidade.
const CHURRASQUINHO_MINIMO = 100;
const CHURRASQUINHO = [["Rês", 16], ["Porco", 14], ["Coração", 14], ["Frango", 12], ["Pão de alho", 7]];

// Sem preço no catálogo: vai para o WhatsApp como "sob consulta".
const JUNINO = ["Quentão", "Arroz de leite", "Milho verde", "Pipoca", "Amendoim doce", "Amendoim salgado", "Pé de moleque", "Paçoquinha", "Maçã do amor", "Canjica", "Roda de carreta", "Bolo de milho"];
