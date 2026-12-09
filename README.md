# EquiTrack

EquiTrack est une application de suivi des cours d'équitation.

## Fonctionnalités

- **Jours de cours au choix :** Au premier lancement, choisissez vos jours de cours (par exemple mercredi et samedi). Le calendrier affiche ces jours sur la saison (septembre à juin).
- **Vacances scolaires (zones A, B, C) :** Si vous n'avez pas cours pendant les vacances, indiquez votre zone : les jours de vacances sont masqués, en conservant le premier samedi des vacances. Sinon, tous les jours de cours de l'année sont affichés. Le calendrier est inclus dans l'application (aucune connexion nécessaire).
- **Saison automatique :** La saison en cours (septembre à juin) est choisie selon la date du jour ; les flèches permettent de voir les saisons passées ou à venir.
- **Sauvegarde :** Export et restauration des données dans un fichier JSON.
- **Fiche de séance :** Présence ou absence, cheval, discipline, durée et notes, depuis une fiche qui s'ouvre en bas de l'écran.
- **40 disciplines équestres :** Du travail sur le plat au polo en passant par le CSO, le TREC, la voltige ou l'équitation western, avec une recherche.
- **Vos chevaux :** Nom et photo prise depuis la galerie du téléphone.
- **Concours :** Date, lieu, discipline, niveau, épreuve, cheval, puis classement, partants et score après l'épreuve. Compte à rebours jusqu'au prochain concours et bilan dans les statistiques.
- **Séances hors planning :** Stages, rattrapages, balades… ajoutés à n'importe quelle date ; un cours annulé par le club ne compte pas comme une absence.
- **Concours dans le calendrier :** Chaque concours apparaît à sa date parmi les cours.
- **Vue mois :** Le calendrier bascule entre la liste et un agenda mois par mois (marqueurs par jour, vacances hachurées, détail du jour choisi).
- **Chutes :** Nombre de chutes par séance et par concours, repris dans les statistiques et le Rewind.
- **Fiche cheval :** Âge, race, robe, sexe, caractère (facultatifs), statistiques avec ce cheval et carnet des notes de séance. Recherche facultative dans le fichier des équidés IFCE – SIRE (via [API Équidés](https://api-equides.org), nécessite une connexion) pour remplir la fiche automatiquement.
- **Rewind :** « Ma saison en selle », un récap façon stories (cheval le plus monté, discipline la plus pratiquée, série record, podiums) avec une carte à partager.
- **Sauvegarde automatique :** Une copie par semaine dans Documents/EquiTrack (Android), conservée même après désinstallation.
- **Documents :** Licence FFE, certificat médical, assurance, livret du cheval… en photo ou PDF, gardés sur le téléphone (et dans les sauvegardes), ouverts avec la visionneuse du téléphone, avec alerte 30 jours avant la fin de validité.
- **Paliers :** Une célébration à 1, 5, 10, 25, 50, 100… séances.
- **Illustrations :** Chaque famille de disciplines a son illustration dans la fiche de séance, et l'en-tête du calendrier suit les saisons.
- **Statistiques Avancées :**
  - Nombre de séances par cheval et par discipline.
  - Estimation des calories brûlées.
  - Calcul du coût par séance basé sur la licence et le forfait.
- **Docker Ready :** Lancez l'application en une commande.

## Application Android (hors ligne)

L'application fonctionne entièrement sans internet : les données restent sur le téléphone.

À chaque push sur `master`, GitHub Actions construit l'APK et le publie dans la release
**latest-apk** (onglet *Releases* du dépôt). Sur le téléphone, téléchargez `equitrack.apk`
et ouvrez-le (autorisez l'installation depuis cette source si Android le demande).
Les mises à jour s'installent par-dessus sans perdre les données.

Pensez à faire **Exporter** de temps en temps : désinstaller l'application efface ses données.

### Mettre à jour le calendrier des vacances

Le calendrier inclus couvre jusqu'à l'été 2028. Pour l'actualiser :

```bash
python3 scripts/update-holidays.py
```

puis committez `src/data/holidays.json`.

## Installation avec Docker

1. Assurez-vous d'avoir Docker et Docker Compose installés.
2. Clonez le dépôt :
   ```bash
   git clone https://github.com/Seakluft/equitrack.git
   cd equitrack
   ```
3. Lancez l'application :
   ```bash
   docker-compose up -d
   ```
4. Ouvrez votre navigateur sur `http://localhost:7654`.

## Développement

Pour lancer en mode développement :

```bash
npm install
npm run dev
```

## Technologies

- React 19 + TypeScript
- Vite
- Thème « Sellerie » (CSS), polices Fraunces et Inter incluses dans l'application
- Illustrations générées avec Gemini : originaux dans `art-src/`, versions WebP produites par `node scripts/process-images.mjs`
- Icône et écran de démarrage Android : `node scripts/make-icons.mjs` puis `npx capacitor-assets generate --android`
- Capacitor (application Android)
- Calendrier scolaire de data.education.gouv.fr, inclus dans l'application
- Lucide React (Icones)
