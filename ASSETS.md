# Origine des images du site

Mis à jour le 13/12/2026, lors de la refonte du site public. Chaque image de voiture est soit une
photo de départ, soit un **vrai rendu AutoStudio** de cette photo. Un rendu est fait avec le prompt
et le modèle du produit (`scripts/marketing/render.ts`, `gemini-nano-banana-2.1`) et n'est jamais
un montage présenté comme un rendu. Aucune image n'est achetée ni tirée d'une banque d'images.

## Outils (`scripts/marketing/`)

| Fichier | Rôle |
|---|---|
| `render.ts` | Appelle Gemini comme le produit : rendu sur un décor (`<voiture> <décor>`), scène générée (`--scene=`), retouche (`--retouch=`). Chaque appel est inscrit dans `gemini-ledger.json`, avec un arrêt net au plafond fixé par le propriétaire. |
| `compare_assets.py` | Contrôle qu'un rendu n'a pas déplacé la voiture (alignement ORB sur la photo, refus au-delà de 1,5° de rotation). Écrit ensuite `public/compare/<voiture>/` et `public/renders/<voiture>/`. |
| `site_images.py` | Images de `public/features/generation.webp`, `public/styles/<décor>.jpg` (cartes du guide) et des guides illustrés par des rendus. |
| `sources/<voiture>.webp` | Photos de départ des voitures d'exemple. |
| `demo/` | Démonstration « votre fond + votre logo » : showroom généré, logo fictif « Votre garage », pose du logo par le code de l'éditeur, test de bout en bout. |
| `gemini-ledger.json` | Registre des appels Gemini et de la dépense estimée (0,05 € l'image, estimation prudente). |

Les rendus bruts (`scripts/marketing/renders/`) ne sont pas versionnés.

## Images et origine

| Images | Origine |
|---|---|
| `public/background/*.jpg`, `thumb-*.webp` | Les quatre décors de l'éditeur (showroom lumière, studio noir, studio blanc, showroom du soir), générés par Gemini le 24/11/2026 (`render.ts --scene=fond-…`) : vides, sans marque ni texte. Les vignettes en sont des réductions. |
| `public/background/showroom-{nuit,lumiere}-biais.jpg` | Les deux showrooms vus en biais (14/12/2026), envoyés au modèle pour une voiture vue de trois quarts (leur miroir quand elle fuit vers la gauche), pour qu'elle soit garée droite. Le showroom du soir : un rendu de la citadine sur la pièce décrite par écrit, voiture retirée par Gemini. Le showroom lumière : une scène générée (une citadine quelconque garée le long de la vitrine), voiture retirée par Gemini. Même style que les décors de face, pas les mêmes pièces au pixel près ; vides, sans marque ni texte. |
| `scripts/marketing/sources/{coupe,suv,berline,sportive}.webp` | Photos « avant » générées le 23/11/2026 pour la démonstration : voitures génériques, sans logo ni plaque lisible. Leurs silhouettes rappellent des modèles réels. |
| `scripts/marketing/sources/citadine.webp` | Photo « avant » d'une citadine grise ordinaire sur un parc de bourg, générée le 13/12/2026 : sans logo ni plaque lisible (seule la bande bleue européenne porte une lettre, illisible à l'écran). |
| `public/compare/<voiture>/` | La photo « avant » et ses vrais rendus sur les quatre décors, cadrés sur la photo par `compare_assets.py`, en 2000, 1000 (`-sm`) et 720 px (`-md`, la taille d'un écran de téléphone) de large, plus une vignette de 240 px. Le coupé n'a pas de rendu studio noir : celui qui avait été tiré a été refusé. |
| `public/renders/<voiture>/` | Les mêmes rendus, entiers et non recadrés (sections « lot »). |
| `public/compare/custom/*`, `public/features/votre-fond-logo.webp` | Démonstration « votre fond » : showroom généré, photo du coupé, logo fictif posé par `src/lib/logo-overlay.server.ts`. |
| `public/features/generation.webp` | Moitié photo et moitié rendu du coupé (`site_images.py`). |
| `public/features/retouche.webp` | Vraie retouche (13/12/2026) du rendu de la citadine en showroom lumière, avec la consigne « Rends la lumière plus chaude et plus douce, comme en fin de journée ». À gauche le rendu, à droite la retouche. |
| `public/styles/<décor>.jpg` | Rendus entiers réduits, pour les cartes de décor du guide utilisateur. |
| `public/guides/images/*` | 12 images faites de rendus actuels (`site_images.py`). Depuis le 13/12/2026, 4 photos de départ d'exemple (`meilleur-angle`, `nettoyage`, `photo-interieur`, `smartphone`) remplacent d'anciennes photos clients, dont la licence n'était pas confirmée et où l'on lisait des enseignes. |
| `public/blog/images/*` | Recomposées le 13/12/2026 (1200 × 630) à partir de `public/compare` et `public/renders` : une photo, un rendu, ou une moitié photo et une moitié rendu de part et d'autre d'un filet ambre. Elles remplacent les images d'octobre faites sur les anciens fonds. |

La maquette de téléphone de la section « vidéo » est dessinée en CSS autour d'un vrai rendu
(`Features.tsx`) : ce n'est pas une capture de l'application.

## Retirés le 13/12/2026

Retirés parce que plus aucune page ne s'en servait :

- les images de l'ancienne scène 3D (`public/site-3d/`) ;
- les anciennes voitures clients (`public/showcase/voitures/`) et les vidéos de démonstration ;
- les photos détourées des pages de connexion (`scroll-car-*`) ;
- les anciens fonds de cartes (`styles/garage-neon`, `hangar-industriel`, `parking-souterrain`,
  `piece-vide`) ;
- les captures `howitworks-*`, `marketing/*` et `features/kit-marketing.webp` ;
- l'ancien logo PNG.

Le logo est maintenant un SVG (`src/components/site/Logo.tsx`). L'histoire de la scène 3D se
trouve dans `docs/archive/`.

## Polices

Archivo (Google Fonts, Omnibus-Type), SIL Open Font License 1.1, chargée par `next/font`.
