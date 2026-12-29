# Página do jogo na Google Play

Textos e respostas para o Play Console. As imagens estão nesta pasta (geradas por `node ferramentas/loja.js`).

## Detalhes do app

- **Nome do app** (até 30): Heróis do Peteleco
- **Descrição curta** (até 80): Arraste e lance discos de heróis contra monstros em 50 fases e desafios diários.
- **Descrição completa** (até 4000):

```
Monte sua equipe de heróis e derrube os monstros com um peteleco!

Em Heróis do Peteleco, cada herói é um disco. Arraste o dedo na direção do monstro e solte: o disco sai deslizando, bate, empurra e causa dano. Acerte em cheio, aproveite as tabelas nas paredes e use os obstáculos a seu favor.

★ 40 FASES EM 8 REGIÕES
Atravesse o Bosque Manso, a Cripta Velha, a Serra de Brasa, o Pico Gelado, o Castelo Sombrio, o Recife Afundado, o Deserto Dourado, as Ilhas do Trovão, o Pântano Nebuloso e as Minas de Cristal. Cada fase tem um mapa diferente, com espinhos, molas, barris que explodem e cristais que quebram. No fim de cada região, um chefe espera por você.

★ 8 HERÓIS, CADA UM COM SEU PODER
Guerreiro, curandeira, arqueira, guardiã, mago, feiticeira do gelo, ladino e barda. Encha a barra de especial e solte poderes como Chuva de Meteoros, Golpe de Titã, Nevasca e Chuva de Cura.

★ ESTRATÉGIA ANTES DA LUTA
Antes de cada fase, arrume seus heróis no campo e escolha quem vai primeiro.

★ METAS EM CADA FASE
Cada fase tem quatro metas, como fazer um combo de 5 golpes, vencer em poucas rodadas, derrubar dois monstros de uma vez ou pegar as marcas douradas numa jogada só. Cumpra e ganhe ouro extra.

★ GEMAS, BAÚS E EQUIPAMENTOS
Monstros derrubados e vitórias dão gemas. Troque por baús comuns, médios e raros: todo baú traz armas, armaduras e amuletos para os heróis, e os melhores trazem mais peças e mais raras. Peça repetida sobe de nível, e dá para comprar e melhorar peças com ouro.

★ DESAFIOS DIÁRIOS, CADA UM COM SUA REGRA
Proteja um herói, vença contra o relógio, enfrente ondas de monstros, lute num campo de barris e muito mais. São três desafios diferentes todo dia, em níveis Fácil, Médio e Difícil, com prêmio maior que o das fases. O jogo mostra o nível do seu time e o nível necessário para cada desafio.

★ PRESENTE TODO DIA
Abra o jogo e ganhe ouro, gemas e baús. Quanto mais dias seguidos, melhor o presente, até o baú raro do sétimo dia.

★ TREINE SEUS HERÓIS
Ganhe ouro, suba seus heróis até o nível 20 e libere novos membros para a equipe.

Sem cadastro, sem anúncios e sem internet: o jogo inteiro cabe no seu celular e o progresso fica salvo nele.
```

## Imagens

| Campo | Arquivo |
|---|---|
| Ícone do app (512 × 512) | `icone-512.png` |
| Recurso gráfico (1024 × 500) | `destaque-1024x500.png` |
| Capturas de tela do telefone (2 a 8) | `tela-1-trilha.png` … `tela-6-herois.png` (1080 × 1920) |

## Configurar o app

- **Categoria:** Jogo → Casual (ou Estratégia).
- **Tags:** casual, estratégia, fantasia, offline, um jogador.
- **E-mail de contato:** o seu (aparece na loja). Site: `https://matheusmerlim1.github.io/herois-do-peteleco/`
- **Política de privacidade:** `https://matheusmerlim1.github.io/herois-do-peteleco/privacidade.html`
- **Acesso ao app:** todo o app está disponível sem restrições (não tem login).
- **Anúncios:** não, o app não contém anúncios.
- **Classificação de conteúdo:** categoria Jogo. Violência: sim, violência de desenho/fantasia (discos batendo em monstros), sem sangue. Sem medo, sexo, linguagem, drogas, apostas, compras ou interação entre usuários. Resultado esperado: Livre/L (ou 10 anos pela violência fantasiosa).
- **Público-alvo:** 13 anos ou mais (marcar faixas abaixo de 13 põe o app nas regras da política Famílias).
- **App de notícias / governo / saúde / financeiro:** não.
- **Segurança dos dados:**
  - Coleta ou compartilha dados do usuário? **Não.**
  - (O progresso fica só no aparelho e a versão da loja não acessa a internet; isso não conta como coleta.)
- **Permissões:** só vibração.

## Envio

1. `bash android/gerar-aab.sh` → `apk/herois-do-peteleco-<versão>.aab`.
2. Primeira vez: aceite a **Assinatura de apps do Google Play** (o Google guarda a chave final; a sua é só de envio).
3. Conta pessoal nova: suba primeiro em **Teste fechado**, convide pelo menos 12 testadores (e-mails ou Grupo do Google) e mantenha o teste por 14 dias seguidos. Depois peça o acesso à produção.
4. Versão nova: suba `version` no package.json e gere o .aab de novo (o código de versão cresce sozinho).
