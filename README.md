# STL Vision

Visualiseur de modèles 3D au format STL qui fonctionne entièrement dans le
navigateur. On dépose un fichier, on fait tourner le modèle, et l'application
estime son volume, sa surface, son poids et son coût d'impression selon le
matériau et le taux de remplissage choisis.

## Fonctionnalités

- Glisser-déposer d'un fichier STL, rendu 3D interactif (rotation, zoom, recentrage).
- Calcul du volume, de la surface et des dimensions (boîte englobante).
- Estimation du poids et du coût d'impression selon le matériau (PLA, ABS, PETG, TPU)
  et le taux de remplissage ; calculs refaits à chaque changement de paramètre.
- Thème clair / sombre mémorisé.
- Aucun envoi de fichier : tout est traité localement, sur l'ordinateur de l'utilisateur.

## Stack technique

- React 18 et Vite 6
- Three.js avec `@react-three/fiber` et `@react-three/drei`

## Installation

```bash
npm install
npm run dev      # serveur de développement
npm run build    # version de production dans dist/
```

## Structure

```
src/
├── App.jsx               # état, paramètres, panneau de statistiques
├── components/
│   ├── DropZone.jsx      # dépôt du fichier STL
│   └── Viewer.jsx        # scène Three.js
└── utils/
    └── geometry.js       # volume, surface, poids, coût, matériaux
```

## Contexte

Projet personnel réalisé en 2025-2026 dans le cadre d'un concours. Le code a été
écrit avec l'assistance d'un outil d'IA générative (Claude) ; la conception, les
choix fonctionnels, les tests et la validation des calculs sont de mon fait.

## Auteur

Théo Blaise — [portfolio.theoblaise.fr](https://portfolio.theoblaise.fr/)

Licence MIT.
