# 📁 Fichiers d'Exemple KYC/AML - VERSION COMPLÈTE

Ce dossier contient des fichiers d'exemple pour tester l'application KYC Compliance Agent avec les **bons formats**.

## 📋 Fichiers Disponibles

### 📊 **FICHIERS CSV (Transactions)**
#### 1. **transaction_log_john_doe.csv** 
- **Type** : Log de transactions (Format CSV)
- **Profil** : Risque FAIBLE
- **Contenu** : 12 transactions normales (salaire, loyer, courses, etc.)
- **Usage** : Test d'analyse AML standard
- **Résultat attendu** : Score de risque bas, patterns normaux

#### 2. **suspicious_transactions.csv**
- **Type** : Transactions suspectes (Format CSV)
- **Profil** : Risque TRÈS ÉLEVÉ
- **Contenu** : Dépôts structurés, virements offshore, crypto
- **Usage** : Test de détection des signaux d'alarme
- **Résultat attendu** : Score rouge, alertes AML multiples

### 🖼️ **DOCUMENTS VISUELS (PDF/JPG/PNG)**
#### 3. **passport_sample.svg** 
- **Type** : Passeport français (Format image)
- **Profil** : Document d'identité standard
- **Usage** : Test de reconnaissance de documents
- **Note** : Convertir en PNG/JPG si nécessaire

#### 4. **id_card_sample.svg**
- **Type** : Carte nationale d'identité
- **Profil** : Document officiel français
- **Usage** : Test de vérification d'identité
- **Note** : Format SVG convertible

#### 5. **selfie_placeholder.svg**
- **Type** : Photo de vérification (Selfie)
- **Profil** : Vérification biométrique
- **Usage** : Test de détection de visage
- **Note** : **OUI, l'IA peut détecter et analyser les visages !**

### 📄 **FICHIERS TEXTE (Anciens - toujours valides)**
- `passport_john_doe.txt` - Données de passeport
- `bank_statement_jane_smith.txt` - Relevé bancaire
- `high_risk_profile_alex_suspicious.txt` - Profil à haut risque
- `utility_bill_maria_garcia.txt` - Facture de services

---

## 🧪 **Comment Tester Maintenant**

### **Étape 1 : Formats Acceptés**
✅ **CSV** : Pour les logs de transactions  
✅ **PDF/JPG/PNG** : Pour les documents d'identité  
✅ **SVG** : Convertible en PNG (ou utilisable directement)  
✅ **TXT** : Pour les données textuelles  

### **Étape 2 : Tests Recommandés**

#### 🟢 **Test Transaction Normale**
- **Fichier** : `transaction_log_john_doe.csv`
- **Attendu** : Score AML vert, patterns normaux détectés

#### 🔴 **Test Transaction Suspecte**
- **Fichier** : `suspicious_transactions.csv`
- **Attendu** : Score AML rouge, alertes multiples

#### 📷 **Test Document Visuel**
- **Fichier** : `passport_sample.svg` ou `id_card_sample.svg`
- **Attendu** : Reconnaissance du document, extraction des données

#### 🤳 **Test Selfie (Votre Photo)**
- **Votre fichier** : Votre vraie photo en JPG/PNG
- **Ou utiliser** : `selfie_placeholder.svg`
- **Attendu** : **OUI, l'IA détectera le visage et analysera !**

---

## 🤖 **Capacités de l'IA Gemini**

### **✅ CE QUE L'IA PEUT DÉTECTER :**
- 📊 **Patterns de transactions** dans les CSV
- 🆔 **Texte sur les documents** (OCR)
- 👤 **Visages sur les photos** (détection biométrique)
- ⚠️ **Signaux d'alarme AML** automatiquement
- 📍 **Informations d'adresse** sur les factures
- 💰 **Montants suspects** et structures

### **🎯 VOTRE SELFIE FONCTIONNERA :**
- L'IA peut analyser votre vraie photo
- Elle détectera le visage
- Elle vérifiera la qualité de l'image
- Elle peut comparer avec d'autres documents
- Format recommandé : JPG ou PNG

---

## 🚀 **Instructions de Test**

1. **Ouvrez** `http://localhost:9002`
2. **Glissez-déposez** un fichier CSV ou une image
3. **Attendez** l'analyse IA (quelques secondes)
4. **Observez** les scores et recommandations

### **Pour votre selfie :**
1. Prenez une photo claire de votre visage
2. Sauvegardez en JPG ou PNG
3. Uploadez dans l'application
4. L'IA analysera automatiquement !

---

## 🔧 **Conversion SVG vers PNG (si nécessaire)**

Si l'application n'accepte pas les SVG :
```bash
# Utilisez un convertisseur en ligne ou
# Ouvrez le SVG dans un navigateur et faites "Enregistrer sous PNG"
```

---

**🎉 Tous les formats sont maintenant prêts pour les tests !**