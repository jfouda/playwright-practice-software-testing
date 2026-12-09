# Tests E2E et API de Practice Software Testing avec Playwright

[![Playwright Tests](https://github.com/jfouda/playwright-practice-software-testing/actions/workflows/playwright.yml/badge.svg)](https://github.com/jfouda/playwright-practice-software-testing/actions/workflows/playwright.yml)

Suite de tests automatisés sur [Practice Software Testing - Toolshop](https://practicesoftwaretesting.com), une boutique en ligne de démonstration conçue pour l'entraînement aux tests. Le projet couvre l'**interface** et l'**API** du site avec un seul outil, [Playwright](https://playwright.dev).

Projet réalisé dans le cadre de mon apprentissage de l'automatisation des tests, en complément de mes projets [Postman](https://github.com/jfouda/restful-booker-postman-tests) et [Cypress](https://github.com/jfouda/cypress-saucedemo).

## Couverture

14 cas de test répartis en 4 fichiers. En local, ils passent sur **Chromium, Firefox et WebKit** (42 exécutions). En intégration continue, un test est ignoré (voir [Intégration continue](#intégration-continue)) :

| Fichier | Cas de test | Type |
|---|---|---|
| `01-catalogue.spec.js` | La recherche affiche des produits correspondants | Passant |
| | Ouverture de la fiche d'un produit | Passant |
| | Ajout d'un produit au panier et accès au panier | Passant |
| `02-compte.spec.js` | Connexion d'un utilisateur valide | Passant (local uniquement) |
| | Refus d'un mauvais mot de passe | Non passant |
| | Refus d'un email inconnu | Non passant |
| `03-panier.spec.js` | Produit ajouté affiché avec la bonne quantité | Passant |
| | Total du panier affiché en dollars | Passant |
| | Passage à l'étape suivante de la commande | Passant |
| `04-api.spec.js` | `GET /products` renvoie une liste de produits | Passant |
| | `POST /users/login` valide renvoie un token | Passant |
| | `POST /users/login` avec un email inconnu est refusé (401) | Non passant |
| | Un token valide donne accès au profil (`GET /users/me`) | Passant |
| | Le profil est refusé sans token (401) | Non passant |

## Bonnes pratiques appliquées

- **`baseURL` dans la configuration** : les tests écrivent `page.goto('/')` au lieu de l'adresse complète
- **Sélecteurs `data-test`** plutôt que des textes, pour que les tests ne dépendent pas de la langue du navigateur
- **Tests indépendants** : chaque test prépare sa situation de départ avec `beforeEach`
- **Assertions à chaque étape** : contenu affiché, URL, quantité, total, codes de statut et corps des réponses API
- **Tests non passants** : on vérifie qu'un accès est refusé **et** qu'aucun token n'est délivré
- **Chaînage d'API** : le token obtenu à la connexion est réutilisé dans l'en-tête `Authorization` de la requête suivante
- **Un compte de démonstration par usage** (voir ci-dessous)

## Retours d'expérience

Ce projet m'a appris à diagnostiquer des échecs réels :

- **Un compte verrouillé par mes propres tests.** Un test non passant saisissait un mauvais mot de passe sur le même compte que le test de connexion valide. Après quelques exécutions, le site a verrouillé le compte (« Account locked, too many failed attempts ») et le test valide est devenu rouge, sans que son code soit en cause. Chaque test utilise désormais son propre compte, et le cas « mot de passe erroné » utilise un email inconnu côté API pour ne verrouiller aucun compte. Leçon : un test ne doit jamais dégrader un état dont un autre test dépend (voir #2).
- **Une erreur `strict mode violation`.** Un locator désignait plusieurs éléments à la fois (le nom d'un produit apparaissait aussi comme catégorie). Playwright refuse d'agir au hasard : j'ai repris un parcours déjà validé et utilisé `.first()`.
- **Des enregistrements Codegen sans assertion.** Le script généré ne contenait que des actions et ne pouvait jamais échouer. Je l'ai découpé en tests ciblés et j'ai ajouté les vérifications avec `expect`.
- **Des sélecteurs dépendants de la langue.** L'enregistrement contenait des libellés en français liés à mon navigateur. Je les ai remplacés par des `data-test`.
- **Un test vert en local et rouge en intégration continue.** Le test de connexion valide échouait sur GitHub Actions. J'ai d'abord soupçonné un sélecteur, puis je me suis trompé deux fois avant de mesurer : en affichant l'URL et le texte de la page dans le journal, j'ai constaté que le site présentait une vérification anti-robot Cloudflare (« Performing security verification »), déclenchée par les adresses des serveurs GitHub. Plutôt que de contourner la protection, j'ai ignoré ce test en CI avec une raison explicite (`test.skip`) et conservé son exécution en local. Le même parcours reste couvert côté API (voir #1).

## Comptes de démonstration utilisés

Comptes publics du site de démonstration, sans aucune donnée réelle :

| Usage | Email | Mot de passe |
|---|---|---|
| Connexion valide (UI et API) | `customer2@practicesoftwaretesting.com` | `welcome01` |

## Intégration continue

Les tests s'exécutent automatiquement sur GitHub Actions à chaque envoi de code (workflow `.github/workflows/playwright.yml`) et le rapport HTML est conservé en artefact.

- **Résultat attendu en CI :** 39 tests réussis, 3 ignorés (la connexion valide, sur les 3 navigateurs)
- **Raison :** depuis les serveurs GitHub, le site affiche une vérification anti-robot Cloudflare sur la page `/account`. Le test est donc ignoré quand la variable d'environnement `CI` est définie, avec la raison inscrite dans le code (voir #1).

## Limites connues et suivi

Les points relevés pendant le projet sont suivis dans les [Issues](https://github.com/jfouda/playwright-practice-software-testing/issues) :

| Issue | Sujet | État |
|---|---|---|
| #1 | Vérification anti-robot Cloudflare en CI | Ouverte, contournement en place (`test.skip`) |
| #2 | Verrouillage des comptes de démonstration par les tests non passants | Fermée, corrigée |
| #3 | Timeout ponctuel de l'API sur WebKit en CI | Ouverte, à surveiller |
| #4 | Héberger l'application avec Docker pour tester l'interface de compte en CI | Ouverte |
| #5 | Avertissement de dépréciation Node.js 20 dans le workflow | Ouverte |

## Prérequis

- [Node.js](https://nodejs.org) (version LTS)

## Installation

```bash
git clone https://github.com/jfouda/playwright-practice-software-testing.git
cd playwright-practice-software-testing
npm install
npx playwright install
```

## Lancer les tests

| Commande | Effet |
|---|---|
| `npx playwright test` | Exécute toute la suite en mode headless |
| `npx playwright test --project=chromium` | Limite l'exécution à Chromium |
| `npx playwright test 04-api` | Exécute un seul fichier |
| `npx playwright test --ui` | Ouvre le mode UI pour observer les tests |
| `npx playwright show-report` | Ouvre le rapport HTML du dernier lancement |
| `npx playwright codegen https://practicesoftwaretesting.com` | Enregistre un parcours pour générer du code |

## Structure du projet

```
tests/
  01-catalogue.spec.js   Recherche et fiche produit
  02-compte.spec.js      Connexion valide et refusée
  03-panier.spec.js      Contenu du panier
  04-api.spec.js         Tests de l'API
playwright.config.js     Configuration (baseURL, navigateurs)
package.json             Dépendances et scripts
```

## Pistes d'amélioration

- Passer la commande jusqu'à la confirmation (formulaire d'adresse et de paiement)
- Réutiliser une session authentifiée entre les tests (`storageState`)
- Structurer le code avec le Page Object Model
- Valider le schéma JSON des réponses de l'API
- Héberger l'application avec Docker dans le workflow pour tester aussi l'interface de compte en CI, sans passer par le site public (#4)
