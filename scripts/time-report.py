#!/usr/bin/env python3
"""Relatório de tempo do teste de render cheio no GitHub Actions.

Lê os marcadores de tempo gravados pelo workflow e os logs dos workers,
e escreve TIMING.md com o tempo total do job, o tempo só de render e a
extrapolação para vídeos de 61 s e 70 s no mesmo ritmo.
"""
import re
from datetime import datetime, timezone


def read_ts(path):
    with open(path) as f:
        return int(f.read().strip())


def fmt(seconds):
    seconds = int(round(seconds))
    m, s = divmod(seconds, 60)
    h, m = divmod(m, 60)
    if h:
        return f"{h}h{m:02d}min"
    return f"{m}min{s:02d}s"


def main():
    job_start = read_ts("/tmp/job-start.txt")
    render_start = read_ts("/tmp/render-start.txt")
    render_end = read_ts("/tmp/render-end.txt")
    job_end = int(datetime.now(timezone.utc).timestamp())

    setup = render_start - job_start
    render = render_end - render_start
    total = job_end - job_start

    # s/quadro combinado (2 workers) a partir dos logs
    per_frame = []
    for log in ("render-a.log", "render-b.log"):
        with open(log) as f:
            txt = f.read()
        m = re.search(r"done (\d+) frames, ([\d.]+) s/frame", txt)
        if m:
            per_frame.append((int(m.group(1)), float(m.group(2))))

    frames = sum(n for n, _ in per_frame)
    # tempo combinado por quadro = render / frames totais
    combined = render / frames if frames else 0

    lines = [
        "# Tempo medido — render cheio 10s no GitHub Actions",
        "",
        f"- Job total (checkout + setup + render + encode): **{fmt(total)}** ({total}s)",
        f"- Setup (checkout, Node, npm, Chromium): **{fmt(setup)}** ({setup}s)",
        f"- Só render (300 quadros, 2 workers): **{fmt(render)}** ({render}s)",
        f"- Quadros renderizados: **{frames}**",
    ]
    for log, (n, s) in zip(("worker A (0-149)", "worker B (150-299)"), per_frame):
        lines.append(f"- {log}: {n} quadros a {s} s/quadro")
    lines.append(f"- Ritmo combinado: **{combined:.2f} s/quadro**")
    lines.append("")
    lines.append("## Extrapolação no mesmo ritmo (só render, sem setup)")
    for label, n in (("61 s", 1830), ("70 s", 2100), ("90 s", 2700), ("120 s", 3600)):
        lines.append(f"- {label} ({n} quadros): ~**{fmt(combined * n)}**")
    lines.append("")
    lines.append("## Setup")
    lines.append("- Runner: ubuntu-latest (GitHub-hosted, repositório público = grátis)")
    lines.append("- Cena: web/ (three.js cheio (sombras, ND/ink, DOF), nuvens redondas com borda suave, montanhas 16 lados)")
    lines.append("- Sem voz, sem imagem generativa, sem custo.")
    open("TIMING.md", "w").write("\n".join(lines) + "\n")


if __name__ == "__main__":
    main()
