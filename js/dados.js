// Dados do jogo: heróis, inimigos, formatos de arena e fases. Sem regra nem desenho aqui.
export const LARGURA = 400, ALTURA = 620;

// vel: força do lançamento · m: massa (quanto empurra) · efeito: regra em batalha.js
export const HEROIS = {
  guerreiro: { nome: 'Bruno', classe: 'Guerreiro', hp: 95, atq: 30, m: 1.1, vel: 1, r: 30, cor: '#c8452f',
    efeito: 'forte', resumo: 'Bate muito mais forte que os outros.',
    especial: { nome: 'Golpe de Titã', resumo: 'Dobra o dano e empurra tudo pela frente.' } },
  curandeira: { nome: 'Alba', classe: 'Curandeira', hp: 75, atq: 15, m: 1, vel: 1, r: 30, cor: '#4f9d5b',
    efeito: 'cura', poder: 22, resumo: 'Ao tocar um aliado, recupera a vida dele e um pouco da dela.',
    especial: { nome: 'Chuva de Cura', resumo: 'Cura a equipe inteira ao ser lançada.' } },
  arqueira: { nome: 'Íris', classe: 'Arqueira', hp: 70, atq: 15, m: .9, vel: 1.1, r: 30, cor: '#1f8a86',
    efeito: 'flecha', poder: 12, resumo: 'Ao tocar um inimigo, atira uma flecha nele e outra no mais próximo.',
    especial: { nome: 'Saraivada', resumo: 'No primeiro toque, atira duas flechas em cada inimigo.' } },
  guardia: { nome: 'Dara', classe: 'Guardiã', hp: 135, atq: 18, m: 2, vel: .95, r: 33, cor: '#d99a1c',
    efeito: 'escudo', poder: 16, resumo: 'Pesada: empurra longe. Ao tocar um aliado, dá um escudo a ele.',
    especial: { nome: 'Muralha', resumo: 'Dá escudo dobrado à equipe inteira.' } },
  mago: { nome: 'Olavo', classe: 'Mago', hp: 65, atq: 13, m: .9, vel: 1, r: 30, cor: '#7046b8',
    efeito: 'explosao', poder: 17, raio: 92, resumo: 'O primeiro inimigo tocado explode e fere quem está em volta.',
    especial: { nome: 'Chuva de Meteoros', resumo: 'Todo inimigo tocado explode, com alcance maior.' } },
  gelida: { nome: 'Neve', classe: 'Feiticeira do gelo', hp: 72, atq: 15, m: 1, vel: 1, r: 30, cor: '#3d8fd1',
    efeito: 'gelo', resumo: 'O primeiro inimigo tocado congela e perde a próxima vez.',
    especial: { nome: 'Nevasca', resumo: 'No primeiro toque, congela todos os inimigos.' } },
  ladino: { nome: 'Sombra', classe: 'Ladino', hp: 68, atq: 24, m: .8, vel: 1.2, r: 29, cor: '#4a5568',
    efeito: 'atravessa', resumo: 'Atravessa os inimigos e fere cada um no caminho.',
    especial: { nome: 'Mil Cortes', resumo: 'Dobra o dano e atravessa sem perder velocidade.' } },
  barda: { nome: 'Lira', classe: 'Barda', hp: 74, atq: 14, m: 1, vel: 1.05, r: 30, cor: '#c74a86',
    efeito: 'furia', poder: 1.7, resumo: 'Ao tocar um aliado, o próximo ataque dele fica 70% mais forte.',
    especial: { nome: 'Hino de Guerra', resumo: 'Deixa a equipe inteira furiosa.' } },
};

export const INIMIGOS = {
  gosma: { nome: 'Gosma', hp: 34, atq: 9, m: .9, vel: .8, r: 28, resumo: 'Fraca e lenta.' },
  goblin: { nome: 'Goblin', hp: 44, atq: 13, m: 1, vel: 1, r: 28, resumo: 'Rápido e comum.' },
  orc: { nome: 'Orc', hp: 82, atq: 21, m: 1.7, vel: .9, r: 34, resumo: 'Pesado e forte.' },
  morcego: { nome: 'Morcego', hp: 38, atq: 12, m: .7, vel: 1.2, r: 26, efeito: 'atravessa', resumo: 'Atravessa seus heróis.' },
  aranha: { nome: 'Aranha', hp: 46, atq: 9, m: .9, vel: 1.05, r: 28, efeito: 'veneno', resumo: 'O toque envenena por 3 rodadas.' },
  esqueleto: { nome: 'Esqueleto', hp: 42, atq: 14, m: .9, vel: 1, r: 28, efeito: 'levanta', resumo: 'Levanta uma vez depois de cair.' },
  xama: { nome: 'Xamã', hp: 50, atq: 9, m: 1, vel: 1, r: 28, efeito: 'cura', poder: 18, resumo: 'Cura os monstros que toca.' },
  golem: { nome: 'Golem', hp: 85, atq: 20, m: 2.4, vel: .8, r: 35, armadura: .5, resumo: 'Pancada só tira metade. Flecha e explosão passam.' },
  diabrete: { nome: 'Diabrete', hp: 48, atq: 10, m: .9, vel: 1.1, r: 27, efeito: 'explosao', poder: 10, raio: 80, resumo: 'Explode ao tocar seus heróis.' },
  reigosma: { nome: 'Rei Gosma', hp: 165, atq: 20, m: 2.4, vel: .85, r: 44, chefe: true, efeito: 'divide', resumo: 'Com metade da vida, solta duas gosmas.' },
  rainha: { nome: 'Rainha da Cripta', hp: 175, atq: 20, m: 2.2, vel: 1, r: 42, chefe: true, efeito: 'reergue', resumo: 'Traz de volta monstros caídos.' },
  dragao: { nome: 'Dragão Brasa', hp: 215, atq: 19, m: 2.8, vel: 1, r: 46, chefe: true, efeito: 'explosao', poder: 8, raio: 95, resumo: 'O golpe dele incendeia tudo em volta.' },
  lobo: { nome: 'Lobo do Gelo', hp: 58, atq: 17, m: 1, vel: 1.25, r: 28, resumo: 'Muito veloz: chega longe e bate forte.' },
  boneco: { nome: 'Boneco de Neve', hp: 60, atq: 11, m: 1.3, vel: .95, r: 30, efeito: 'gelo', resumo: 'Congela o primeiro herói que toca.' },
  cavaleiro: { nome: 'Cavaleiro', hp: 78, atq: 18, m: 2, vel: .95, r: 33, armadura: .25, efeito: 'escudo', poder: 10, resumo: 'De armadura. Dá escudo aos monstros que toca.' },
  besteiro: { nome: 'Besteiro', hp: 52, atq: 11, m: .9, vel: 1.05, r: 28, efeito: 'flecha', poder: 7, resumo: 'Ao tocar um herói, atira nele e no mais próximo.' },
  yeti: { nome: 'Yeti', hp: 195, atq: 19, m: 2.8, vel: 1, r: 45, chefe: true, efeito: 'gelo', resumo: 'Cada investida congela um herói.' },
  reisombrio: { nome: 'Rei Sombrio', hp: 235, atq: 20, m: 2.8, vel: 1.1, r: 46, chefe: true, armadura: .2, efeito: 'atravessa', resumo: 'Atravessa a equipe inteira, e a armadura segura parte da pancada.' },
  caranguejo: { nome: 'Caranguejo', hp: 72, atq: 17, m: 1.7, vel: .9, r: 31, armadura: .4, resumo: 'Casca dura: pancada tira menos. Flecha e explosão passam.' },
  aguaviva: { nome: 'Água-viva', hp: 46, atq: 10, m: .8, vel: 1.1, r: 27, efeito: 'veneno', resumo: 'O toque queima por 3 rodadas.' },
  baiacu: { nome: 'Baiacu', hp: 56, atq: 12, m: 1, vel: 1.05, r: 28, efeito: 'explosao', poder: 12, raio: 85, resumo: 'Estufa e explode ao tocar seus heróis.' },
  kraken: { nome: 'Kraken', hp: 240, atq: 21, m: 3, vel: 1, r: 47, chefe: true, efeito: 'divide', filho: 'aguaviva', resumo: 'Com metade da vida, solta duas águas-vivas.' },
};

export const OBSTACULOS = {
  pilar: { nome: 'Pilar', resumo: 'Os discos quicam nele.' },
  mola: { nome: 'Mola', resumo: 'Devolve o disco com mais força.' },
  espinho: { nome: 'Espinho', resumo: 'Fere qualquer disco que encosta.' },
  barril: { nome: 'Barril', resumo: 'Explode com a batida e fere todos em volta.' },
  cristal: { nome: 'Cristal', resumo: 'Segura um disco só: quebra na primeira batida.' },
};

// Cada arena é um polígono fechado; as bordas são as paredes onde os discos quicam.
export const ARENAS = {
  patio: [40,14, 360,14, 386,40, 386,580, 360,606, 40,606, 14,580, 14,40],
  ampulheta: [30,14, 370,14, 386,30, 386,220, 325,290, 325,330, 386,400, 386,590, 370,606, 30,606, 14,590, 14,400, 75,330, 75,290, 14,220, 14,30],
  ravina: [14,14, 300,14, 300,100, 386,170, 386,606, 14,606, 14,420, 90,350, 90,250, 14,190],
  octogono: [130,14, 270,14, 386,150, 386,480, 290,606, 110,606, 14,480, 14,150],
  cruz: [100,14, 300,14, 300,110, 386,150, 386,260, 320,310, 386,380, 386,606, 14,606, 14,380, 80,310, 14,260, 14,150, 100,110],
  salao: [60,14, 340,14, 386,120, 330,220, 386,330, 386,540, 330,606, 70,606, 14,540, 14,330, 70,220, 14,120],
  recife: [14,60, 80,14, 320,14, 386,60, 386,260, 340,300, 386,340, 386,606, 14,606, 14,340, 60,300, 14,260],
  torre: [110,14, 290,14, 290,90, 386,90, 386,210, 340,210, 340,330, 386,330, 386,606, 14,606, 14,330, 60,330, 60,210, 14,210, 14,90, 110,90],
};
export const POSICOES = [[115,500], [285,500], [200,445], [200,555]];

export const REGIOES = [
  { id: 'bosque', nome: 'Bosque Manso' },
  { id: 'cripta', nome: 'Cripta Velha' },
  { id: 'vulcao', nome: 'Serra de Brasa' },
  { id: 'gelo', nome: 'Pico Gelado' },
  { id: 'castelo', nome: 'Castelo Sombrio' },
  { id: 'recife', nome: 'Recife Afundado' },
];

// ini: [tipo, x, y] · obs: [tipo, x, y, raio] · libera: herói ganho na primeira vitória
const f = (regiao, nome, arena, ini, obs = [], libera = '') => ({ regiao, nome, arena, ini, obs, libera });
// nível dos monstros: as duas primeiras fases ensinam, depois sobe um pouco a cada uma
const DIFICULDADE = i => i < 2 ? 1 : 1.2 + i * .47;
export const FASES = [
  f(0, 'Clareira das Gosmas', 'patio', [['gosma',130,190],['gosma',270,190],['gosma',200,110]], [['pilar',200,300,30]]),
  f(0, 'Toco do Goblin', 'patio', [['goblin',110,130],['gosma',200,200],['goblin',290,130]], [['pilar',200,320,34]]),
  f(0, 'Ponte Estreita', 'ampulheta', [['goblin',100,120],['goblin',300,120],['gosma',200,80],['gosma',200,210]], [['mola',55,460,20],['mola',345,460,20]], 'mago'),
  f(0, 'Toca das Aranhas', 'ravina', [['aranha',90,90],['aranha',220,80],['goblin',300,220],['gosma',170,200]], [['pilar',250,330,28],['barril',160,130,17]]),
  f(0, 'Trono de Gosma', 'octogono', [['reigosma',200,130],['gosma',90,220],['gosma',310,220]], [['mola',60,340,20],['mola',340,340,20],['pilar',200,310,24]], 'gelida'),
  f(1, 'Portão da Cripta', 'patio', [['esqueleto',110,150],['esqueleto',290,150],['morcego',200,90]], [['pilar',110,300,26],['pilar',290,300,26]]),
  f(1, 'Corredor dos Ossos', 'cruz', [['esqueleto',150,70],['esqueleto',250,70],['morcego',70,200],['morcego',330,200]], [['barril',200,180,17],['pilar',200,310,26]]),
  f(1, 'Ninho de Morcegos', 'ravina', [['morcego',80,80],['morcego',230,70],['morcego',320,210],['aranha',150,180],['morcego',240,220]], [['espinho',190,330,18]], 'ladino'),
  f(1, 'Roda do Xamã', 'octogono', [['xama',200,80],['orc',110,180],['orc',290,180]], [['mola',200,300,24],['barril',200,180,17]]),
  f(1, 'Salão da Rainha', 'ampulheta', [['rainha',200,100],['esqueleto',90,190],['esqueleto',310,190]], [['espinho',50,90,16],['espinho',350,90,16],['barril',200,230,17]], 'barda'),
  f(2, 'Trilha de Cinzas', 'patio', [['diabrete',100,120],['diabrete',300,120],['goblin',200,80],['goblin',200,190]], [['barril',120,270,17],['barril',280,270,17]]),
  f(2, 'Pedreira Viva', 'cruz', [['golem',200,80],['golem',90,200],['diabrete',310,200]], [['barril',200,190,17],['mola',55,420,20],['mola',345,420,20]]),
  f(2, 'Forja dos Orcs', 'ravina', [['orc',80,90],['orc',220,90],['xama',150,180],['diabrete',310,210]], [['espinho',240,310,18],['barril',245,190,17]]),
  f(2, 'Garganta de Fogo', 'ampulheta', [['golem',100,130],['orc',300,130],['diabrete',200,70],['xama',200,190]], [['espinho',50,440,16],['espinho',350,440,16],['mola',200,305,22]]),
  f(2, 'Ninho do Dragão', 'octogono', [['dragao',200,120],['diabrete',90,230],['diabrete',310,230]], [['barril',200,235,17],['pilar',110,360,24],['pilar',290,360,24]]),
  f(3, 'Trilha Nevada', 'patio', [['lobo',100,120],['lobo',300,120],['boneco',200,180],['morcego',200,80]], [['cristal',110,280,22],['cristal',290,280,22]]),
  f(3, 'Lago Rachado', 'salao', [['boneco',110,120],['boneco',290,120],['aranha',200,70],['lobo',200,190]], [['cristal',200,300,24],['espinho',90,345,16],['espinho',310,345,16]]),
  f(3, 'Toca dos Lobos', 'ravina', [['lobo',80,90],['lobo',220,90],['lobo',310,210],['xama',150,190]], [['cristal',240,310,22],['mola',345,400,20]]),
  f(3, 'Ponte de Gelo', 'ampulheta', [['golem',100,130],['golem',300,130],['boneco',200,70],['lobo',200,190]], [['cristal',130,310,20],['cristal',270,310,20],['barril',200,270,17]]),
  f(3, 'Covil do Yeti', 'octogono', [['yeti',200,120],['boneco',90,230],['lobo',310,230]], [['cristal',100,350,24],['cristal',300,350,24],['mola',200,310,22]]),
  f(4, 'Portão do Castelo', 'torre', [['cavaleiro',120,150],['cavaleiro',280,150],['besteiro',200,60],['besteiro',200,210]], [['pilar',125,300,22],['pilar',275,300,22]]),
  f(4, 'Pátio de Armas', 'patio', [['orc',100,130],['orc',300,130],['cavaleiro',200,180],['besteiro',200,80]], [['barril',120,270,17],['barril',280,270,17],['espinho',200,320,18]]),
  f(4, 'Torre do Feiticeiro', 'cruz', [['diabrete',145,60],['xama',255,60],['cavaleiro',200,160],['besteiro',70,200],['besteiro',330,200]], [['mola',200,290,22],['cristal',60,400,20],['cristal',340,400,20]]),
  f(4, 'Sala das Lanças', 'ravina', [['cavaleiro',80,90],['cavaleiro',220,90],['besteiro',140,185],['morcego',225,200],['diabrete',320,215]], [['espinho',135,330,17],['cristal',235,330,22],['espinho',335,330,17]]),
  f(4, 'Trono Sombrio', 'salao', [['reisombrio',200,110],['cavaleiro',120,235],['besteiro',280,235]], [['barril',200,215,17],['pilar',85,345,22],['pilar',315,345,22],['mola',200,325,20]]),
  f(5, 'Praia das Conchas', 'patio', [['caranguejo',110,130],['caranguejo',290,130],['aguaviva',200,75],['baiacu',200,200]], [['pilar',120,300,22],['pilar',280,300,22]]),
  f(5, 'Gruta da Maré', 'recife', [['aguaviva',100,120],['aguaviva',300,120],['baiacu',200,80],['caranguejo',200,205]], [['mola',335,200,20],['espinho',115,335,16],['espinho',285,335,16]]),
  f(5, 'Navio Naufragado', 'cruz', [['caranguejo',150,70],['caranguejo',250,70],['baiacu',70,200],['baiacu',330,200],['aguaviva',200,185]], [['barril',200,280,17],['cristal',120,330,20],['cristal',280,330,20]]),
  f(5, 'Recife Afiado', 'ravina', [['aguaviva',80,90],['caranguejo',220,90],['baiacu',150,190],['aguaviva',240,205],['caranguejo',320,230]], [['espinho',150,335,17],['cristal',245,320,20],['espinho',335,335,17]]),
  f(5, 'Trono do Kraken', 'recife', [['kraken',200,110],['aguaviva',90,215],['baiacu',310,215]], [['barril',200,230,17],['pilar',125,335,22],['pilar',275,335,22]]),
].map((fase, i) => ({ ...fase, nivel: DIFICULDADE(i) }));
