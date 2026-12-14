# Heróis do Peteleco

Jogo de celular: arraste o disco de um herói na direção desejada e solte contra os discos dos monstros.
O disco ricocheteia nas paredes, e cada golpe seguido aumenta o combo. São 25 fases em trilha
(bosque, cripta, vulcão, pico gelado e castelo), 8 heróis, 18 monstros (5 chefes) e 5 obstáculos. Arte, sons e regras próprios.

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

- `js/dados.js`: heróis, monstros, arenas e fases. É aqui que se cria fase nova.
- `js/fisica.js`, `js/batalha.js`, `js/ia.js`: regras, sem nada de tela. `js/tela.js` e `js/arte.js` desenham.
- `npm test`: regras. `node tests/tela.mjs [pasta] [largura] [altura]`: joga no Chrome como celular e salva capturas.
- `npm run balanco`: simula partidas e mostra a taxa de vitória de cada fase. Rodar ao mudar `dados.js`.
- `bash android/gerar-apk.sh`: gera o APK (sem Gradle). Antes, subir `version` no `package.json`.
- Fontes Lilita One e Alegreya Sans, licença OFL (`fontes/LICENCAS.txt`).
- Publicar versão: gerar o APK, copiar como `herois-do-peteleco.apk` (o link de baixar usa esse nome) e `gh release create vX.Y.Z herois-do-peteleco.apk`.
- O app Android consulta a última release ao abrir (`android/src/br/peteleco/Atualizador.java`), baixa `herois-do-peteleco.apk` e instala. As notas da release viram o cartão de novidades: escrever para o jogador.
