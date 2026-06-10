import React, { useState } from 'react';
import { ingredientsList, products } from '../data/products';
import { DailyLog, Ingredient } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  GlassWater, 
  Trash2, 
  Plus, 
  Flame, 
  Droplet, 
  Dumbbell, 
  Calculator, 
  Check, 
  Sparkles,
  RefreshCw 
} from 'lucide-react';

interface RecipeCreatorProps {
  logs: DailyLog[];
  setLogs: React.Dispatch<React.SetStateAction<DailyLog[]>>;
  setActiveTab: (tab: string) => void;
}

interface CustomItem {
  ingredient: Ingredient;
  qty: number; // multiplier of default Qty
}

export default function RecipeCreator({ logs, setLogs, setActiveTab }: RecipeCreatorProps) {
  // Current custom recipe ingredients state
  const [selectedIngredients, setSelectedIngredients] = useState<CustomItem[]>([
    { ingredient: ingredientsList[0], qty: 1 }, // 1 scoop of Nutri-Whey
    { ingredient: ingredientsList[2], qty: 2 }  // 200ml Almond milk
  ]);

  const [shaking, setShaking] = useState(false);
  const [logged, setLogged] = useState(false);
  const [recipeName, setRecipeName] = useState('My Muscle Shake');

  // Calculate dynamic totals
  let totalProtein = 0;
  let totalCalories = 0;
  let totalCarbs = 0;
  let totalFats = 0;

  selectedIngredients.forEach(item => {
    totalProtein += item.ingredient.protein * item.qty;
    totalCalories += item.ingredient.calories * item.qty;
    totalCarbs += item.ingredient.carbs * item.qty;
    totalFats += item.ingredient.fats * item.qty;
  });

  // Calculate liquid metrics
  const liquidMl = selectedIngredients
    .filter(item => item.ingredient.id === 'milk' || item.ingredient.id === 'almond-milk')
    .reduce((acc, curr) => acc + curr.qty * 100, 0);

  const totalGrams = selectedIngredients
    .filter(item => item.ingredient.id !== 'milk' && item.ingredient.id !== 'almond-milk')
    .reduce((acc, curr) => {
      let relativeWeight = 30; // standard multiplier
      if (curr.ingredient.id === 'oats') relativeWeight = 100;
      if (curr.ingredient.id === 'banana') relativeWeight = 120;
      if (curr.ingredient.id === 'peanut-butter') relativeWeight = 15;
      if (curr.ingredient.id === 'berries') relativeWeight = 100;
      if (curr.ingredient.id === 'chia') relativeWeight = 10;
      if (curr.ingredient.id === 'honey') relativeWeight = 7;
      return acc + curr.qty * relativeWeight;
    }, 0);

  const handleAddIngredient = (ing: Ingredient) => {
    // If already in list, increment qty
    const existingIdx = selectedIngredients.findIndex(item => item.ingredient.id === ing.id);
    if (existingIdx >= 0) {
      const updated = [...selectedIngredients];
      updated[existingIdx].qty += 1;
      setSelectedIngredients(updated);
    } else {
      setSelectedIngredients([...selectedIngredients, { ingredient: ing, qty: 1 }]);
    }
  };

  const handleRemoveIngredient = (itemId: string) => {
    setSelectedIngredients(selectedIngredients.filter(item => item.ingredient.id !== itemId));
  };

  const handleChangeQty = (itemId: string, increment: boolean) => {
    const updated = selectedIngredients.map(item => {
      if (item.ingredient.id === itemId) {
        const newQty = increment ? item.qty + 0.5 : Math.max(0.5, item.qty - 0.5);
        return { ...item, qty: newQty };
      }
      return item;
    });
    setSelectedIngredients(updated);
  };

  const handleResetRecipe = () => {
    setSelectedIngredients([
      { ingredient: ingredientsList[0], qty: 1 },
      { ingredient: ingredientsList[2], qty: 2 }
    ]);
    setRecipeName('My Muscle Shake');
  };

  // Perform mixing animation and log to storage
  const handleMixAndLog = () => {
    setShaking(true);
    setTimeout(() => {
      setShaking(false);
      const todayStr = new Date().toISOString().split('T')[0];

      const newItem = {
        id: Math.random().toString(36).substr(2, 9),
        time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        name: `Gourmet Shaker: ${recipeName}`,
        proteinGrams: Number(totalProtein.toFixed(1)),
        calories: Math.round(totalCalories)
      };

      const updatedLogs = logs.map(l => {
        if (l.date === todayStr) {
          return {
            ...l,
            proteinGrams: Number((l.proteinGrams + totalProtein).toFixed(1)),
            calories: l.calories + Math.round(totalCalories),
            waterMl: l.waterMl + liquidMl, // log structural fluid too
            items: [newItem, ...l.items]
          };
        }
        return l;
      });

      if (!logs.some(l => l.date === todayStr)) {
        updatedLogs.push({
          id: todayStr,
          date: todayStr,
          proteinGrams: Number(totalProtein.toFixed(1)),
          calories: Math.round(totalCalories),
          waterMl: liquidMl,
          activityMinutes: 0,
          items: [newItem]
        });
      }

      setLogs(updatedLogs);
      setLogged(true);
      setTimeout(() => setLogged(false), 3000);
    }, 1800);
  };

  // Height multiplier for shaker animation fluid level
  const fillPct = Math.min(100, Math.max(20, (selectedIngredients.length / 5) * 100));

  return (
    <div className="space-y-8" id="recipe-tab">
      <div>
        <h1 className="text-2xl font-bold font-sans text-[#201b11] tracking-tight">
          Laboratoire de Shakers Personnalisés
        </h1>
        <p className="text-[#827660] text-sm mt-1">
          Composez votre formule gourmande, ajustez les volumes d'ingrédients à la précision près et suivez en temps réel la distribution des macros macronutrionnelles.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Shaker Interactive Sandbox */}
        <div className="lg:col-span-8 bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-6">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between border-b border-gray-50 pb-4">
            <div className="w-full sm:w-auto">
              <label className="text-[10px] text-gray-400 font-bold uppercase tracking-widest block">Intitulé de la Recette</label>
              <input 
                type="text" 
                value={recipeName} 
                onChange={e => setRecipeName(e.target.value)}
                className="text-lg font-bold text-[#201b11] focus:outline-none focus:border-b-2 focus:border-[#43A047] py-0.5 bg-transparent"
              />
            </div>
            <button 
              onClick={handleResetRecipe}
              className="text-xs text-[#827660] hover:text-[#201b11] flex items-center gap-1 font-semibold"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Réinitialiser
            </button>
          </div>

          {/* Sub Sandbox grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* INGREDIENTS LIST SELECTION (left 7 cols) */}
            <div className="md:col-span-7 space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">Ajouter des Ingrédients</h3>
              
              <div className="grid grid-cols-2 gap-2.5">
                {ingredientsList.map(ing => {
                  const isInRecipe = selectedIngredients.some(item => item.ingredient.id === ing.id);
                  return (
                    <button
                      key={ing.id}
                      onClick={() => handleAddIngredient(ing)}
                      className={`text-left p-2.5 border rounded-lg flex flex-col justify-between hover:border-[#43A047]/50 hover:bg-gray-50/50 transition duration-150 relative ${
                        isInRecipe ? 'border-[#43A047]/30 bg-[#f0fcf0]/15' : 'border-gray-200 bg-white'
                      }`}
                    >
                      <div>
                        <span className="text-xs font-bold text-[#201b11] block leading-tight">{ing.name}</span>
                        <span className="text-[10px] text-gray-400 mt-1 block">Unité: {ing.unit}</span>
                      </div>
                      <div className="flex items-center justify-between mt-3 w-full">
                        <span className="text-[11px] font-black text-[#43A047]">+{ing.protein}g P</span>
                        <span className="text-[10px] text-gray-400">{ing.calories} Cal</span>
                      </div>
                      {isInRecipe && (
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#43A047]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* PRESENT INGREDIENTS MULTIPLIERS (right 5 cols) */}
            <div className="md:col-span-5 bg-gray-50 rounded-xl p-4 space-y-4">
              <h3 className="text-sm font-bold text-[#201b11]">Contenu du Shaker</h3>
              
              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {selectedIngredients.length === 0 ? (
                  <div className="text-center py-12 text-xs text-gray-400">
                    Le shaker est vide. Cliquez sur des ingrédients pour les verser !
                  </div>
                ) : (
                  selectedIngredients.map(item => (
                    <div 
                      key={item.ingredient.id} 
                      className="bg-white p-2.5 rounded-lg border border-gray-100 flex items-center justify-between gap-2.5 shadow-xs"
                    >
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-[#201b11] block truncate">{item.ingredient.name}</span>
                        <span className="text-[10px] text-gray-400">
                          Qty: {(item.qty)} x {item.ingredient.unit}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-1.5 bg-gray-50 rounded px-1.5 py-0.5 border border-gray-100 shrink-0">
                        <button 
                          onClick={() => handleChangeQty(item.ingredient.id, false)}
                          className="w-5 h-5 font-bold text-xs text-gray-500 hover:text-black hover:bg-gray-200 rounded flex items-center justify-center transition"
                        >
                          -
                        </button>
                        <span className="text-xs font-bold w-6 text-center">{item.qty}</span>
                        <button 
                          onClick={() => handleChangeQty(item.ingredient.id, true)}
                          className="w-5 h-5 font-bold text-xs text-gray-500 hover:text-black hover:bg-gray-200 rounded flex items-center justify-center transition"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => handleRemoveIngredient(item.ingredient.id)}
                        className="text-gray-400 hover:text-red-500 transition p-1"
                        title="Retirer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Shaker liquid and powder weight total previews */}
              {selectedIngredients.length > 0 && (
                <div className="pt-2 text-[11px] text-gray-400 space-y-1 font-medium">
                  {liquidMl > 0 && <div className="flex justify-between"><span>Base Liquide :</span><span className="font-semibold text-black">{liquidMl} ml</span></div>}
                  {totalGrams > 0 && <div className="flex justify-between"><span>Extra Solides :</span><span className="font-semibold text-black">~{totalGrams.toFixed(0)}g</span></div>}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Shaker Interactive Tube Visual & Calculated Metrics */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* INTERACTIVE ANIMATED SHAKER JAR CARD */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6 flex flex-col items-center">
            
            <div className="relative w-44 h-64 bg-gray-100 border-4 border-[#201b11] rounded-b-3xl rounded-t-[40px] overflow-hidden shadow-inner flex items-end">
              {/* Shaker Grid Cap visual */}
              <div className="absolute top-0 left-0 right-0 h-8 bg-[#201b11] text-white flex items-center justify-center text-[10px] font-bold tracking-widest uppercase">
                Nutri-Base
              </div>

              {/* MEASUREMENT TICK LINES */}
              <div className="absolute left-3 top-10 bottom-4 flex flex-col justify-between text-[8px] text-gray-500 font-mono select-none pointer-events-none z-10">
                <span>- MAX</span>
                <span>- 700ml</span>
                <span>- 500ml</span>
                <span>- 300ml</span>
                <span>- MIN</span>
              </div>

              {/* LIQUID SHADER EFFECT ACCORDING TO FILL LEVEL */}
              <motion.div 
                className="w-full bg-gradient-to-t from-[#FFC107] to-[#43A047] opacity-80"
                initial={{ height: '30%' }}
                animate={{ 
                  height: `${fillPct}%`,
                  y: shaking ? [0, -25, 25, -15, 15, 0] : 0
                }}
                transition={{ 
                  height: { duration: 0.5 },
                  y: shaking ? { repeat: Infinity, duration: 0.3 } : { duration: 0.2 } 
                }}
                style={{ originY: 1 }}
              >
                {/* Visual froth bubbles on shaking */}
                {shaking && (
                  <div className="absolute inset-x-0 top-0 h-4 bg-white/30 animate-pulse blur-xs" />
                )}
              </motion.div>
            </div>

            {/* Shaker state controls */}
            <button
              onClick={handleMixAndLog}
              disabled={selectedIngredients.length === 0 || shaking || logged}
              className={`w-full mt-6 h-12 font-bold text-sm rounded-lg flex items-center justify-center gap-2 transition duration-200 ${
                logged
                  ? 'bg-[#43A047] text-white'
                  : shaking
                    ? 'bg-amber-100 border border-amber-300 text-[#785900] shadow-none'
                    : 'bg-[#201b11] hover:bg-[#363024] text-white shadow-md'
              }`}
            >
              {logged ? (
                <>✔️ Shaker mixé et enregistré !</>
              ) : shaking ? (
                <>
                  <div className="w-4 h-4 border-2 border-[#785900] border-t-transparent rounded-full animate-spin" />
                  Mélange moléculaire en cours...
                </>
              ) : (
                <>
                  <GlassWater className="h-4 w-4 text-[#FFC107]" />
                  Mixer & Boire ce Shaker
                </>
              )}
            </button>
          </div>

          {/* TOTAL CALCULATED MACROS CARD */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-4">
            <h3 className="text-base font-bold text-[#201b11] flex items-center gap-1.5">
              <Calculator className="h-5 w-5 text-[#43A047]" />
              Rapport d'Azote Estimé
            </h3>

            <div className="grid grid-cols-2 gap-3 pb-4 border-b border-gray-50">
              <div className="bg-gray-50 p-3 rounded-lg text-center">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wide block">Protéine</span>
                <span className="text-xl font-black text-[#43A047]">{totalProtein.toFixed(1)}g</span>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg text-center">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wide block">Calories</span>
                <span className="text-xl font-black text-black">{Math.round(totalCalories)} kcal</span>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between items-center text-gray-500">
                <span className="font-medium">Glucides (carbohydrates) :</span>
                <span className="font-bold text-[#201b11]">{totalCarbs.toFixed(1)}g</span>
              </div>
              <div className="flex justify-between items-center text-gray-500">
                <span className="font-medium">Matières grasses (lipides) :</span>
                <span className="font-bold text-[#201b11]">{totalFats.toFixed(1)}g</span>
              </div>
              <div className="pt-2 border-t border-gray-100 text-[10px] text-gray-400 leading-normal flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-[#FFC107] shrink-0" />
                <span>
                  Ce shaker apporte un équilibre optimal pour déclencher la synthèse des protéines myofibrillaires en saturant le pool intracellulaire d'acides aminés.
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
