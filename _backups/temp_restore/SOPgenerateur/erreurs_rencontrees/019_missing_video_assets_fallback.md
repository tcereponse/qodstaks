# Erreur Rencontrée : Échec de lecture vidéo (Assets locaux manquants)

## ❌ Problème
Les vidéos critiques (`hero.mp4`, etc.) référencées dans le code ne sont pas présentes dans le dossier `assets/videos` au moment du déploiement, provoquant des erreurs `NotSupportedError: Failed to load because no supported source was found` ou des écrans noirs.

## 🔍 Cause Racine
Lors d'une génération rapide ou d'un build automatisé, les assets lourds (vidéos/images haute résolution) peuvent être omis ou nécessiter une étape de téléchargement séparée qui n'a pas été exécutée.

## ✅ Résolution (Atomic Fix)
Implémentation d'une stratégie de **Fallback Graduel** dans les composants médias :
1. **Poster Image** : Ajouter un attribut `poster` (URL CDN) à la balise `<video>` pour afficher un visuel immédiat.
2. **CDN Fallback** : Utiliser des URLs de démonstration haute qualité via CDN (ex: Mixkit, Pexels) si les fichiers locaux ne sont pas détectés.
3. **Graceful Loading** : Envelopper la lecture vidéo dans un `try-catch` ou utiliser l'événement `error` pour basculer sur une image statique.

```javascript
video.src = localPath || cdnFallbackPath;
video.play().catch(() => showStaticImage());
```

## 🛡️ Prévention
Vérifier l'existence des fichiers dans le build via un script de validation post-génération ou forcer l'utilisation de placeholders descriptifs.

[ID: ERR_019_MISSING_VIDEO_ASSETS_FALLBACK]
