# Raccolta / Research

Ogni quaderno ha due file, uno per lingua:

```
<slug>.it.md
<slug>.en.md
```

`<slug>`: minuscole, numeri e trattini (es. `01-memoria-e-cache`). Il corpo si scrive in italiano in `.it.md`; la versione `.en.md` è la traduzione inglese. Se manca `.en.md`, il sito mostra la versione italiana con un avviso.

## Frontmatter

```yaml
---
title: "Memoria grezza e cache locality"
description: "Cosa stavo testando e perché."
order: 1
status: in-progress        # planned | in-progress | completed
result: "1.8 -> 14.2 GFLOPS"
date: "2026-11-30"
tags: [C#, .NET, performance]
repo: "https://github.com/Matteo019/..."
commit: "https://github.com/Matteo019/.../commit/..."
code: "https://github.com/Matteo019/.../blob/main/..."
---
```

Solo `title` è obbligatorio. `repo`, `commit` e `code` sono opzionali e diventano pulsanti nella pagina del capitolo.

## Immagini

Mettere le immagini in `frontend/public/images/raccolta/<slug>/` e referenziarle nel Markdown:

```md
![Profilatore](/images/raccolta/01-memoria-e-cache/profiler.png)
```

## Indice e URL

- `/raccolta` → indice Research
- `/raccolta/post` → tab Post
- `/raccolta/<slug>` → capitolo

L'indice si genera al build: non serve modificare componenti o pagine. Gli URL dei capitoli validi vengono generati anche per nginx, così `/raccolta/<slug-inesistente>` resta un vero 404.
