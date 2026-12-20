# RaceChronos2

Application web légère, **mobile-first**, sans build, pour enregistrer les **essais chronométrés** (spéciales) de rallye de **plusieurs joueurs**, avec une liste intégrée de rallyes/étapes pour **WRC 10**, **EA Sports WRC** et **Assetto Corsa Rally**. Les temps de chaque joueur sont **sommés** en un total. Interface en **français**.

## Fonctionnalités

- Layout **mobile-first** — champs empilés, pleine largeur, boutons larges adaptés au tactile
- **Plusieurs joueurs** — ajout, saisie de temps par joueur, suppression
- **Totaux par joueur** — somme de tous les temps enregistrés, affichée sur chaque carte
- **Classement** — joueurs classés par nombre de spéciales enregistrées ; le leader (le plus de spéciales, « siège du leader ») obtient une coupe dorée 🏆 et une ligne surlignée en or ; égalité départagée par le total le plus bas
- Saisie du temps via trois champs chiffres (minutes / secondes / ms) — Entrée passe au champ suivant, Entrée sur le dernier enregistre (échelle des ms selon le nombre de chiffres : `5`=0,5, `35`=0,35, `350`=0,350) ; la fenêtre d'édition accepte toujours le texte libre (`1:42.35`, `102.35`, `14235`)
- **Thème rallye sombre** — bannière hero + photos en fond des sections joueurs/classement (photographie rallye WRC), bande de ligne départ drapeau échiquier, boutons d'accent rouge, ligne du leader en or
- Temps affichés avec **précision milliseconde sur 3 chiffres** (`1:07.005`, `1:42.350`) — totaux sommés en ms entiers, jamais arrondis
- Catalogue d'étapes intégré :
  - **WRC 10** : 17 rallyes — 142 étapes au total (selon wrcsetups.com)
  - **EA Sports WRC** : 20 rallyes incl. DLC/packs — 260+ étapes
  - **Assetto Corsa Rally** : 6 localisations (early access v0.7) — Alsace, Pays de Galles, circuit de glace de Livigno, Monte Carlo, Grèce, Suède : 10 spéciales et 58 variantes de tracés + 2 variantes du circuit de glace
- Temps stockés localement dans le navigateur (`localStorage`) — **aucun backend, aucune session partagée**
- Modifier / supprimer des temps ; supprimer des joueurs

## Utilisation

Ouvrir `index.html` dans n'importe quel navigateur (mobile ou bureau). Ajouter des joueurs, puis enregistrer un temps par joueur via Jeu → Rallye → Étape. Chaque carte joueur affiche son **total** (somme de tous les temps) plus les temps individuels avec Modifier/Supprimer.

## Fichiers

- `index.html` — interface (joueurs, formulaire de temps, cartes joueurs)
- `app.js` — logique (joueurs, sélecteurs, parsing des temps, localStorage, totaux, rendu)
- `tracks.js` — données d'étapes WRC 10 + EA Sports WRC + Assetto Corsa Rally
- `style.css` — style mobile-first + media query bureau
- `images/` — photos de rallye utilisées en fonds hero/sections (voir crédits)
- `README.md` — ce fichier

## Déploiement (GitHub Pages)

Site statique — déployer sur GitHub Pages :

 Live sur `https://adrien202.github.io/RaceChronos2/`.

## Sources des données

Listes d'étapes compilées depuis : wrcsetups.com (WRC 10), gamepur.com, ea.com (hub EA Sports WRC), charlieintel.com, traxion.gg.

Assetto Corsa Rally (early access v0.7) : listes de tracés relevées dans les menus du jeu — catalogue ACR Daily (github.com/khanhonthetrack/acr-daily), traxion.gg, racinggames.gg ; annonces officielles 505 Games / Steam.

Photos depuis Wikimedia Commons (licence libre, créditées en pied de page dans l'app) :
- « Rally Finland 2010 – EK 1 – Petter Solberg » par kallerna, CC BY-SA 3.0 (fond hero)
- « Rally Finland 2010 – shakedown – Jari-Matti Latvala 2 » par kallerna, CC BY-SA 3.0 (section joueurs)
- « WRC Arctic Rally Finland 2021 – Albert von Thurn und Taxis » par EKSRX, CC BY 2.0 (section classement)
