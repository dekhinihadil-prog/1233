export interface Product {
  id: string;
  name: string;
  tagline: string;
  proteinPercent: number;
  proteinPerServe: number;
  servingSize: number; // in grams
  caloriesPerServe: number;
  fatsPerServe: number;
  carbsPerServe: number;
  tags: string[];
  description: string;
  image: string;
  flavors: string[];
  aminoAcids: {
    leucine: number; // in mg
    isoleucine: number; // in mg
    valine: number; // in mg
    glutamine: number; // in mg
  };
  directions: string;
}

export interface Ingredient {
  id: string;
  name: string;
  protein: number; // per unit/g
  calories: number;
  carbs: number;
  fats: number;
  unit: string;
  defaultQty: number;
}

export interface DailyLog {
  id: string;
  date: string; // ISO string YYYY-MM-DD
  proteinGrams: number;
  calories: number;
  waterMl: number;
  activityMinutes: number;
  items: Array<{
    id: string;
    time: string; // HH:MM
    name: string;
    proteinGrams: number;
    calories: number;
  }>;
}

export interface Profile {
  weightKg: number;
  heightCm: number;
  age: number;
  gender: 'homme' | 'femme' | 'autre';
  activityLevel: 'sedentaire' | 'modere' | 'intense' | 'extreme';
  dailyProteinGoal: number; // calculated or custom
  fitnessGoal: 'gain_muscle' | 'perte_poids' | 'endurance' | 'sante_generale';
}
