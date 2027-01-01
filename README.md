# Central da Resenha 🧱⚽

Todos os jogos de futebol da turma num lugar só: um muro de várzea com um cartaz para cada jogo.

🌐 **Abrir:** https://central-da-resenha.vercel.app

## O que dá para fazer
- **Abrir qualquer jogo** pelo cartaz. A central só leva até o site do jogo, então ela abre rápido e cada jogo continua no próprio endereço.
- **Entrar com o código da sala** sem saber de qual jogo é: digite as 4 letras e a central pergunta aos servidores de todos os jogos ao mesmo tempo. Se dois jogos tiverem o mesmo código, os dois aparecem, com o nome de quem criou.
- **Dizer quantos vão jogar** e o tipo de jogo (blefe, resenha ou estratégia). Os cartazes que não servem ficam apagados.
- **Escolhe pra gente**: sorteia um dos jogos que servem para o grupo, sem repetir o último.

## Jogos
| Jogo | Pessoas |
|---|---|
| [Traíra FC](https://traira-fc.vercel.app), o antigo Jogo Comprado | 4 a 16 |
| [The Kings Game](https://thekingsgame.vercel.app) | 2 a 12 |
| [Sintonia](https://sintoniajogo.vercel.app) | 2 a 20 |
| [Guerra de Clubes](https://guerra-de-clubes.vercel.app) | 2 a 16 |
| [Jogo da Vida do Boleiro](https://jogo-da-vida-boleiro.vercel.app) | 2 a 16 |
| [Concentração](https://concentracao-jogo.vercel.app) | 2 a 16 |
| [Brasileirão Imobiliário](https://brasileirao-imobiliario.vercel.app) | 2 a 16 |
| [Prancheta FC](https://pranchetafc-jogo.vercel.app) | 1 a 20 |
| [Vestiário em Chamas](https://vestiario-em-chamas.vercel.app) | 4 a 16 |

A duração (rápida, média, longa) é uma estimativa e fica em `src/jogos.js`.

## Conta e placar da resenha
Quem entra na Central (Discord ou Google) abre os jogos já logado, e cada partida vale ponto no placar da turma: por mês ou desde o começo, geral ou de um jogo só. O login e os pontos ficam no servidor do Prancheta (veja "Contas e ranking de todos os jogos" no README dele).
- `src/placar.js` e `src/placar.css`: botão da conta, tabela, amigos e a passagem do login para os jogos.
- `conta: 1`, em `src/jogos.js`, marca os jogos que aceitam o login. Hoje são os 9.
- O Sintonia em grupo não dá ponto: aparece como recorde da turma, quando o Sintonia está escolhido no placar.
- `/?entrar=guerra.ABCD` é o endereço que os jogos usam para pedir o login e voltar para a sala.

## O que mudou nos jogos
A Central lê o `novidades.json` de cada site. Jogo atualizado há pouco ganha o selo "Atualizado" no cartaz e um aviso no topo, até a pessoa ver. A seção "O que mudou nos jogos" lista as atualizações. Não é preciso mexer na Central quando um jogo muda: basta a entrada nova em `src/novidades.json` do jogo.

## Como mexer
- `src/jogos.js`: a lista de jogos. Um jogo novo é uma linha aqui, a marca em `src/marcas/`, o ícone em `src/icones/` e o fundo do cartaz em `src/cartazes.css`.
- `src/muro.css` e `src/index.html`: o muro. `src/central.js`: filtros, sorteio e busca da sala.
- `python build.py` junta tudo em `docs/index.html`, que é o site.

## Visual 🎨
O visual de muro com cartazes fica em `src/pele.css` e `src/pele.js`, por cima do estilo de base.
