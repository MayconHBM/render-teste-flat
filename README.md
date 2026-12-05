# render-teste-full (branch teste-full-10s)

Teste de render 3D CHEIO (three.js: sombras, ND/ink, DOF) no GitHub Actions
(repositorio publico = runner gratis). Branch de teste, a main segue com o flat.

Cena: "E se a Lua sumisse amanha?" — three.js cheio, 1080x1920, 30 fps.
Sao so os primeiros 300 quadros (10 segundos), o plano do gancho.

## Como rodar

Actions -> `render-full-10s` -> Run workflow.

O workflow instala Node + Playwright Chromium, renderiza os 300 quadros
em 2 workers em paralelo, monta o MP4 com ffmpeg e sobe o artefato
`previa-full-10s` (MP4 + TIMING.md + logs). O `TIMING.md` traz o tempo
medido do job, so de render, e a extrapolacao para 61 s e 70 s.

## O que mudou na cena (vs. flat)

- Versao cheia do main.js: sombras ligadas, passes ND/ink/DOF, sem flattenScene
- Nuvens redondas com borda suave (drawCloud) e montanhas com 16 lados (do flat)
- Lua: actor y 11 -> 7.2 (o card tem a origem na base; o disco fica 3.26 m
  acima da base com escala 2.5, e com y=11 o disco saia cortado no topo)
- "?" depois que a Lua some: mesmo ajuste, y 9 -> 7.2
- Luz night: hemi 0.6 -> 0.9 (laterais das casas nao ficarem pretas)
- Soldado: sem mudanca, o gesto 'point' ja aponta para o cidadao ao lado,
  braco horizontal, nao para o ceu (ver COERENCIA.md)

Sem voz, sem imagem generativa, sem custo.
