# 📁 Fichiers d'Exemple KYC/AML

Ce dossier contient des fichiers d'exemple pour tester l'application KYC Compliance Agent.

## 📋 Fichiers Disponibles

### 1. **passport_john_doe.txt** 
- **Type** : Document d'identité (Passeport)
- **Profil** : Risque FAIBLE
- **Usage** : Test de vérification d'identité standard
- **Résultat attendu** : Analyse positive, score de risque bas

### 2. **bank_statement_jane_smith.txt**
- **Type** : Relevé bancaire
- **Profil** : Risque FAIBLE à MOYEN
- **Usage** : Test d'analyse des transactions financières
- **Résultat attendu** : Profil normal avec activité d'investissement à surveiller

### 3. **high_risk_profile_alex_suspicious.txt**
- **Type** : Rapport de diligence raisonnée
- **Profil** : Risque TRÈS ÉLEVÉ
- **Usage** : Test de détection des signaux d'alarme AML
- **Résultat attendu** : Score de risque élevé, recommandation de rejet

### 4. **utility_bill_maria_garcia.txt**
- **Type** : Facture de services publics
- **Profil** : Risque FAIBLE
- **Usage** : Test de vérification d'adresse
- **Résultat attendu** : Vérification d'adresse réussie

## 🧪 Comment Tester

### Étape 1 : Accéder à l'Application
1. Ouvrez votre navigateur
2. Allez sur `http://localhost:9002`
3. L'application KYC devrait s'afficher

### Étape 2 : Upload des Fichiers
1. Cliquez sur la zone de **drag & drop** ou le bouton d'upload
2. Sélectionnez un des fichiers d'exemple
3. Le fichier sera automatiquement analysé par l'IA Gemini

### Étape 3 : Analyser les Résultats
- **Score KYC** : Vérifiez la complétude des informations
- **Score AML** : Observez la détection des risques
- **Recommandations** : Lisez les suggestions de l'IA

## 🎯 Scénarios de Test Recommandés

### Test 1 : Profil Standard ✅
- **Fichier** : `passport_john_doe.txt`
- **Objectif** : Vérifier le traitement normal
- **Attendu** : Score vert, validation réussie

### Test 2 : Analyse Financière 💰
- **Fichier** : `bank_statement_jane_smith.txt`
- **Objectif** : Test d'analyse des transactions
- **Attendu** : Détection des patterns normaux

### Test 3 : Détection de Risque ⚠️
- **Fichier** : `high_risk_profile_alex_suspicious.txt`
- **Objectif** : Test des alertes AML
- **Attendu** : Score rouge, signaux d'alarme

### Test 4 : Vérification d'Adresse 🏠
- **Fichier** : `utility_bill_maria_garcia.txt`
- **Objectif** : Validation de résidence
- **Attendu** : Adresse confirmée

## 🔍 Points à Vérifier

- ✅ **Upload réussi** : Le fichier se charge sans erreur
- ✅ **Analyse IA** : Gemini traite le contenu
- ✅ **Scoring** : Les scores KYC/AML sont calculés
- ✅ **Interface** : Les résultats s'affichent correctement
- ✅ **Dashboard** : Les données apparaissent dans l'admin

## 🚨 Dépannage

Si l'analyse ne fonctionne pas :
1. Vérifiez que votre **clé Gemini API** est correcte dans `.env`
2. Regardez la console du navigateur pour les erreurs
3. Vérifiez les logs du serveur dans le terminal
4. Assurez-vous que le fichier fait moins de 10MB

---

**Bon test ! 🚀**