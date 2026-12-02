// ==========================================================
// CATALOGUE — 3 pôles, chaque gâteau décrit par ses couches.
// Les produits ci-dessous sont des EXEMPLES à remplacer par
// la vraie gamme Moustache Pastry.
//
// layers : de BAS en HAUT
//   h     : épaisseur relative de la couche (≈ 1 = hauteur totale d'un entremets)
//   gloss : true = finition brillante (glaçage miroir, nappage)
// shape  : 'round' (découpe en parts triangulaires) | 'bar' (découpe en tranches)
// ==========================================================

export const poles = [
  {
    slug: 'classique',
    index: '01',
    name: 'Classique',
    tagline: 'Les grands classiques de la pâtisserie française.',
    accent: '#D4877F',
    products: [
      {
        slug: 'fraisier',
        name: 'Fraisier',
        tagline: 'Fraises de saison, mousseline vanille.',
        format: 'Ø 20 cm · 8 parts',
        shape: 'round',
        slices: 8,
        layers: [
          { name: 'Génoise vanille', detail: 'Imbibée sirop vanille', color: '#E6C27E', h: 0.18 },
          { name: 'Mousseline & fraises', detail: 'Crème mousseline vanille, fraises entières', color: '#F2E2C4', h: 0.46 },
          { name: 'Génoise vanille', detail: 'Imbibée sirop fraise', color: '#E6C27E', h: 0.14 },
          { name: "Pâte d'amande", detail: 'Rose, abaissée finement', color: '#E9A3A6', h: 0.05 },
        ],
        topping: { color: '#C4283A', size: 0.13, count: 1, gloss: true },
      },
      {
        slug: 'foret-noire',
        name: 'Forêt-noire',
        tagline: 'Chocolat, chantilly et griottes.',
        format: 'Ø 20 cm · 8 parts',
        shape: 'round',
        slices: 8,
        layers: [
          { name: 'Biscuit chocolat', detail: 'Imbibé sirop kirsch', color: '#4A2A1E', h: 0.15 },
          { name: 'Chantilly kirsch', detail: 'Crème fraîche montée', color: '#F3EBDD', h: 0.2 },
          { name: 'Biscuit chocolat', detail: 'Imbibé sirop kirsch', color: '#4A2A1E', h: 0.15 },
          { name: 'Chantilly & griottes', detail: 'Griottes au sirop', color: '#E7D2C8', h: 0.22 },
          { name: 'Copeaux chocolat', detail: 'Chocolat noir 64 %', color: '#3A2016', h: 0.06 },
        ],
        topping: { color: '#6E0E1A', size: 0.11, count: 1, gloss: true },
      },
      {
        slug: 'tarte-citron',
        name: 'Tarte citron meringuée',
        tagline: 'Acidulée, croquante, aérienne.',
        format: 'Ø 22 cm · 8 parts',
        shape: 'round',
        slices: 8,
        layers: [
          { name: 'Pâte sucrée', detail: 'Pur beurre, amande', color: '#D9A55B', h: 0.1 },
          { name: 'Crème citron', detail: 'Citron jaune & vert', color: '#F2D04B', h: 0.26, gloss: true },
          { name: 'Meringue italienne', detail: 'Flambée minute', color: '#F4E6CC', h: 0.28 },
        ],
      },
      {
        slug: 'opera',
        name: 'Opéra',
        tagline: 'Café, chocolat, biscuit joconde.',
        format: 'Cadre 30 × 10 cm · 10 parts',
        shape: 'bar',
        slices: 10,
        layers: [
          { name: 'Biscuit joconde', detail: 'Imbibé sirop café', color: '#B88A55', h: 0.08 },
          { name: 'Crème au beurre café', detail: 'Café arabica', color: '#A47551', h: 0.07 },
          { name: 'Biscuit joconde', detail: 'Imbibé sirop café', color: '#B88A55', h: 0.08 },
          { name: 'Ganache chocolat', detail: 'Chocolat noir 70 %', color: '#3E2116', h: 0.07 },
          { name: 'Biscuit joconde', detail: 'Imbibé sirop café', color: '#B88A55', h: 0.08 },
          { name: 'Crème au beurre café', detail: 'Café arabica', color: '#A47551', h: 0.07 },
          { name: 'Glaçage opéra', detail: 'Chocolat brillant', color: '#2A1610', h: 0.035, gloss: true },
        ],
      },
    ],
  },
  {
    slug: 'premium',
    index: '02',
    name: 'Premium',
    tagline: 'Entremets de création, matières d’exception.',
    accent: '#C49A6C',
    products: [
      {
        slug: 'grand-cru',
        name: 'Grand Cru 70 %',
        tagline: 'Chocolat noir intense, praliné noisette.',
        format: 'Ø 18 cm · 8 parts',
        shape: 'round',
        slices: 8,
        layers: [
          { name: 'Dacquoise noisette', detail: 'Noisettes du Piémont', color: '#9C6B3E', h: 0.12 },
          { name: 'Croustillant praliné', detail: 'Feuillantine, praliné 60 %', color: '#B07A3E', h: 0.06 },
          { name: 'Crémeux chocolat', detail: 'Grand cru 70 %', color: '#5A3020', h: 0.12 },
          { name: 'Mousse chocolat noir', detail: 'Grand cru 70 %', color: '#4A2618', h: 0.42 },
          { name: 'Glaçage miroir', detail: 'Cacao', color: '#2B140C', h: 0.035, gloss: true },
        ],
        topping: { color: '#D4AF37', size: 0.07, count: 1, gloss: true },
      },
      {
        slug: 'vanille-caramel-pecan',
        name: 'Vanille · Caramel · Pécan',
        tagline: 'Vanille de Madagascar, caramel coulant.',
        format: 'Ø 18 cm · 8 parts',
        shape: 'round',
        slices: 8,
        layers: [
          { name: 'Sablé breton', detail: 'Beurre AOP, fleur de sel', color: '#D6A867', h: 0.1 },
          { name: 'Praliné pécan', detail: 'Pécans torréfiées', color: '#A86B35', h: 0.06 },
          { name: 'Caramel coulant', detail: 'Caramel au beurre salé', color: '#C77C2E', h: 0.08, gloss: true },
          { name: 'Mousse vanille', detail: 'Vanille de Madagascar', color: '#F3E6CC', h: 0.42 },
          { name: 'Velours blanc', detail: 'Finition pistolet', color: '#F6EFE4', h: 0.03 },
        ],
        topping: { color: '#8A4F24', size: 0.09, count: 1 },
      },
      {
        slug: 'mangue-passion-coco',
        name: 'Mangue · Passion · Coco',
        tagline: 'Exotique, frais, lumineux.',
        format: 'Ø 18 cm · 8 parts',
        shape: 'round',
        slices: 8,
        layers: [
          { name: 'Biscuit coco', detail: 'Noix de coco râpée', color: '#EFE3C8', h: 0.12 },
          { name: 'Insert mangue-passion', detail: 'Purée de fruits', color: '#F2A93B', h: 0.12, gloss: true },
          { name: 'Mousse coco', detail: 'Lait de coco', color: '#FAF5EA', h: 0.4 },
          { name: 'Glaçage passion', detail: 'Miroir fruit', color: '#F6C445', h: 0.035, gloss: true },
        ],
      },
      {
        slug: 'framboise-pistache',
        name: 'Framboise · Pistache',
        tagline: 'Pistache de Sicile, framboise acidulée.',
        format: 'Cadre 30 × 10 cm · 10 parts',
        shape: 'bar',
        slices: 10,
        layers: [
          { name: 'Biscuit pistache', detail: 'Pistache de Sicile', color: '#9DB36A', h: 0.12 },
          { name: 'Compotée framboise', detail: 'Framboises entières', color: '#B32F45', h: 0.1, gloss: true },
          { name: 'Mousse pistache', detail: 'Pâte de pistache pure', color: '#C9D69A', h: 0.36 },
          { name: 'Glaçage framboise', detail: 'Miroir fruit rouge', color: '#C22F45', h: 0.035, gloss: true },
        ],
      },
    ],
  },
  {
    slug: 'biscuiterie',
    index: '03',
    name: 'Biscuiterie',
    tagline: 'Sablés, financiers et biscuits de comptoir.',
    accent: '#E2B47E',
    products: [
      {
        slug: 'sable-breton',
        name: 'Sablé breton',
        tagline: 'Beurre AOP, fleur de sel de Guérande.',
        format: 'Ø 8 cm · à l’unité',
        shape: 'round',
        slices: 6,
        layers: [
          { name: 'Pâte sablée', detail: 'Beurre AOP, fleur de sel', color: '#D9A15A', h: 0.24 },
          { name: 'Dorure', detail: 'Jaune d’œuf, rainurée', color: '#B5712F', h: 0.025, gloss: true },
        ],
      },
      {
        slug: 'sable-framboise',
        name: 'Sablé framboise',
        tagline: 'Deux sablés, confiture maison.',
        format: 'Ø 7 cm · à l’unité',
        shape: 'round',
        slices: 6,
        layers: [
          { name: 'Sablé vanille', detail: 'Pur beurre', color: '#E2B571', h: 0.1 },
          { name: 'Confiture framboise', detail: 'Framboises & pépins', color: '#A3283A', h: 0.05, gloss: true },
          { name: 'Sablé vanille', detail: 'Pur beurre', color: '#E2B571', h: 0.1 },
          { name: 'Sucre glace', detail: 'Saupoudré', color: '#F7F2EA', h: 0.012 },
        ],
      },
      {
        slug: 'financier',
        name: 'Financier noisette',
        tagline: 'Beurre noisette, moelleux à cœur.',
        format: 'Barre 30 cm · 12 parts',
        shape: 'bar',
        slices: 12,
        layers: [
          { name: 'Appareil financier', detail: 'Poudre de noisette, beurre noisette', color: '#C98E4E', h: 0.28 },
          { name: 'Croûte dorée', detail: 'Caramélisée au four', color: '#9E6330', h: 0.03 },
        ],
      },
      {
        slug: 'cookie',
        name: 'Cookie chocolat',
        tagline: 'Croustillant dehors, fondant dedans.',
        format: 'Ø 10 cm · à l’unité',
        shape: 'round',
        slices: 6,
        layers: [
          { name: 'Pâte cookie', detail: 'Cassonade, beurre noisette', color: '#C9944F', h: 0.2 },
          { name: 'Dessus craquelé', detail: 'Fleur de sel', color: '#B07A3B', h: 0.03 },
        ],
        topping: { color: '#3A1F14', size: 0.12, count: 2 },
      },
    ],
  },
];
