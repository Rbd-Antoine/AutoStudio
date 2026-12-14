# Plan : refonte du site

**Spécification** : [spec.md](spec.md) | **Constitution** : `.specify/memory/constitution.md`

## Contexte technique

Next.js 15.5 (App Router), React 19, TypeScript, Tailwind 3.4, next-intl (français seul),
NextAuth v5, Prisma 7 sur Postgres. Tests : Playwright 1.66 sur le Chrome installé, base
Postgres locale (port 54329), emails journalisés (`RESEND_API_KEY` vide), Stripe absent.

## Décisions

| Sujet | Décision | Raison |
|---|---|---|
| Direction visuelle | Clair, photos en vedette ; Archivo (largeur variable) pour tout | Choix du client ; une seule famille, titres en coupe étroite comme le logo |
| Accueil | Sections en défilement natif dans `_home/`, plus de scène 3D | Le défilement « cassé » venait des sections collantes géantes |
| Composants partagés | `src/components/site/` : en-tête, pied de page, comparateur, tarifs, FAQ, bande d'appel | Un seul gabarit pour toutes les pages |
| Preuves | Faits vérifiables à la place de logos et d'avis | Constitution, principe II |
| Images | Une citadine ordinaire générée (1 photo, 4 rendus) et une vraie retouche ; variantes 720 px pour les téléphones | Exemples proches du stock d'un garage ; poids divisé par deux sur mobile |
| Paiement | Simulation : message clair côté site, test hors ligne de `fulfillment.ts` | Pas de clés Stripe sur cette machine |
| Livraison | Branche locale, avance rapide de `main`, `git push origin main` | Choix du client |

## Structure touchée

- `src/app/[locale]/(marketing)/` : accueil et toutes les pages publiques.
- `src/app/(auth)/` : gabarit commun, retour sûr à la page demandée (`callbackUrl`), plan choisi.
- `src/app/app/` et `src/components/AppLayoutClient.tsx` : cadre, éditeur, facturation, kit de
  marque (erreurs annoncées, session rechargée avant un rendu).
- `scripts/marketing/` : génération et préparation des images, registre de dépense Gemini.
- `e2e/`, `playwright.config.ts`, `scripts/check-fulfillment.ts` : tests.

## Vérification

`npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm run check:*`, pytest du service GPU,
`npm run test:e2e` (et `E2E_RENDER=1` pour un vrai rendu), Lighthouse mobile de l'accueil,
captures 1440 et 390 px relues.
