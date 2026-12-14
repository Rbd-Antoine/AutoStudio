# Direction artistique : « Clair, photos en vedette »

Refonte du 13/12/2026. Elle remplace la scène WebGL « Le studio », dont le défilement piloté
par le scroll donnait l'impression d'un site cassé. Le décor et l'histoire de cette scène sont
consignés dans `docs/archive/`.

## Principe

Le site vend une image : la photo de parc d'un garagiste devenue photo de showroom. Les photos
avant/après sont donc le sujet de chaque section. Tout le reste reste discret : un fond blanc,
une seule famille de caractères, un seul accent. Les galeries de voitures sont posées sur des
bandes sombres, comme dans un showroom de nuit.

Références lues le 13/12 (Spyne, Automora, Autobackgrounding) :

- avant/après dès le haut de page ;
- « essai gratuit, sans carte bancaire » répété ;
- prix visibles ;
- FAQ d'objections.

Leurs chiffres non sourcés et leurs logos clients ne sont pas repris.

## Palette

| Rôle | Valeur | Usage |
|---|---|---|
| Encre | `#1B1E22` | texte, boutons sombres, carte de fin des vidéos par défaut |
| Blanc | `#FFFFFF` | fond des pages |
| Atelier | `#F2F3F5` | bandes claires alternées (problèmes, lot, FAQ) |
| Showroom | `#17191D` (`#202329`, filets `#2E3238`) | bandes sombres des galeries, appel final |
| **Ambre** (accent unique) | `#F2A93B` | boutons principaux (texte encre, contraste 8,9:1), barre de section, focus |
| Liens ambre | `#7A4505`, survol `#9A5806` | liens sur fond blanc (contraste AA) |
| Gris texte | `#4A4F57`, `#5B616B` | textes secondaires |
| Filets | `#E3E5E8` | bordures |

Jamais de texte blanc sur `#F2A93B`. L'application garde l'ambre foncé `#B86A0A`
(`accent-500`) pour ses boutons à texte blanc.

## Typographie

- **Une seule famille : Archivo** (variable, `src/lib/fonts.ts`). Elle est utilisée en deux
  largeurs.
  - **Titres** : classe `.font-display`, largeur 78 %, graisse 800, interlignage 0,98. Ils sont en
    casse phrase et finissent par un point.
  - **Texte courant** : largeur normale, graisses 400 à 600.
- Le `SectionHeading` place la taille avant l'interlignage. Dans l'autre ordre, tailwind-merge
  supprime l'interlignage.
- Typographie française : `fr()` (`src/lib/typo.ts`) insère l'espace insécable avant
  `? ! : ; »` et après `«`. Elle s'applique aux titres, aux paragraphes des sections, à la FAQ
  et aux articles.
- Pas d'étiquette en capitales au-dessus des titres : la barre ambre `.light-bar` marque les
  sections.

## Mise en page

- Conteneur `.page-container` : 1240 px au plus, marges `clamp(16px, 4vw, 40px)`.
- Texte aligné à gauche, colonnes de moins de 80 caractères.
- En-tête unique collant (`SiteHeader`), haut de 64 px (`--header-h`). Les ancres tombent sous
  l'en-tête grâce à `scroll-margin-top`. Le bouton « Essai gratuit » est toujours visible.
- Scroll natif. Le défilement doux sert seulement aux ancres, et il est coupé en
  `prefers-reduced-motion`.
- Boutons `.btn` hauts d'au moins 44 px. Sur mobile, `.hit-area` agrandit les petits liens.

## Animation

Il n'y a pas d'animation d'entrée sur les sections. Un seul mouvement automatique : le curseur
avant/après de l'accueil fait un aller-retour de 1,8 s, une fois, une demi-seconde après être
devenu visible (`sweep` de `BeforeAfter`), pour montrer qu'il se tire. Il s'arrête dès que le
visiteur y touche et il est coupé en `prefers-reduced-motion`. Le reste du mouvement répond à
une action du visiteur : le curseur, le changement de décor ou l'ouverture d'une question de la
FAQ. Les transitions d'interface durent 160 ms (`cubic-bezier(.2,.7,.2,1)`).

## Images

- Chaque image de voiture est un vrai rendu AutoStudio, fait avec le prompt et le modèle du
  produit (`scripts/marketing/render.ts`). Un rendu n'est retenu que si la voiture n'a pas bougé
  (`compare_assets.py`). Origine de chaque fichier : ASSETS.md.
- Les photos « avant » sont des exemples générés : des voitures sans marque ni plaque lisible.
  Les pages le disent (`EXAMPLES_NOTE`).
- Formats : `webp` en 1000 et 2000 px, avec `srcSet`. Vignettes en 240 px.

## Interdits

- Chiffres non sourcés, logos clients, compteurs et avis inventés. Les avis viennent seulement
  de `getPublicTestimonials` (avis réels approuvés).
- Promesses invérifiables :
  - « hébergé en France » ;
  - « Conçu en France » (l'éditeur est au Portugal) ;
  - délais de réponse ;
  - « le plus choisi » ;
  - « HT » ;
  - durée de promotion inventée.
- Textes et dégradés violets, glassmorphism, halos, grain, emojis, étincelles « IA ».
- Animations d'apparition à chaque section, sections collantes géantes.
- Plus d'un accent de couleur à l'écran.
