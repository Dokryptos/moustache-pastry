# Moustache Pastry

Site vitrine très visuel, 100 % statique (aucun compte, aucun backend).

**Stack :** Vite · GSAP + ScrollTrigger · Lenis (scroll fluide) · Three.js (fond shader)

## Lancer en local
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # génère dist/
```

## Effets inclus
| Effet | Fichier |
|---|---|
| Loader 0→100 + révélation du titre lettre par lettre | `src/main.js` |
| Fond liquide WebGL réactif à la souris | `src/effects/heroShader.js` |
| Scroll fluide | `src/effects/smoothScroll.js` |
| Curseur custom, boutons magnétiques, cartes 3D tilt | `src/effects/pointer.js` |
| Marquee accéléré par le scroll, texte mot par mot, section horizontale épinglée, compteurs | `src/main.js` |

## Personnaliser
- Couleurs / typos / tailles : `src/styles/tokens.css`
- Contenu : `index.html`
- Maquette de référence (PDF/Figma) : `design/`

## Déploiement
Chaque push sur `main` déploie automatiquement sur GitHub Pages (`.github/workflows/deploy.yml`).
Dans le repo GitHub : Settings → Pages → Source : **GitHub Actions**.
