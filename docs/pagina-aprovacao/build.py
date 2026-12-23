#!/usr/bin/env python3
"""Monta a página única de aprovação do Promo 360.
Lê ../MELHORIAS-E-DECISOES.md (tabela de decisões) e ../paineis/fichas/NN.json;
escreve index.html e paineis.json nesta pasta. Só leitura fora dela."""
import json, re, html, pathlib, sys

AQUI = pathlib.Path(__file__).resolve().parent
RAIZ = AQUI.parent

# ---------- decisões (seção 1 do documento) ----------
txt = (RAIZ / "MELHORIAS-E-DECISOES.md").read_text(encoding="utf-8")
ini = txt.index("## 1. Decisões fechadas pelo dono")
fim = txt.index("**Pedidos diretos do dono", ini)
linhas = [l for l in txt[ini:fim].splitlines() if l.startswith("| Q")]

TEMAS = [
    ("O que é e como se usa", ["Q1", "Q2", "Q3", "Q4", "Q10", "Q11", "Q16", "Q17", "Q57"]),
    ("Os painéis", ["Q5", "Q12", "Q13", "Q18", "Q19", "Q20", "Q22", "Q32", "Q33", "Q28", "Q27", "Q36", "Q42", "Q56"]),
    ("De onde vêm os números", ["Q6", "Q51", "Q55", "Q34a", "Q35", "Q54", "Q65", "Q58", "Q46", "Q64", "Q66"]),
    ("Quem acessa e quem administra", ["Q8", "Q14", "Q52", "Q50", "Q53", "Q29"]),
    ("Avisos e alertas", ["Q9", "Q15", "Q63", "Q67", "Q62"]),
    ("Colaboradores", ["Q7", "Q37", "Q41", "Q43", "Q49", "Q59", "Q60", "Q61"]),
]
tema_de = {q: t for t, qs in TEMAS for q in qs}
ordem = {q: i for _, qs in TEMAS for i, q in enumerate(qs)}


def limpa(s):
    s = s.strip()
    s = re.sub(r"`([^`]*)`", r"\1", s)
    s = s.replace("**", "")
    return s


decisoes = {t: [] for t, _ in TEMAS}
sem_tema = []
for l in linhas:
    c = [x for x in l.strip().strip("|").split("|")]
    if len(c) < 3:
        continue
    q, assunto, dec = limpa(c[0]), limpa(c[1]), limpa("|".join(c[2:]))
    chave = q.split("/")[0].strip()
    confirmar = bool(re.search(r"Proposta do Claude|Assumido pelo Claude|sugerido pelo Claude", dec))
    item = {"q": q, "assunto": assunto, "dec": dec, "confirmar": confirmar}
    t = tema_de.get(chave)
    if t:
        decisoes[t].append((ordem[chave], item))
    else:
        sem_tema.append(q)
if sem_tema:
    sys.exit(f"decisão sem tema: {sem_tema}")
dec_json = [{"tema": t, "itens": [i for _, i in sorted(decisoes[t], key=lambda x: x[0])]} for t, _ in TEMAS]
n_dec = sum(len(d["itens"]) for d in dec_json)

# ---------- fichas dos painéis ----------
fichas = []
for n in range(1, 14):
    f = RAIZ / "paineis" / "fichas" / f"{n:02d}.json"
    if not f.exists():
        sys.exit(f"falta a ficha {f}")
    d = json.loads(f.read_text(encoding="utf-8"))
    d["n"] = n
    d.pop("divergencias", None)  # nota de trabalho; não vai para a página
    fichas.append(d)
with open(AQUI / "paineis.json", "w", encoding="utf-8") as fh:
    fh.write("[\n" + ",\n".join(json.dumps(d, ensure_ascii=False) for d in fichas) + "\n]\n")

# ---------- página ----------
modelo = (AQUI / "modelo.html").read_text(encoding="utf-8")
pagina = modelo.replace("/*__DECISOES__*/[]", json.dumps(dec_json, ensure_ascii=False).replace("</", "<\\/"))
pagina = pagina.replace("__N_DEC__", str(n_dec))
(AQUI / "index.html").write_text(pagina, encoding="utf-8")
print("ok", n_dec, "decisões;", len(fichas), "painéis;",
      sum(len(f.get("indicadores", [])) for d in fichas for f in d.get("familias", [])), "indicadores")
