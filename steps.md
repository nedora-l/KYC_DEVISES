


          
Super. On formalise un plan précis, avec suivi d’avancement et logs, puis on déroule étape par étape sans dupliquer ni “polluer” le code.

**État Actuel**
- Détection de visage en live OK.
- Chargement TF/Blazeface local (plus de CORB lié au CDN).
- Caméra configurée en `640×480`.
- Hydration mismatch lié à des extensions navigateur (non bloquant en dev).

**Étape 1 — Overlay + Indicateur Backend**
- Objectif: afficher bounding box/zone de cadrage sur la vidéo et indiquer `TF: WebGL|CPU`.
- Acceptation:
  - 1 visage → box visible et centrage guidé.
  - Message “Un visage détecté. Capture possible.” quand conditions OK.
- Logs (console/dev):
  - `DETECTOR_READY`, `BACKEND_SELECTED`, `LIVE_FACES_COUNT`, `CROPPING_BOX`.
- UX:
  - Cadre/ellipse de cadrage + pastille état (vert/jaune/rouge).
- Avancement: prêt à implémenter.

**Étape 2 — Liveness (clignement + regard + rotation)**
- Objectif: valider automatiquement les actions avant autoriser “Capture”.
- Acceptation:
  - Clignement détecté (fermeture → réouverture).
  - Regard gauche/droite validé; haut/bas (optionnel si latence CPU).
  - Rotation tête légère validée.
  - Bouton “Capture” activé seulement si toutes les étapes sont validées.
- Logs:
  - `LIVENESS_STEP_STARTED`, `LIVENESS_STEP_VALIDATED`, `LIVENESS_SCORE_FRAME`, `STEP_TIMEOUT`.
- UX:
  - Barre d’étapes, icônes yeux/flèches/tête; messages courts.

**Étape 3 — Crops + Similarité Visage (scores %)**
- Objectif: calculer score 0–100 pour:
  - `selfie_live` vs `selfie_uploaded` (si présente).
  - `selfie_live` vs visage extrait de `id_front`.
- Méthode:
  - Détection + crop normalisé (grayscale, 128×128).
  - `score_final = 0.6*SSIM + 0.4*cosine`.
- Seuils:
  - ≥80: Match; 60–79: À vérifier; <60: Non conforme.
- Logs:
  - `FACE_MATCH_PAIR`, `SSIM`, `COSINE`, `SCORE_FINAL`.
- UX:
  - Afficher miniatures face-crop + badge résultat.

**Étape 4 — OCR + Matching Nom**
- Objectif: comparer nom saisi vs nom extrait du document.
- Méthode:
  - OCR (`id_front`), normalisation (majuscules/diacritiques/spaces).
  - Similarité Jaro‑Winkler + Levenshtein → score 0–100.
- Seuils:
  - ≥85: Match; 70–84: À vérifier; <70: Non conforme.
- Logs:
  - `OCR_TEXT`, `NAME_NORMALIZED`, `NAME_SCORE`, `NAME_MATCH_STATUS`.
- UX:
  - Badge “Nom match X/100” + snippet OCR pour revue.

**Étape 5 — UX + Gating propre**
- Objectif: parcours fluide, sans duplication.
- Acceptation:
  - UX claire, messages localisés, timers raisonnables, pas de “capture” tant que liveness non validée.
- Logs:
  - `UI_STATE_CHANGE`, `BUTTON_ENABLED`.

**Étape 6 — Dashboard Admin (scores & décisions)**
- Objectif: cartes avec scores et miniatures pour décision humaine.
- Acceptation:
  - Deux cartes comparatives + carte de matching nom, badges triés (OK/À vérifier/Non conforme).
- Logs:
  - `ADMIN_VIEW_RENDERED`, `DECISION_HINTS`.

**Bonnes Pratiques (DRY)**
- Détection/cadrage/similarité centralisés en utilitaires (réutilisés partout).
- Catégories fichiers: `selfie_live`, `selfie_uploaded`, `id_front`, `id_back`.
- Aucun code dupliqué dans les composants; types/metadata centralisés.
- Seuils paramétrables, logs activables en dev.

**Suivi d’Avancement**
- Étape 1: prêt à coder.
- Étape 2: en attente de 1 (dépend overlay).
- Étape 3: en attente de 2 (besoin de crops validés).
- Étape 4: en attente de 2/3 (pour l’étape Review).
- Étape 5: itération continue pendant 2–4.
- Étape 6: après 3–4 (affichage des résultats).

**Prochaine action**
- Je démarre Étape 1 (overlay + indicateur backend), puis je te montre en live le rendu et les logs. Dès validation, j’enchaîne Étape 2.  
Si tu veux qu’on ajuste l’ordre (par exemple commencer par les scores visage), dis‑moi; sinon je lance Étape 1.
        