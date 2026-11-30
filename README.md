# Calculateur d’empreinte carbone

Application web qui estime les émissions de CO₂ d’un trajet en voiture, en train ou en avion. Elle permet d’enregistrer ses trajets et de consulter leur historique et le bilan cumulé.

## Fonctionnalités

- Création de compte, connexion et accès au profil.
- Saisie de la date, de la distance, du mode de transport et de la consommation pour les trajets en voiture.
- Calcul des émissions côté serveur et enregistrement des trajets dans SQLite.
- Consultation de l’historique et du bilan des émissions.

Les résultats reposent sur des facteurs d’émission simplifiés et donnent un ordre de grandeur.

## Architecture

| Dossier | Rôle |
| --- | --- |
| `src/app/home/` | Accueil, inscription et connexion |
| `src/app/carbon-footprint/` | Formulaire de saisie et affichage des résultats |
| `src/app/summary/` et `src/app/profile/` | Tableau de bord et profil |
| `src/app/services/` | Appels HTTP vers l’API et gestion de l’utilisateur connecté |
| `serveur/` | API Node.js et Express, stockage SQLite et spécification OpenAPI |

L’interface utilise Angular 19, TypeScript et Pico CSS. La spécification de l’API se trouve dans [serveur/openapi.json](serveur/openapi.json).

## Lancer le projet en local

Prérequis recommandés pour ce projet Angular 19 : Node.js 22 et npm. Exécuter les commandes depuis la racine du dépôt.

```bash
npm ci
npm --prefix serveur ci
```

Démarrer l’API dans un premier terminal. Elle écoute sur le port 8080 et crée `serveur/users.db` au premier démarrage.

```bash
npm --prefix serveur start
```

Démarrer Angular dans un deuxième terminal.

```bash
npm start
```

Ouvrir `http://localhost:4200`, créer un compte de démonstration, se connecter et ajouter un trajet pour voir le bilan.

Ce projet est une démonstration locale. L’authentification actuelle stocke les mots de passe en clair dans SQLite et dans le stockage du navigateur si l’option « Se souvenir de moi » est activée. Utiliser des identifiants fictifs pour la démonstration.

## Dépannage

Si l’inscription affiche `0 Unknown Error` pour une adresse sur `localhost:8080`, vérifie que l’API Express tourne dans un terminal. Depuis la racine du projet, relance-la avec `npm --prefix serveur start`, puis réessaie l’inscription.

Si PowerShell bloque l’exécution de `npm.ps1`, remplace `npm` par `npm.cmd` dans les commandes de ce guide. Par exemple, `npm.cmd --prefix serveur start` démarre l’API.

## Compilation et tests

```bash
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```

Les tests Angular utilisent Jasmine et Karma. La commande en mode headless nécessite Chrome.
