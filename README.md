# ENDR — Interactive Web Demo

Interactive static companion site for **[Topology Optimization via Frequency Tuning of Neural Design Representations](https://nikronic.com/assets/pdf/toftndr.pdf)** (ACM SCF '21).

- **Live URL (GitHub Pages):** `https://nikronic.com/endr/`
- **Research Codebase:** [github.com/nikronic/ndr](https://github.com/nikronic/ndr)
- **Paper PDF:** [nikronic.com/assets/pdf/toftndr.pdf](https://nikronic.com/assets/pdf/toftndr.pdf)

## Local Preview

Zero build step and zero npm dependencies required:

```bash
python3 -m http.server 8000
# Open http://localhost:8000
```

## Deploying to `https://nikronic.com/endr/`

1. Create a public GitHub repository named `endr` under your `nikronic` GitHub account (`github.com/nikronic/endr`).
2. Push this directory to `main`:
   ```bash
   git init -b main
   git add .
   git commit -m "Initial ENDR interactive web demo"
   git remote add origin git@github.com:nikronic/endr.git
   git push -u origin main
   ```
3. In **GitHub → Settings → Pages**, set **Source** to **Deploy from a branch** (`main`, `/ (root)`).
   Because `nikronic.github.io` already owns `nikronic.com`, GitHub Pages automatically serves this repo at **`https://nikronic.com/endr/`** with zero pushes to `nikronic.github.io`.

### Linking from `al-folio` (`nikronic.github.io`)

Add a project card under `_projects/endr.md` in `nikronic.github.io`:

```yaml
---
layout: page
title: Explicit Neural Design Representations (ENDR)
description: Interactive demo for frequency-tuned continuous neural topology optimization (SCF '21).
category: research
importance: 1
redirect: https://nikronic.com/endr/
---
```

## Updating with New Local or Triton HPC Runs

Run the exporter in the sibling `ndr` research repo and copy `data/v1/` here:

```bash
cd ../ndr
python3 tools/export_demo_bundle.py \
  --extra-runs-dir /path/to/new-runs \
  --meshes-3d-dir /path/to/exported-glbs \
  --output ../endr/data/v1
```

All dials, trajectory scrubbers, and the Act IV 3D viewer update automatically from `data/v1/manifest.json`.
