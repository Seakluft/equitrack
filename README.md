<div align="center">

<img src="docs/banner.jpg" alt="EquiTrack, votre saison à cheval" width="100%">

<br>

# EquiTrack

**Le carnet du cavalier : cours, concours, chevaux et progrès.**<br>
Une application Android élégante, 100 % hors ligne, sans compte ni publicité.

[![Télécharger l'APK](https://img.shields.io/badge/T%C3%A9l%C3%A9charger-APK%20Android-7b4524?style=for-the-badge&logo=android&logoColor=white)](https://github.com/Seakluft/equitrack/releases/tag/latest-apk)
[![Compilation](https://img.shields.io/github/actions/workflow/status/Seakluft/equitrack/android.yml?branch=master&style=for-the-badge&label=compilation&color=1f4535)](https://github.com/Seakluft/equitrack/actions/workflows/android.yml)

</div>

---

## Pourquoi EquiTrack ?

Les cours tombent toujours les mêmes jours, sauf pendant les vacances, sauf quand le club annule, sauf quand il y a un stage… EquiTrack connaît **votre planning et le calendrier scolaire**, vous laisse valider une séance **d'un seul geste**, et transforme votre saison en **statistiques** et en **souvenirs**. Le tout reste **sur votre téléphone**.

<img src="docs/strip-saison.jpg" alt="Calendrier, vue mois, fiche de séance et concours" width="100%">

## Fonctionnalités

### 🗓️ Le calendrier qui connaît votre saison
- **Vos jours de cours** (par exemple le mercredi et le samedi), choisis au premier lancement.
- **Vacances scolaires des zones A, B et C** retirées automatiquement. Le samedi qui ouvre les vacances garde son cours. Le calendrier officiel est inclus dans l'application, jusqu'à l'été 2028.
- **Deux vues** : une liste mois par mois, ou un **agenda** façon calendrier avec un marqueur par jour, les vacances hachurées et le détail du jour choisi.
- **Séances hors planning** : stage, rattrapage, balade… à n'importe quelle date.
- **Cours annulé par le club** : il ne compte pas comme une absence.
- **Validation en un geste** des séances passées, ou **« Tout valider »** d'un coup, avec **Annuler** en cas d'erreur.

### 🐎 Chaque séance, en détail
- Présent ou absent, **cheval**, **discipline** parmi **40** (CSO, dressage, TREC, pony-games, western, voltige, attelage…), **durée**, **chutes** et **notes**.
- Une nouvelle séance reprend automatiquement le cheval, la discipline et la durée de la dernière.

### 🏆 Les concours
- Date, lieu, discipline, niveau (Poney, Club, Amateur, Pro), épreuve et cheval.
- **Compte à rebours** jusqu'au prochain concours, puis **classement, partants et score** après l'épreuve, avec des médailles or, argent et bronze pour les podiums.
- Les concours apparaissent aussi **dans le calendrier**.

<img src="docs/strip-progres.jpg" alt="Statistiques, Rewind, fiche cheval et documents" width="100%">

### 📈 Les progrès et le Rewind
- **Statistiques** : séances montées, heures à cheval, présence, coût par séance (licence et forfait), calories estimées, chutes, répartition par cheval et par discipline, bilan des concours.
- **Paliers** fêtés à 1, 5, 10, 25, 50, 100… séances.
- **« Ma saison en selle »** : un récapitulatif façon stories (cheval le plus monté, discipline la plus pratiquée, série record, mois le plus intense, concours) qui se termine par une **carte à partager**.

### 🪪 Vos chevaux et vos documents
- **Fiche cheval** : photo, âge, race, robe, sexe, caractère, ce qui marche bien avec lui, ses statistiques et le **carnet de vos notes** de séance.
- **Recherche dans le fichier des équidés de l'IFCE** (facultatif, avec une connexion) pour remplir la fiche et ses origines en un toucher.
- **Documents** : licence FFE, certificat médical, assurance, livret du cheval… en photo ou en PDF, ouverts avec la visionneuse du téléphone, avec une **alerte 30 jours avant la fin de validité**.

### 🔒 Vos données restent chez vous
- **Aucun compte, aucun serveur** : tout est stocké sur le téléphone et fonctionne sans connexion.
- **Sauvegarde automatique chaque semaine** dans `Documents/EquiTrack`, qui reste même si l'application est désinstallée, plus un **export / restauration** manuel. Les documents sont inclus.

## Installation

1. Sur votre téléphone Android, ouvrez la page **[latest-apk](https://github.com/Seakluft/equitrack/releases/tag/latest-apk)** et téléchargez `equitrack.apk`.
2. Ouvrez le fichier et autorisez l'installation depuis votre navigateur si Android le demande.
3. Les mises à jour s'installent **par-dessus**, sans perdre vos données.

> Chaque push sur `master` reconstruit l'APK avec GitHub Actions et met à jour la release `latest-apk`.

## Développement

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # vérifie les types et construit dist/
npm run lint
```

**Application Android** : `npm run android` construit le site puis le copie dans le projet Capacitor (`android/`). La compilation de l'APK se fait sur GitHub Actions (`.github/workflows/android.yml`), avec une clé de signature fixe pour que les mises à jour s'installent par-dessus.

**Version web avec Docker** :

```bash
docker-compose up -d   # http://localhost:7654
```

### Scripts utiles

| Commande | Rôle |
|---|---|
| `python3 scripts/update-holidays.py` | Met à jour le calendrier scolaire inclus (`src/data/holidays.json`) |
| `node scripts/process-images.mjs` | Convertit les illustrations de `art-src/` en WebP pour l'application |
| `node scripts/make-icons.mjs` puis `npx capacitor-assets generate --android` | Régénère l'icône et l'écran de démarrage Android |
| `node scripts/screenshots.mjs` puis `node scripts/readme-visuals.mjs` | Régénère les captures et les visuels de ce README (serveur de dev lancé sur le port 5179) |

### Technologies

React 19 · TypeScript · Vite · Capacitor 8 (Android) · date-fns · Lucide · polices Fraunces et Inter incluses · thème « Sellerie » en CSS.

## Données et crédits

- **Calendrier scolaire** : ministère de l'Éducation nationale, [data.education.gouv.fr](https://data.education.gouv.fr/explore/dataset/fr-en-calendrier-scolaire/), Licence Ouverte.
- **Fichier des équidés** : fiches publiques de l'IFCE (département SIRE), consultées via [API Équidés](https://api-equides.org) (Collectif Pixel, service indépendant de l'IFCE), Licence Ouverte. Les fiches de [infochevaux.ifce.fr](https://infochevaux.ifce.fr) font seules autorité.
- **Illustrations** : générées avec Google Gemini pour EquiTrack.
- **Polices** : Fraunces et Inter (SIL Open Font License). **Icônes** : Lucide (ISC).

Les mêmes crédits figurent dans l'application, dans **Réglages → À propos et crédits**.

<div align="center">
<br>
<sub>Fait avec soin pour les cavaliers 🐴</sub>
</div>
