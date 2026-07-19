# QODSTACK × SOPgenerateur — Workflow Opérationnel (Senior Engineering)

Ce document fixe le processus standard pour câbler durablement `Forge`, `ÉTAT SYSTÈME — Post-Forge Autonomy`, `Retrofit`, et l'archivage SOP.

## 1) Forge → Build (démarrage standard)

Objectif: obtenir un projet exécutable minimal dans `staks-build`.

Checklist:
- Générer le projet via Forge.
- **Optionnel : Injecter un ADN source (Cross-Pollination)**
  - Sélectionner un projet de référence.
  - Filtrer les composants ADN (Design, Features, Services).
- Vérifier que le build existe sous `staks-build/<projet>__<stack>`.
- **Standard Monorepo** : Utiliser impérativement `pnpm` et le fichier `pnpm-workspace.yaml`.
- **Standard Turbo** : Utiliser Turbo 2.0+ avec la configuration `tasks`.
- Exécuter un premier lancement local via `pnpm install && pnpm dev`.

Definition of Done:
- Le projet est présent sur disque.
- Une commande de lancement est identifiée (`npm run dev`, etc.).

## 2) ÉTAT SYSTÈME en boucle pendant dev

Objectif: réduire la dette technique au fil de l'eau.

Cadence par milestone:
- Lancer `Post-Forge Autonomy`.
- Corriger immédiatement: deps, env, fichiers critiques, erreurs bloquantes.
- Rejouer jusqu'à stabilisation.

Definition of Done:
- Pas d'erreurs critiques persistantes entre deux milestones.
- Le rapport d'autonomie est lisible et exploitable.

## 3) Gate “100% terminé” = Audit & Repair Retrofit obligatoire

Objectif: interdiction de clôturer un projet non validé.

Cycle final imposé:
- Audit -> Gap Fill -> Dep Fix -> Env Bootstrap -> Validate -> Self-Repair.
- Re-run complet si une phase est en erreur.

Gate de sortie:
- `readyToLaunch = true`.
- Commande de lancement validée.
- Rapport final d'autonomie disponible.

### 3.1) Protocole d'Auto-Réparation (Self-Healing)
Règle Impérative : Si l'agent identifie un problème dont la cause racine et la solution sont déjà documentées dans `SOPgenerateur/solutions_fournies`, il **DOIT** :
1. Tenter la réparation automatiquement sans attendre de validation humaine.
2. Vérifier le correctif via un cycle `Autonomy`.
3. Notifier l'utilisateur de l'action entreprise et du résultat.
4. Si la réparation automatique échoue, repasser en mode diagnostic manuel.

## 4) Archivage SOP systématique (problème/solution)

Objectif: capitaliser chaque incident réel.

Règle d'or:
- Pas de clôture projet sans fiche SOP.

Contenu minimal d'une fiche:
- contexte
- symptômes
- cause racine
- correctif validé
- commandes de vérification
- anti-régression

Câblage actif:
- Le hook `AfterPipeline` de Qodstaks archive automatiquement les cycles Autonomy dans:
  - `SOPgenerateur/solutions_fournies` si cycle OK
  - `SOPgenerateur/erreurs_rencontrees` si blocage

## 5) Réutilisation sur projets futurs (boucle d'apprentissage)

Objectif: accélérer les futurs projets avec les correctifs déjà éprouvés.

Procédure au démarrage d'un nouveau projet:
- Filtrer les SOP existantes par stack/domaine.
- **Appliquer la Cross-Pollination Sélective** pour hériter des patterns éprouvés (ARCH-015).
- **Hardening Monorepo** : Appliquer les standards `pnpm` et `turbo 2.0` (RECOV-019).
- Pré-appliquer les correctifs connus (ports, deps, env, scripts).
- Ajouter les nouveaux écarts découverts en fin de run.

Definition of Done:
- Chaque nouveau projet démarre avec un socle SOP hérité.
- La base SOP augmente en qualité à chaque projet terminé.

---

## Cadence opérationnelle (après chaque projet)

Fin de projet (obligatoire):
1. Lancer le cycle final Retrofit `Audit & Repair`.
2. Vérifier le statut `readyToLaunch`.
3. Vérifier l'archive SOP auto-générée.
4. Ajouter un complément manuel si nécessaire (cas métier/non couvert).
5. Clôturer le projet uniquement si les 4 points ci-dessus sont validés.

Rythme quotidien recommandé:
- Début: scan rapide des projets actifs.
- Milieu: mini-cycle Autonomy après chaque gros lot de commits.
- Fin: validation + archivage SOP avant arrêt.
