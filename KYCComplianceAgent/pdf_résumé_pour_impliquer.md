**Identité vs Légitimité (clients particuliers et sociétés)**

- Identité: prouver qui est la personne (CNI/passeport, selfie optionnel, preuve d’adresse).
- Légitimité: prouver qu’elle a le droit d’agir (pour elle-même ou au nom d’une société).
- Cas CEO/assistante:
  - Le partage d’un même compte est à éviter (non conforme et non traçable).
  - L’assistante peut agir si elle est “mandataire” ou “signataire autorisée” avec documents (procuration, délégation, décision interne, spécimen de signature).
- Ce qu’il faut comprendre: on ne contrôle pas juste l’identité, on contrôle “qui a le droit de faire quoi”.
- Ce qu’il faut mettre dans l’app:
  - Comptes “organisation” (société) avec plusieurs utilisateurs et rôles: propriétaire (CEO), signataire, mandataire, compliance, viewer.
  - Workflow d’ajout de membres avec upload des justificatifs de délégation.
  - Vérification et approbation manuelle des droits avant de permettre des actions sensibles (créer enchère, accepter offre).

**LCB/FT et diligence (simplifiée vs renforcée)**

- LCB/FT = Lutte contre le blanchiment de capitaux et le financement du terrorisme.
- Diligence simplifiée: cas à faible risque (ex: < 10 000€, pays à faible risque, motif simple et cohérent).
  - Contrôles de base: identité, liste sanctions/PEP, motif du transfert, cohérence bénéficiaire.
- Diligence renforcée: cas à risque (ex: ≥ 10 000€, pays à risque, PEP, opérations inhabituelles).
  - Contrôles supplémentaires: source des fonds (salaire, vente, prêt…), justificatifs (contrat/facture), détail du bénéficiaire, SWIFT/contrat si dispo, parfois confirmation par la banque.
- Ce qu’il faut comprendre: on adapte la profondeur des contrôles selon le “score de risque”.
- Ce qu’il faut mettre dans l’app:
  - Un score de risque simple basé sur: montant, pays, fréquence/historique, secteur, type client (pers. physique/morale), statut PEP.
  - Seuils déclencheurs: si score > X ou montant ≥ 10k → demander plus de pièces, basculer en “renforcé”.
  - Blocage conditionnel: pas d’enchères si KYC incomplet/score trop élevé sans revue.

**Traçabilité et conformité (BAM, Office des Changes, CNDP)**

- BAM (Bank Al-Maghrib): cadre bancaire et conformité KYC/AML, procédures documentées, archivage, formation, contrôle interne.
- Office des Changes: règles pour flux de devises; pièces requises selon nature de l’opération (services, import, investissement, études…).
- CNDP (protection des données): consentement, minimisation, droits d’accès/suppression, registre des traitements, sécurité, durée de conservation.
- Ce qu’il faut comprendre: il faut pouvoir “prouver” qui a fait quoi, avec quelles pièces, et respecter la vie privée.
- Ce qu’il faut mettre dans l’app:
  - Journal d’audit: upload/modification/suppression de document, changement de statut KYC, décisions, actions sur enchères (horodatage, utilisateur, IP).
  - Conservation et sécurité: chiffrement au repos, contrôle d’accès par rôle, URL signées pour documents, durée de conservation (ex: 5–10 ans selon obligations).
  - Consentement explicite et politique de confidentialité visible; gestion des demandes CNDP (accès/suppression).

**Société: ce qu’on vérifie en plus**

- Existence légale: statuts, registre/commercial (équivalent K-bis), NIF/ICE.
- Propriété: UBOs (bénéficiaires effectifs), organigramme de détention, contrôle.
- Signataires/mandataires: pouvoir d’engager la société (procuration, délégation, décision interne).
- Finance: états financiers, relevés bancaires, source des fonds pour opérations significatives.
- Ce qu’il faut mettre dans l’app: fiches “société”, “UBO(s)”, “signataires”, avec upload des pièces et validation.

**Blocage fonctionnel et accès aux enchères**

- Principe simple: pas d’accès aux enchères tant que le KYC n’est pas “Approuvé”.
- États KYC: Brouillon → Soumis → En revue → Approuvé/Rejeté/Infos requises.
- Ce qu’il faut mettre dans l’app:
  - Affichage du statut KYC sur le dashboard.
  - Bouton “Compléter mon KYC” qui guide le client.
  - Message clair si accès bloqué: “Votre KYC doit être approuvé”.

**Surveillance des transactions (après KYC)**

- Déclencheurs: seuils montant/jour/semaine/mois, pays à risque, fréquence anormale, bénéficiaire inhabituel.
- Actions: alerte interne, revue manuelle, demande de pièces supplémentaires, suspension temporaire si risque élevé.
- Ce qu’il faut mettre dans l’app:
  - Règles simples (si montant cumulé ≥ seuil → alerte).
  - Page “Alertes AML” pour l’équipe conformité.
  - Lien entre transactions, documents SWIFT, et décision de revue.

**Sécurité et accès**

- Auth renforcée: email vérifié; 2FA pour rôles sensibles (conformité, admin).
- Protection: rate limiting, anti-bruteforce, validations strictes des inputs, contrôle des rôles.
- Ce qu’il faut mettre dans l’app:
  - Invitations par email pour comptes organisation.
  - 2FA activable pour signataires/mandataires.
  - Séparation claire des permissions (lecture, action, décision).

**Ce qu’il faut “comprendre” vs “mettre” (résumé actionnable)**

- Comprendre:
  - Identité ≠ Légitimité: l’un prouve la personne, l’autre son droit d’agir.
  - Risque ≠ fixe: il varie selon montant/pays/PEP/historique → diligence adaptée.
  - Conformité = traçabilité + documents + respect vie privée.
- Mettre dans l’app:
  - Comptes organisation avec rôles et preuves de délégation.
  - Formulaire KYC + upload + statut + blocage si non approuvé.
  - Score de risque et déclencheurs (simplifié vs renforcé).
  - Journal d’audit et conservation sécurisée + consentement CNDP.
  - Page conformité pour revue/décision + alertes AML.

Si tu veux, je peux transformer ces points en une check‑list “à cocher” par étape (MVP → complet) et la placer dans `ROADMAP.md` pour guider le développement sans te perdre dans les détails techniques.

toolName: todo_write

status: success

Todos updated: 4 items

Super, je te fais une synthèse complète, claire et actionnable, en regroupant tout ce qu’on a vu ensemble, ce que disent les PDF, et les clarifications du chat.

**Vision Produit**

- Optimiser les taux de change via enchères entre banques, avec conformité KYC/AML intégrée.
- Deux parcours selon montants: < 10 000€ (simplifié) et ≥ 10 000€ (renforcé).
- Offre commerciale 70%-30%: commission partagée ou barème appliqué aux transactions gagnées.

**Documents Clés (PDFs)**

- Cahier des charges technique SaaS FX: microservices, APIs bancaires, sécurité, observabilité.
- Étapes réglementaires: BAM (cadre bancaire), Office des Changes (pièces selon nature), CNDP (protection des données).
- Dispositifs LCB/FT: KYC, AML, PEP/sanctions, contrôle bénéficiaires effectifs (UBO), audit trail.
- Plan d’affaires: marché porteur, différenciation par enchères + conformité automatique.
- Spécificités par seuils: “Montant < 10k” (diligence simplifiée), “Montant ≥ 10k” (renforcée).
- “Pour la sécurité”: IAM et chiffrement (OAuth2, JWT, TLS, AES-256, HSM/Key Vault).
- “Offre commerciale 70%-30%”: mécanique de commission et reporting.

**Ce que tu dois comprendre (notions clés)**

- Identité vs légitimité:
  - Identité: prouver qui est la personne (CNI/passeport, preuve d’adresse).
  - Légitimité: prouver qu’elle a le droit d’agir (mandat, délégation, signataire autorisé).
  - Pour une société: le CEO, l’assistante, le comptable peuvent agir s’ils sont “mandataires/signataires” avec documents justificatifs. Pas de partage de compte; chaque utilisateur a son accès, son rôle, et ses droits traçables.
- Diligence simplifiée vs renforcée (LCB/FT):
  - Simplifiée: faible risque (montant < 10k, pays à faible risque, motif cohérent). Contrôles basiques.
  - Renforcée: risque élevé (montant ≥ 10k, PEP, pays à risque, opérations inhabituelles). Demande de pièces supplémentaires et revue stricte.
- Conformité (BAM/Office/CNDP):
  - BAM: procédures KYC/AML et contrôle interne; être capable de prouver les contrôles.
  - Office des Changes: pièces selon nature (services, import, investissement, scolarité…).
  - CNDP: consentement, minimisation, sécurité, durée de conservation, droits des personnes.

**Parcours Utilisateur KYC**

- Création de compte → KYC Form → Upload documents → Contrôles automatiques → Revue manuelle → Décision.
- Statuts: Brouillon → Soumis → En revue → Approuvé/Rejeté/Infos requises.
- Accès aux enchères uniquement si KYC “Approuvé”.

**Données et Documents (selon client et seuils)**

- Personne physique:
  - Identité: CNI/passeport, preuve d’adresse (<3 mois), selfie optionnel.
  - Finance: justificatif revenus, relevé bancaire, source des fonds (≥10k).
  - Opération: montant, devise, motif, bénéficiaire, relation avec bénéficiaire (≥10k), SWIFT/contrat si dispo.
- Personne morale:
  - Légal: statuts, registre commerce/K-bis, ICE/NIF.
  - UBOs: structure de propriété, bénéficiaires effectifs.
  - Signataires/mandataires: procuration/délégation, pouvoir d’engager la société.
  - Finance: états financiers, relevés, source des fonds (≥10k).
- Seuils:
  - < 10 000€: identité + contrôle sanctions/PEP + motif transfert + cohérence bénéficiaire.
  - ≥ 10 000€: + source des fonds + justificatifs (contrat/facture) + détails bénéficiaire + SWIFT/contrat.

**Contrôles Automatisés**

- Sanctions/PEP: OFAC/UE/ONU + listes nationales.
- OCR/IA: extraction depuis PDF/images, détection incohérences/falsifications basiques.
- Cohérence: nom/adresse vs compte bancaire (IBAN/BIC), motif vs nature opération.
- AML scoring: montant, fréquence, pays, secteur, historique, PEP; déclencheurs pour diligence renforcée.
- Office des Changes: pièces selon type de flux (mapping règles → liste documents).

**Revue Manuelle**

- File conformité: dossiers à traiter, filtres par score/état.
- Checklist actions: vérifier identité, source des fonds, bénéficiaire, pièces manquantes.
- Décisions: approuver, rejeter, demander informations supplémentaires.
- Traçabilité: commentaires, horodatage, utilisateur décideur.

**Surveillance des Transactions (après KYC)**

- Déclencheurs: seuils cumulés par période, pays à risque, volume inhabituel.
- Actions: alerte AML, demande de pièces, suspension temporaire, revue.
- Réconciliation: matching transactions ↔ documents SWIFT ↔ décisions correspondantes.

**Rôles et Permissions**

- `client`: soumet KYC, upload, consulte statut.
- `bank`/`compliance`: revue, décision, alertes AML.
- `admin`: configuration des règles, accès audit, exports.
- Société: comptes “organisation” avec rôles (propriétaire, signataire, mandataire, compliance, viewer), preuves de délégation.

**UI/Pages à prévoir**

- `KYC Overview`: statut, étapes, progression.
- `KYC Form`: infos client, motif, bénéficiaire, source des fonds, société/UBO.
- `Documents Upload`: validation type/taille, prévisualisation.
- `Compliance Dashboard`: file d’attente, risque, filtres, décisions.
- `Audit Trail`: journal des actions, horodatage, utilisateur, IP.
- `Alerts AML`: liste des alertes, statut, actions de suivi.

**Sécurité (tech recommandées des docs)**

- IAM: OAuth2/OIDC, JWT httpOnly, rafraîchissement sécurisé.
- Chiffrement: TLS en transit, AES-256 au repos, gestion clés (HSM/Vault).
- Accès: RBAC fin, 2FA pour rôles sensibles, URL signées pour documents.
- Protection: rate limiting, anti-bruteforce, validation stricte des inputs.
- Observabilité: logs (ELK), métriques (Prometheus/Grafana), alerting.

**Modèles de Données (conceptuel)**

- `User` (rôles: client, bank, compliance, admin).
- `Organization` (société), `OrganizationMember` (rôle + délégation).
- `KycApplication` (type: individuel/société; état; score risque).
- `KycDocument` (type, statut, lien, hash, méta OCR).
- `Ubo` (pour sociétés).
- `AuditLog` (action, acteur, ressource, timestamp, IP).
- `Alert` (AML), `Transaction` (montant, devise, bénéficiaire, SWIFT).
- `Auction`, `Bid` (déjà existants), plus `CommissionReport` (70%-30%).

**MVP KYC – Phasage recommandé**

- Phase 1 (Semaines 1–2):
  - Formulaire KYC + Upload + Statuts + blocage accès enchères si non approuvé.
  - Consentement CNDP + Politique confidentialité visible.
- Phase 2 (Semaines 3–4):
  - Contrôles auto (sanctions/PEP + OCR basique).
  - Scoring risque + déclencheurs diligence renforcée.
  - Revue manuelle + décisions + audit trail.
- Phase 3 (Semaines 5–6):
  - Surveillance post-onboarding (alertes AML).
  - Réconciliation SWIFT ↔ transactions ↔ décisions.
  - Exports CSV/PDF pour conformité interne.
- Phase 4:
  - 2FA pour conformité/admin, observabilité complète (logs/métriques).
  - Documentation process et procédures (BAM/Office/CNDP).

**Intégration du Projet KYC existant**

- Compatibilité technique élevée: Next.js/TS/shadcn/Radix/Tailwind.
- À intégrer:
  - Upload avancé (react-dropzone), prévisualisations.
  - IA (Gemini/Genkit) pour complétude KYC, triage AML, synthèse des résultats.
  - Dashboard conformité (file, filtres, décisions).
- Adapter:
  - Persistance en Prisma (PostgreSQL).
  - Auth actuelle (JWT) + rôles supplémentaires.
  - Liaison des documents KYC aux transactions/enchères.

**Indicateurs & Reporting (direction/conformité)**

- Taux d’approbation, temps moyen de revue, dossiers incomplets.
- Alertes AML déclenchées, scores moyens par segment, conformité documentaire par type d’opération.
- Rapports hebdo/mensuels et exports pour inspections.

Si tu veux, je peux te transformer tout ça en une checklist priorisée dans `ROADMAP.md` (MVP → complet), avec les étapes exactes à réaliser, côté produit et côté conformité, pour que tu aies un plan clair et simple à suivre.

-----pour notre conversation je vais la mettre ici pour comparer ce qu on vas travailler et tout mettre en perspective

Analyse du fichier pdf_résumé_pour_impliquer.md pour établir le plan d'intégration entre les projets KYC et Direct Devise. Voici les étapes à suivre :

1. Lire et analyser en détail le contenu du fichier pdf_résumé_pour_impliquer.md pour comprendre :

- Les exigences fonctionnelles du projet KYC

- Les points d'intégration possibles avec Direct Devise

- Les contraintes techniques et réglementaires

2. Identifier les composants à modifier ou créer pour permettre :

- L'échange de données entre les deux systèmes

- La synchronisation des workflows

- La gestion des erreurs et des exceptions

3. Définir les interfaces nécessaires :

- API communes

- Formats de données standardisés

- Protocoles de communication

4. Élaborer un plan de migration progressive incluant :

- Les étapes de développement

- Les tests d'intégration

- Le déploiement en environnement de production

5. Documenter l'architecture technique résultante de cette fusion. et parler de ce qui nous mamanque coté kyc <3

## réponse de l AI

toolName: todo_write

status: success

Todos updated: 5 items

Je lis le fichier et te livre un plan d’intégration complet entre KYC et Direct Devise, avec composants, interfaces, migration, et ce qui manque côté KYC.

**Synthèse Des Exigences**

- Identité et légitimité:
  - Identité: CNI/passeport, preuve d’adresse, selfie.
  - Légitimité: rôle/mandat/signature autorisée; pièces justificatives.
- Diligence LCB/FT:
  - Simplifiée (< 10k): contrôles basiques (sanctions/PEP, motif, cohérence bénéficiaire).
  - Renforcée (≥ 10k): source des fonds, justificatifs, détail bénéficiaire, documents SWIFT/contrat.
- Traçabilité et conformité:
  - Journal d’audit détaillé; conservation sécurisée; consentement CNDP; règles Office des Changes.
- Société (personne morale):
  - Statuts, registre, ICE/NIF; UBOs; pouvoirs des signataires/mandataires; pièces financières.
- Blocage fonctionnel:
  - Accès enchères interdit si KYC non “Approuvé”.
- Surveillance transactions:
  - Déclencheurs et alertes AML basés sur montants/pays/volume/historique.
- Sécurité:
  - Auth renforcée, 2FA pour rôles sensibles; RBAC; chiffrement; URL signées; rate limiting.

**Points D’Intégration Avec Direct Devise**

- Gating des enchères:
  - Direct Devise consulte l’état KYC (`Approved`/`Rejected`/`In Review`) pour autoriser ou bloquer.
- Synchronisation des dossiers:
  - Direct Devise pousse événements (transactions, bids, SWIFT) vers KYC pour revue/alertes.
- Règles Office des Changes:
  - Mapping type d’opération → liste de documents requis; Direct Devise affiche/valide via KYC.
- Décisions conformité:
  - KYC publie décisions et demandes d’infos; Direct Devise les applique au parcours utilisateur.
- Audit partagé:
  - Événements de Direct Devise (enchères, offres, validations) sont journalisés dans KYC.

**Composants À Créer/Modifier**

- KYCComplianceAgent (côté KYC):
  - `src/lib/integration/direct-devise-api.ts`: client REST pour Direct Devise (lecture/écriture).
  - `src/app/api/kyc/webhooks/route.ts`: webhooks pour recevoir événements Direct Devise (transactions, SWIFT, décisions).
  - `src/lib/risk/rules.ts`: moteur de scoring AML (montant/pays/historique/PEP).
  - `src/lib/office/rules.ts`: règles Office des Changes → documents requis par type d’opération.
  - `src/components/complyai/ComplianceDashboard`: liste dossiers à traiter, filtres par score/état.
  - `src/components/complyai/AlertsAml.tsx`: file d’alertes AML et actions (demander pièces, suspendre).
  - `src/lib/ocr/extract.ts`: OCR basique (placeholder maintenant) pour noms/adresses; normalisation + scoring.
  - `src/lib/audit/logger.ts`: utilitaire central pour journaliser chaque action (acteur, ressource, IP, time).
- Direct Devise (côté enchères/transactions, à intégrer côté système existant):
  - `POST /kyc/status/:userId`: exposer état KYC (pour gating rapide).
  - `POST /events/transaction`: publier transaction créée/modifiée (vers KYC).
  - `POST /events/swift`: publier document SWIFT joint.
  - `GET /kyc/requirements`: lister pièces requises selon type d’opération.
  - UI: afficher bannière “KYC requis” avec bouton vers parcours KYC si non approuvé.

**Interfaces Communes**

- API REST (JSON):
  - `GET /kyc/v1/status?userId=...`
    - Réponse: `{ status: "Approved"|"InReview"|"Rejected"|"Submitted"|"Draft", riskScore: number, missingDocuments: string[] }`
  - `POST /kyc/v1/events/transaction`
    - Corps: `{ transactionId, userId, amount, currency, country, purpose, beneficiary, documents: [{type, url}] }`
    - Réponse: `{ accepted: boolean, alerts: [{type, severity, reason}] }`
  - `POST /kyc/v1/events/swift`
    - Corps: `{ transactionId, userId, swiftDocUrl, meta }`
    - Réponse: `{ linked: boolean }`
  - `GET /kyc/v1/requirements?type=services|import|invest|study&amount=...`
    - Réponse: `{ required: string[], optional: string[] }`
- Formats de données:
  - Identités: `{ name, address, idType, idNumber, issueDate, expiryDate }`
  - Société/UBO: `{ orgName, regNumber, ICE, NIF, ubo: [{name, ownershipPct}...] }`
  - Documents: `{ type: "id_front"|"id_back"|"proof_of_address"|"swift"|"contract", url, hash, issuedAt }`
- Protocoles:
  - REST + webhooks (HTTP/JSON).
  - Optionnel: Events (pub/sub) via `topic` si une MQ existe (plus tard).

**Plan De Migration Progressive**

- Phase 1: Gating & statut KYC
  - Exposer `GET /status` côté KYC.
  - Intégrer bannière blocage dans Direct Devise.
  - Tests: états KYC simulés → comportement UI enchères.
- Phase 2: Événements transactions & règles Office
  - Webhooks `POST /events/transaction` et `/events/swift`.
  - Implémenter mapping Office des Changes.
  - Tests: scénarios services/import/invest → pièces requises.
- Phase 3: Scoring AML + alertes
  - `src/lib/risk/rules.ts`: calcul score et déclencheurs.
  - UI `AlertsAml.tsx`.
  - Tests: seuils montants/pays/PEP → alertes, blocages temporaires.
- Phase 4: OCR + matching nom/adresse
  - Normalisation et comparaison avec données saisies.
  - Tests: Jaro‑Winkler/Levenshtein sur jeux de données.
- Phase 5: Sécurité et audit
  - Journalisation centralisée; consentements CNDP.
  - 2FA pour rôles sensibles; URL signées; rate limiting.
- Phase 6: Observabilité & production
  - Logs, métriques, alerting; durcissement RBAC; revue finale conformité.
- Déploiement:
  - Dev → Staging → Prod, avec `feature flags` pour activer gating.
  - Rollback safe: le gating ne casse pas Direct Devise (bannières informatives au début).

**Architecture Technique Cible**

- Front (Next.js):
  - KYC UI: wizard, dashboard conformité, alertes, audit.
  - Direct Devise UI: bannière KYC + actions.
- Back KYC (à compléter):
  - Services: `risk`, `office`, `ocr`, `audit`.
  - Intégration: `direct-devise-api` (client) + `webhooks` (server).
  - Persistance: PostgreSQL (Prisma) pour `KycApplication`, `KycDocument`, `AuditLog`, `Alert`.
- Sécurité:
  - Auth OIDC + JWT httpOnly; 2FA pour conformité/admin.
  - Chiffrement TLS/AES‑256; URL signées; RBAC fin.
- Observabilité:
  - Journaux applicatifs, métriques (latence webhooks, taux alertes), dashboards.

**Manquements Côté KYC (à combler)**

- Persistance et modèles (PostgreSQL/Prisma) pour applications, documents, alertes, audit.
- Moteur AML et règles Office intégrés et paramétrables.
- OCR et matching nom/adresse (même basique).
- Gestion organisations, UBOs, rôles, délégations et preuves de légitimité.
- Webhooks et client API pour synchroniser transactions/SWIFT avec Direct Devise.
- Consentement CNDP, politique, durée de conservation, URL signées.
- 2FA/RBAC avancé pour banques/conformité/admin.
- Observabilité (logs/métriques/alerting).
- Tests d’intégration end‑to‑end (scénarios KYC → enchères).

**Propositions Concrètes (où coder)**

- `src/lib/integration/direct-devise-api.ts`
  - `getKycStatus(userId)`, `pushDecision(applicationId, status)`, `listRequirements(type, amount)`
- `src/app/api/kyc/webhooks/route.ts`
  - `POST`: route unique multiplexer `eventType` (`transaction_created`, `swift_uploaded`, `decision_requested`)
- `src/lib/risk/rules.ts`
  - `computeRiskScore(ctx)`, `evaluateTriggers(ctx)`; seuils paramétrables
- `src/lib/office/rules.ts`
  - `getRequirements(opType, amount, country)`
- `src/lib/audit/logger.ts`
  - `log(actor, action, resource, meta)` utilisé dans actions/services

**Next Actions**

- Phase 1 (rapide): exposer `GET /kyc/v1/status` et intégrer bannière blocage côté Direct Devise.
- Phase 2: implémenter webhooks transactions/SWIFT; mapping Office des Changes; activer liste de pièces dans KYC.
- Si tu veux, je peux commencer par scaffolder `direct-devise-api.ts` et la route `api/kyc/webhooks`, puis te montrer la preview.
