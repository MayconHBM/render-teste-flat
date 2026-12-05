# render-teste-flat

Teste de render 3D flat no GitHub Actions (repositório público = runner grátis).

Cena: "E se a Lua sumisse amanhã?" — three.js flat Lambert, 1080x1920, 30 fps.
São só os primeiros 300 quadros (10 segundos), o plano do gancho.

## Como rodar

Actions → `render-flat-10s` → Run workflow.

O workflow instala Node + Playwright Chromium, renderiza os 300 quadros
em 2 workers em paralelo, monta o MP4 com ffmpeg e sobe o artefato
`previa-flat-10s` (MP4 + TIMING.md + logs). O `TIMING.md` traz o tempo
medido do job, só de render, e a extrapolação para 61 s e 70 s.

## O que mudou na cena (vs. flat original)

Base: `web-lambert` (mundo Lambert, que mantém o clima de noite).
Correções de borda, para não ficar feio com borda estourada e quadrada:

- `antialias: true` no renderer (antes era `false`)
- Nuvens redesenhadas: só círculos sobrepostos com halo desfocado,
  sem a elipse achatada da base que deixava a nuvem com cara de retângulo,
  e desenhadas sem a transformação de escala que cortava os círculos
  na borda do canvas em linha reta
- Montanhas: cone de 7 para 16 lados (silhueta mais redonda)

Sem voz, sem imagem generativa, sem custo.
