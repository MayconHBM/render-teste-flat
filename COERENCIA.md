# Coerência — teste three.js cheio, plano hook (frames 0–299)

Verificado no código E no still local `still/f0075.jpg` (frame 75, Lua cheia),
renderizado com a versão cheia (sombras, ND/ink, DOF). Still verificado também em
`~/workspace/your_files/still-full-lua-f75.jpg`.

## 1. Soldado aponta para o cidadão, NÃO para o céu — OK, sem mudança

- Código (`web/story.js`, plano hook): herói em SOL `[-21.5, 6, 0]` com
  `L: 'point'`, civA em `[-23.2, 6, 1.1]` (à esquerda da tela, z +1.1),
  civB em `[-23.4, 6, -1.1]` (à direita).
- Código (`web/roman.js`, gesto `point`): o braço vai de `X(28)` a `X(62)`
  com y de `s[1]-0.02*HH` a `s[1]-0.1*HH`, ou seja sobe só 0.08*HH numa
  extensão de ~80 px: braço QUASE HORIZONTAL (~11 graus), não para cima.
- O lado é o esquerdo do soldado (`side=-1`), que no canvas cai para a
  esquerda da tela, mundo +z, exatamente onde está civA.
- Still frame 75: braço esquerdo do soldado estendido na horizontal,
  apontando direto para o cidadão de azul à esquerda. Não aponta para
  a Lua nem para o céu.

## 2. Lua inteira no enquadramento — CORRIGIDO

- Causa raiz: o card da Lua tem a origem (actor y) na BASE do card, e o
  disco da Lua é desenhado em canvas (300,420) de 600x1000. Com escala 2.5
  o centro do disco fica 3.26 m acima da base. Com y=11 o centro do disco
  ficava em y=14.26, ~22 graus acima do eixo da câmera (meio-fov 20 graus):
  por isso saía cortada no topo no teste flat.
- Ajuste (`web/story.js`, só na cópia deste teste): `moonActor` y 11 -> 7.2,
  `qmarkActor` y 9 -> 7.2 (o "?" que aparece depois que a Lua some usa o
  mesmo card e tinha o mesmo problema). Câmera do plano hook NÃO mexida.
- Still frame 75 (antes do ajuste): disco cortado no topo do quadro.
- Still frame 75 (depois do ajuste): Lua cheia, inteira, com crateras,
  margem limpa até o topo do quadro.

## 3. Laterais das casas — MELHORADO

- No flat as laterais ficavam pretas porque a luz do sol só batia de um
  lado. Na versão cheia o problema persistiu no primeiro still: laterais
  em cinza bem escuro, quase preto, mesmo com sombra/hemi/sol ligados
  (toon quantiza a face oposta ao sol no degrau escuro do gradiente).
- Ajuste (`web/story.js`, luz `night`): hemi 0.6 -> 0.9. Só o plano night,
  sem mexer no céu, na névoa nem no sol.
- Still frame 75 (depois): laterais leem como parede sombreada, com
  textura e janelas visíveis, não mais como vazio preto. Continuam mais
  escuras que as fachadas, o que é esperado de noite; a noite não estourou.

## Outras observações do still (não são defeito do teste)

- Nuvens redondas com borda suave: OK. Montanhas 16 lados: OK.
- Terço inferior continua sendo deck de madeira vazio (defeito conhecido
  da cena, fora do escopo deste teste).
- Tempo local do still cheio: ~20 s/quadro (1.5 CPU). Estimativa GitHub:
  ~17 min de render para 300 quadros, ~20 min de job total.
