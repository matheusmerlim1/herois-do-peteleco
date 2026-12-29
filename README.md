# Heróis do Peteleco

Jogo de celular: arraste o disco de um herói na direção desejada e solte contra os discos dos monstros.
O disco ricocheteia nas paredes, e cada golpe seguido aumenta o combo. São 50 fases em trilha
(bosque, cripta, vulcão, pico gelado, castelo, recife, deserto, ilhas do trovão, pântano e minas de cristal), 8 heróis, 38 monstros (10 chefes) e 5 obstáculos.
Todo dia saem 3 desafios novos (fácil, médio e difícil), cada um com uma regra diferente, prêmio maior e nível de time recomendado. Quem abre o jogo todo dia ganha um presente que cresce até o sétimo dia seguido. Cada fase tem 3 metas (combo, rodadas, derrubar 2 numa jogada, especial, armadilha ou vida da equipe) que pagam ouro extra na primeira vez, e a quarta são as marcas douradas sorteadas no campo, que valem se forem pegas todas na mesma jogada. Monstros soltam gemas, que abrem baús (comum, médio e raro) com ouro e equipamentos: arma (+ataque) e escudo (+vida) para cada herói. Arte, sons e regras próprios.

| Herói | Efeito |
|---|---|
| Guerreiro | bate muito mais forte |
| Curandeira | ao tocar um aliado, cura o aliado e um pouco a si mesma |
| Arqueira | ao tocar um inimigo, atira uma flecha nele e outra no mais próximo |
| Guardiã | pesada; ao tocar um aliado, dá escudo |
| Mago (fase 3) | o primeiro inimigo tocado explode |
| Feiticeira do gelo (fase 5) | o primeiro inimigo tocado perde a próxima vez |
| Ladino (fase 8) | atravessa os inimigos e fere cada um |
| Barda (fase 10) | o próximo ataque do aliado tocado fica 70% mais forte |

## Rodar

- Navegador: https://matheusmerlim1.github.io/herois-do-peteleco/
- Celular Android 8 ou mais novo: [baixar o APK](https://github.com/matheusmerlim1/herois-do-peteleco/releases/latest/download/herois-do-peteleco.apk).
- No PC, para desenvolver: `npm run jogar` e abrir http://localhost:8028 (módulos JS não abrem por `file://`).

## Desenvolver

- `discos/herois` e `discos/monstros`: a imagem do personagem de cada disco (PNG com fundo transparente). Para mudar o desenho, troque o arquivo mantendo o nome; o jogo põe o aro, o fundo, a vida e a sombra. `node ferramentas/discos.js` refaz `discos/completos` e `discos/folha.png` e recria o original do que faltar. A arte cartoon atual sai de `node ferramentas/cartoon.js [tipo…]`, que grava por cima. Detalhes em `discos/LEIA-ME.md`.
- `js/dados.js`: heróis, monstros, arenas e fases. É aqui que se cria fase nova.
- `js/fisica.js`, `js/batalha.js`, `js/ia.js`: regras, sem nada de tela. `js/tela.js` e `js/arte.js` desenham.
- `npm test`: regras. `node tests/tela.mjs [pasta] [largura] [altura]`: joga no Chrome como celular e salva capturas.
- `npm run balanco` (ou `node ferramentas/balanco.js 20 31-40`, dá para medir pedaços ao mesmo tempo): simula partidas e mostra a taxa de vitória de cada fase. Rodar ao mudar `dados.js`.
- `node ferramentas/dificuldade.js`: confere tudo de uma vez (fases, metas e desafios, cerca de 10 min) e aponta ERRO quando algo sai dos limites: fase que o jogador bom vence menos de 55% (chefe 45%), meta impossível, desafio difícil demais. AVISO marca fase ou meta fácil demais. `--rapido` dá uma olhada com menos partidas.
- `js/metas.js`: metas de cada fase. Os números saem de partidas simuladas; `node ferramentas/balanco-metas.js [partidas] [fases] [semente]` mostra quantas vitórias cumprem cada meta.
- `js/tesouro.js`: gemas, baús e equipamentos (regras): três vagas por herói (arma, armadura e amuleto), peças de 3 raridades com nível 1 a 5 (peça igual sobe o nível), loja de compra e melhora com ouro; baús dão 1, 2 ou 3 peças; `js/arte-tesouro.js`: os desenhos deles em SVG.
- `js/desafios.js`: desafios do dia (sorteados pela data) e as nove regras em `REGRAS`. `node ferramentas/balanco-desafios.js [dias] [regra…]` mede a taxa de vitória de cada uma; `node tests/desafios.mjs` joga as nove no Chrome.
- `js/semana.js`: presente diário (ciclo de 7 dias).
- `npm test` também confere que nenhuma fase ou desafio tem obstáculos fechando a passagem até os monstros.
- `bash android/gerar-apk.sh`: gera o APK (sem Gradle). Antes, subir `version` no `package.json`.
- Fontes Lilita One e Alegreya Sans, licença OFL (`fontes/LICENCAS.txt`).
- Publicar versão: gerar o APK, copiar como `herois-do-peteleco.apk` (o link de baixar usa esse nome) e `gh release create vX.Y.Z herois-do-peteleco.apk`.
- O app Android consulta a última release ao abrir (`android/src/br/peteleco/Atualizador.java`), baixa `herois-do-peteleco.apk` e instala. As notas da release viram o cartão de novidades: escrever para o jogador.
