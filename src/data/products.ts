import { Product } from '../types';

export const products: Product[] = [
  {
    id: 'isolate-90',
    name: 'Nutri-Whey Isolate',
    tagline: 'Isolat de Whey Microfiltré Ultra-Pur',
    proteinPercent: 90,
    proteinPerServe: 27,
    servingSize: 30,
    caloriesPerServe: 110,
    fatsPerServe: 0.5,
    carbsPerServe: 0.8,
    tags: ['Isolat Pur', 'Zéro Lactose', 'Absorption Express'],
    description: 'Filtré à froid par flux croisés (CFM) pour préserver toutes les microfractions bioactives. L\'isolat ultime pour sculpter votre masse musculaire sèche sans graisse ni sucre résiduel.',
    image: '/src/assets/images/nutri_whey_isolate_1781087900076.png',
    flavors: ['Chocolat Double', 'Vanille Pure', 'Fraise Sauvage', 'Caramel Salé'],
    aminoAcids: {
      leucine: 3100,
      isoleucine: 1650,
      valine: 1550,
      glutamine: 4800
    },
    directions: 'Mélanger 1 scoop (30g) avec 250ml d\'eau froide ou de lait d\'amande. Consommer dans les 30 minutes suivant l\'entraînement ou le matin à jeun.'
  },
  {
    id: 'performance-blend',
    name: 'Nutri-Whey Blend',
    tagline: 'Formule Active Jour & Croissance',
    proteinPercent: 78,
    proteinPerServe: 24,
    servingSize: 31,
    caloriesPerServe: 124,
    fatsPerServe: 1.5,
    carbsPerServe: 2.1,
    tags: ['Formule Jour', 'Anabolisme Continu', 'Crémeux Intense'],
    description: 'Une synergie parfaite d\'isolat ultra-rapide et de concentré riche en immunoglobulines. Offre une diffusion séquencée d\'acides aminés pour stimuler durablement la synthèse protéique.',
    image: 'https://images.unsplash.com/photo-1579758629938-03607ccdbaba?q=80&w=600&auto=format&fit=crop',
    flavors: ['Chocolat Belge', 'Crème Glacée Vanille', 'Banane Douce'],
    aminoAcids: {
      leucine: 2650,
      isoleucine: 1420,
      valine: 1380,
      glutamine: 4100
    },
    directions: 'Mélanger 1 scoop (31g) avec 300ml de lait demi-écrémé ou d\'eau. Idéal en collation entre les repas principaux ou juste après l\'effort.'
  },
  {
    id: 'hydro-recovery',
    name: 'Nutri-Whey Hydrolyzed',
    tagline: ' peptides de Whey Pré-digérés pour Récupération Clinique',
    proteinPercent: 88,
    proteinPerServe: 26,
    servingSize: 30,
    caloriesPerServe: 108,
    fatsPerServe: 0.3,
    carbsPerServe: 0.5,
    tags: ['Hydrolysé', 'Zéro Ballonnement', 'Assimilation Instatannée'],
    description: 'Soumises à un traitement enzymatique doux qui fragmente les protéines en di- et tri-peptides absorbables immédiatement. Idéal pour interrompre instantanément le catabolisme après un stress intense.',
    image: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?q=80&w=600&auto=format&fit=crop',
    flavors: ['Fraise Rafraîchissante', 'Pêche Passion', 'Neutre Scientifique'],
    aminoAcids: {
      leucine: 3350,
      isoleucine: 1780,
      valine: 1690,
      glutamine: 5200
    },
    directions: 'Dissoudre 1 scoop (30g) dans 250ml d\'eau fraîche. À boire immédiatement durant la "fenêtre anabolique" post-effort.'
  },
  {
    id: 'micellar-casein',
    name: 'Nutri-Whey Night Casein',
    tagline: 'Caséine Micellaire Premium Anti-Catabolique',
    proteinPercent: 82,
    proteinPerServe: 25,
    servingSize: 31,
    caloriesPerServe: 115,
    fatsPerServe: 0.7,
    carbsPerServe: 1.2,
    tags: ['Libération Lente', 'Protection Nocturne', 'Effet Satiété'],
    description: 'Protéine de lait microfiltrée à diffusion lente formant un gel gastrique régulier. Délivre des acides aminés essentiels de manière continue pendant 7 à 8 heures durant votre sommeil profond.',
    image: 'https://images.unsplash.com/photo-1546483875-12dc9cecf9f3?q=80&w=600&auto=format&fit=crop',
    flavors: ['Chocolat Noir Intense', 'Vanille Bourbon', 'Cookies & Cream'],
    aminoAcids: {
      leucine: 2400,
      isoleucine: 1350,
      valine: 1400,
      glutamine: 4900
    },
    directions: 'Délayer 1 scoop (31g) dans 350ml de lait ou d\'eau pour obtenir un nectar onctueux. À déguster juste avant le coucher.'
  }
];

export const ingredientsList = [
  { id: 'whey-scoop', name: 'Scoop Nutri-Whey', protein: 25.0, calories: 115, carbs: 1.0, fats: 1.0, unit: 'scoop(s)', defaultQty: 1 },
  { id: 'milk', name: 'Lait demi-écrémé', protein: 3.4, calories: 47, carbs: 4.8, fats: 1.5, unit: '100ml', defaultQty: 2.5 },
  { id: 'almond-milk', name: 'Lait d\'Amande non sucré', protein: 0.4, calories: 13, carbs: 0.2, fats: 1.1, unit: '100ml', defaultQty: 2.5 },
  { id: 'oats', name: 'Flocons d\'Avoine fins', protein: 13.0, calories: 370, carbs: 59.0, fats: 7.0, unit: '100g', defaultQty: 0.5 },
  { id: 'banana', name: 'Banane mûre', protein: 1.2, calories: 95, carbs: 22.0, fats: 0.2, unit: 'pièce(s)', defaultQty: 1 },
  { id: 'peanut-butter', name: 'Beurre de Cacahuètes pur', protein: 25.0, calories: 590, carbs: 16.0, fats: 50.0, unit: 'cuillère(s) à soupe (15g)', defaultQty: 1 },
  { id: 'berries', name: 'Baies & Myrtilles fraîches', protein: 0.7, calories: 40, carbs: 8.0, fats: 0.3, unit: '100g', defaultQty: 0.5 },
  { id: 'chia', name: 'Graines de Chia bio', protein: 17.0, calories: 486, carbs: 42.0, fats: 31.0, unit: 'cuillère(s) à soupe (10g)', defaultQty: 1 },
  { id: 'honey', name: 'Miel de fleurs bio', protein: 0.3, calories: 304, carbs: 82.0, fats: 0.0, unit: 'cuillère(s) à café (7g)', defaultQty: 1 }
];
