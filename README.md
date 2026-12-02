# Moustache Pastry — catalogue professionnel

Site vitrine 100 % statique (aucun compte, aucun backend), basé sur la DA « Moustache Pastry — DA B2B.pdf ».

**Stack :** Vite · Three.js (gâteaux 3D) · GSAP (transitions)

## Lancer en local
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # génère dist/
```

## Structure
- **Accueil** : choix entre les 3 pôles (Classique / Premium / Biscuiterie)
- **Page pôle** (`#/premium`, `#/classique/opera`…) : chaque gâteau en 3D
  - survol → le gâteau se découpe en parts
  - clic / tap sur une part (ou touches **1-9**) → la part sort et montre sa coupe, couches étiquetées
  - survol d'une couche dans « Composition » → la couche est isolée dans la 3D
  - **← →** : produit précédent / suivant · **Échap** : replacer la part · glisser : tourner

## Modifier le catalogue
Tout est dans [`src/data/products.js`](src/data/products.js) : nom, format, nombre de parts,
forme (`round` / `bar`) et couches (couleur, épaisseur, finition brillante).
Les gâteaux 3D sont générés automatiquement à partir de ces données.

## Charte
Couleurs et typos : [`src/styles/tokens.css`](src/styles/tokens.css) · Référence : dossier `design/`.

## Déploiement
Chaque push sur `main` déploie sur GitHub Pages (`.github/workflows/deploy.yml`).
