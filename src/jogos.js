/* os jogos da central. Para acrescentar um: marca em src/marcas/<k>.svg, ícone em src/icones/<k>.svg, uma linha aqui
   e o fundo do cartaz em cartazes.css (.c-<k>). srv = servidor das salas (sem srv = ainda não dá pra jogar).
   dur é uma estimativa: 1 rápida, 2 média, 3 longa. conta: 1 = o jogo aceita o login da Central e manda pontos para o placar. */
const JOGOS = [
  { k: "comprado", n: "Traíra FC", d: "Tem traíra no seu time. Descubra quem é antes do apito final.", min: 4, max: 16, clima: "blefe", dur: 2, conta: 1, url: "https://traira-fc.vercel.app", srv: "https://jogo-comprado-salas.victor-rodrigues38.workers.dev" },
  { k: "kings", n: "The Kings Game", d: "Leilão de craques da Kings League, carta secreta e pênalti do presidente.", min: 2, max: 12, clima: "estrategia", dur: 3, conta: 1, url: "https://thekingsgame.vercel.app", srv: "https://kings-game-salas.victor-rodrigues38.workers.dev" },
  { k: "sintonia", n: "Sintonia", d: "De 1 a 100, quanto vale a sua resposta? O grupo tem que adivinhar.", min: 2, max: 20, clima: "resenha", dur: 1, conta: 1, url: "https://sintoniajogo.vercel.app", srv: "https://sintonia-salas.victor-rodrigues38.workers.dev" },
  { k: "guerra", n: "Guerra de Clubes", d: "Saia da sua sede e conquiste o Brasil, estado por estado, no campo.", min: 2, max: 16, clima: "estrategia", dur: 3, conta: 1, url: "https://guerra-de-clubes.vercel.app", srv: "https://guerra-de-clubes-salas.victor-rodrigues38.workers.dev" },
  { k: "vida", n: "Jogo da Vida do Boleiro", d: "Gire a roleta e viva a carreira inteira, da peneira à aposentadoria.", min: 2, max: 16, clima: "resenha", dur: 2, conta: 1, url: "https://jogo-da-vida-boleiro.vercel.app", srv: "https://jogo-da-vida-boleiro-salas.victor-rodrigues38.workers.dev" },
  { k: "prancheta", n: "Prancheta FC", d: "Reconstrua um clube, dispute reforços e viva a temporada mês a mês.", min: 1, max: 20, clima: "estrategia", dur: 3, conta: 1, url: "https://pranchetafc-jogo.vercel.app", srv: "https://reconstroi-fc-salas.victor-rodrigues38.workers.dev" },
  { k: "bi", n: "Brasileirão Imobiliário", d: "Compre clubes, levante arenas e quebre os amigos no aluguel.", min: 2, max: 16, clima: "estrategia", dur: 3, conta: 1, url: "https://brasileirao-imobiliario.vercel.app", srv: "https://brasileirao-imobiliario-salas.victor-rodrigues38.workers.dev" },
  { k: "conc", n: "Concentração", d: "Super Trunfo, Olheiro, Espião e outros jogos rápidos de resenha.", min: 2, max: 16, clima: "resenha", dur: 1, conta: 1, url: "https://concentracao-jogo.vercel.app", srv: "https://concentracao-salas.victor-rodrigues38.workers.dev" },
  { k: "vestiario", n: "Vestiário em Chamas", d: "O intervalo acabou de começar e está tudo pegando fogo. Corre!", min: 4, max: 16, clima: "resenha", dur: 1, conta: 1, url: "https://vestiario-em-chamas.vercel.app", srv: "https://vestiario-em-chamas-salas.victor-rodrigues38.workers.dev" }
];
const CLIMA = { blefe: "Blefe", resenha: "Resenha", estrategia: "Estratégia" };
const DUR = { 1: "Partida rápida", 2: "Partida média", 3: "Partida longa" };
