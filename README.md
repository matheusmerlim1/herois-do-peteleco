# Heróis do Peteleco

Jogo de celular: puxe o disco de um herói para trás, mire e solte contra os discos dos monstros.
O disco ricocheteia nas paredes, e cada golpe seguido aumenta o combo. São 15 fases em trilha
(bosque, cripta e vulcão), 8 heróis, 12 monstros (3 chefes) e 4 obstáculos. Arte, sons e regras próprios.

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

- Celular Android 8 ou mais novo: instalar `apk/herois-do-peteleco-<versão>.apk`.
- Navegador: `npm run jogar` e abrir http://localhost:8028 (módulos JS não abrem por `file://`).

## Desenvolver

- `js/dados.js`: heróis, monstros, arenas e fases. É aqui que se cria fase nova.
- `js/fisica.js`, `js/batalha.js`, `js/ia.js`: regras, sem nada de tela. `js/tela.js` e `js/arte.js` desenham.
- `npm test`: regras. `node tests/tela.mjs [pasta] [largura] [altura]`: joga no Chrome como celular e salva capturas.
- `npm run balanco`: simula partidas e mostra a taxa de vitória de cada fase. Rodar ao mudar `dados.js`.
- `bash android/gerar-apk.sh`: gera o APK (sem Gradle). Antes, subir `version` no `package.json`.
- Fontes Lilita One e Alegreya Sans, licença OFL (`fontes/LICENCAS.txt`).
