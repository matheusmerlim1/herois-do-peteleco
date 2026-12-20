# Imagens dos discos

| Pasta | O que é |
|---|---|
| `herois/` e `monstros/` | **As imagens que o jogo usa.** Só o personagem, com fundo transparente. |
| `completos/` | O disco inteiro, como aparece no jogo (1024×1024). Só para ver; o jogo não lê daqui. |
| `folha.png` | Os 30 discos juntos, com os nomes. |

## Trocar um desenho

1. Salve a imagem nova por cima da antiga, com o **mesmo nome** (exemplo: `herois/guerreiro.png`).
2. Recarregue o jogo. Para atualizar `completos/` e `folha.png`: `node ferramentas/discos.js`.

Para voltar ao desenho original, apague o arquivo e rode o mesmo comando.

A imagem deve ser:
- PNG quadrado, de preferência 512×512, com **fundo transparente**;
- só o personagem, do peito para cima, de frente, sem moldura nem círculo: o aro, o fundo colorido, a vida e a sombra são do jogo;
- com o rosto no centro e folga nas bordas. Embaixo, o disco corta em curva e escurece para o número da vida; em cima, chapéus, chifres e coroas podem passar do aro.

## Texto para pedir a uma IA de imagem

Envie junto o PNG do personagem e troque o que está entre colchetes:

> Redesenhe este personagem em estilo cartoon de jogo de celular: formas simples e arredondadas, contorno escuro e grosso, cores vivas, olhos grandes e expressivos, luz vindo de cima à esquerda e sombra em dois tons. Mantenha as mesmas cores, roupa e acessórios. Personagem original: [Bruno, um guerreiro]. Busto de frente, centralizado, imagem quadrada, fundo transparente, sem moldura, sem círculo e sem texto.

Use sempre o mesmo texto em todos, para ficarem com o mesmo estilo.
