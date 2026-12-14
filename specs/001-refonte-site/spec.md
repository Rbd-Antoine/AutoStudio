# Spécification : refonte du site, plus clair et plus vendeur

**Branche** : `refonte/site-vendeur` | **Date** : 2026-12-13 | **Statut** : livrée

## Pourquoi

Le site convertissait mal. L'accueil était une scène 3D pilotée par le défilement : sections de
170 à 260 % de hauteur d'écran, titres qui s'effaçaient, bouton d'essai qui disparaissait, un
défilement ressenti comme cassé. Le site avait deux looks (studio sombre et thème clair), deux
barres de navigation et un logo mal cadré. Les exemples montraient des voitures de luxe, loin du
stock d'un garage indépendant.

## Pour qui

Un garagiste ou un vendeur de concession VO, sur téléphone ou sur ordinateur, qui veut des
photos d'annonce plus propres sans studio ni photographe, et qui doit comprendre en quelques
secondes ce que fait le produit, combien il coûte et si sa voiture sera modifiée.

## Parcours attendus

1. **Comprendre et essayer** : dès le haut de l'accueil, la promesse, un avant/après manipulable
   (souris, toucher, clavier) et le bouton d'essai gratuit, sans carte bancaire.
   *Accepté si* le bouton d'essai est visible sans défiler à 1440 et à 390 px, et le comparateur
   répond aux flèches du clavier.
2. **Se convaincre** : exemples par situation (parc encombré, ciel gris, voitures en fond),
   étapes, galerie de 4 voitures sur 4 décors, fonctionnalités, tarifs lus dans `PricingConfig`,
   FAQ d'objections. *Accepté si* chaque chiffre affiché se vérifie dans le code ou par une mesure
   (constitution, principe II).
3. **S'inscrire** : depuis un plan des tarifs, l'inscription rappelle le plan choisi ; un mot de
   passe faible est expliqué ; l'email de confirmation arrive. *Accepté si* le lien de l'email
   confirme le compte et ouvre l'espace.
4. **Faire un rendu** : tableau de bord avec crédits offerts, import d'une photo, rendu, un crédit
   débité, téléchargement ; une photo sans voiture est refusée sans débit.
5. **Retrouver et gérer** : bibliothèque, kit de marque (nom, logo), facturation avec un message
   clair si le paiement est indisponible, déconnexion puis retour à la page demandée, mot de
   passe oublié.

## Exigences

- Un seul système visuel pour le site public, l'authentification et l'application : fond clair,
  photos en vedette, bandes sombres pour les galeries, accent ambre (DESIGN.md).
- Défilement natif ; ancres qui tombent sous l'en-tête collant ; un seul mouvement automatique
  (aller-retour du comparateur de l'accueil), coupé en `prefers-reduced-motion`.
- Toutes les pages publiques : réponse 200, un titre, un seul `h1`, aucune erreur console, aucun
  débordement horizontal à 390 px, liens internes valides ; `/en/...` redirigé vers le français.
- Nouvelles images dans un budget Gemini de 1,50 €, chacune contrôlée (voiture inchangée, aucun
  logo ajouté) ; suppression des images inutilisées ou douteuses.
- Logique métier inchangée : routes `src/app/api/*`, `credits.ts`, `fulfillment.ts`.

## Hors champ

Paiement Stripe réel, envoi réel des emails, connexion Google, stockage Vercel Blob réel et
déploiement : non testables sur cette machine sans secrets de production (constitution, IV).
