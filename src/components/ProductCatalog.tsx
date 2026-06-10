import React, { useState } from 'react';
import { products } from '../data/products';
import { Product, DailyLog } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, 
  Dumbbell, 
  ChevronRight, 
  CheckCircle, 
  Info, 
  Flame, 
  Zap, 
  Clock, 
  Sparkles,
  Plus 
} from 'lucide-react';

interface ProductCatalogProps {
  logs: DailyLog[];
  setLogs: React.Dispatch<React.SetStateAction<DailyLog[]>>;
  selectedProduct: Product | null;
  setSelectedProduct: (p: Product) => void;
  setActiveTab: (tab: string) => void;
}

export default function ProductCatalog({ logs, setLogs, selectedProduct, setSelectedProduct, setActiveTab }: ProductCatalogProps) {
  const [scoopQty, setScoopQty] = useState<number>(1);
  const [selectedFlavor, setSelectedFlavor] = useState<string>('');
  const [justAdded, setJustAdded] = useState<boolean>(false);

  // Set default selection
  React.useEffect(() => {
    if (!selectedProduct) {
      setSelectedProduct(products[0]);
    }
  }, [selectedProduct, setSelectedProduct]);

  React.useEffect(() => {
    if (selectedProduct) {
      setSelectedFlavor(selectedProduct.flavors[0]);
      setScoopQty(1);
    }
  }, [selectedProduct]);

  if (!selectedProduct) return null;

  // Track protein logged directly
  const handleLogServing = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const protValue = Number((selectedProduct.proteinPerServe * scoopQty).toFixed(1));
    const calValue = selectedProduct.caloriesPerServe * scoopQty;

    const newItem = {
      id: Math.random().toString(36).substr(2, 9),
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      name: `Collation Whey - ${selectedProduct.name} (${selectedFlavor})`,
      proteinGrams: protValue,
      calories: calValue
    };

    const updatedLogs = logs.map(l => {
      if (l.date === todayStr) {
        return {
          ...l,
          proteinGrams: Number((l.proteinGrams + protValue).toFixed(1)),
          calories: l.calories + calValue,
          items: [newItem, ...l.items]
        };
      }
      return l;
    });

    if (!logs.some(l => l.date === todayStr)) {
      updatedLogs.push({
        id: todayStr,
        date: todayStr,
        proteinGrams: protValue,
        calories: calValue,
        waterMl: 0,
        activityMinutes: 0,
        items: [newItem]
      });
    }

    setLogs(updatedLogs);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2500);
  };

  return (
    <div className="space-y-8" id="catalog-tab">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-sans text-[#201b11] tracking-tight">
            Système de Wheaton Clinique
          </h1>
          <p className="text-[#827660] text-sm font-medium mt-1">
            Formules optimisées biologiquement pour compléter votre équilibre azoté selon vos objectifs d'azote.
          </p>
        </div>
        <div className="flex gap-2">
          {products.map(p => (
            <button
              key={p.id}
              onClick={() => setSelectedProduct(p)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition duration-150 ${
                selectedProduct.id === p.id
                  ? 'bg-[#FFC107] text-[#201b11] shadow-xs'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-100'
              }`}
            >
              {p.name.replace('Nutri-Whey ', '')}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Main selected product description */}
        <div className="lg:col-span-7 bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-6">
          <div className="flex flex-col sm:flex-row gap-6">
            
            {/* Product image with zoom effect */}
            <div className="w-full sm:w-44 h-44 rounded-lg bg-gray-50 flex items-center justify-center p-2 relative overflow-hidden border border-gray-100 cursor-pointer group">
              <img 
                src={selectedProduct.image} 
                alt={selectedProduct.name} 
                className="max-h-full max-w-full object-contain rounded-md transition duration-300 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <span className="absolute top-2 left-2 bg-[#FFC107] text-[#201b11] text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded tracking-wide">
                Premium Grade
              </span>
            </div>

            <div className="flex-1 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {selectedProduct.tags.map(tag => (
                  <span key={tag} className="text-[10px] font-bold text-[#0c7521] bg-[#e8f5e9] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    {tag}
                  </span>
                ))}
              </div>
              <h2 className="text-xl font-bold text-[#201b11]">{selectedProduct.name}</h2>
              <p className="text-sm text-[#43A047] font-semibold tracking-wide italic">{selectedProduct.tagline}</p>
              <p className="text-xs text-gray-500 leading-relaxed">{selectedProduct.description}</p>
            </div>
          </div>

          {/* Configuration options (scoops, flavors) */}
          <div className="border-t border-gray-100 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Scoop quantity controller */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-[#201b11] uppercase tracking-wider">
                Dosage par Portion : {scoopQty} Scoop{scoopQty > 1 ? 's' : ''}
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setScoopQty(prev => Math.max(0.5, prev - 0.5))}
                  className="w-10 h-10 border border-gray-200 rounded-md bg-white hover:bg-gray-50 font-bold text-gray-600 text-lg flex items-center justify-center"
                >
                  -
                </button>
                <div className="flex-1 bg-gray-50 rounded-md h-10 flex items-center justify-center font-bold text-sm text-[#201b11]">
                  {(selectedProduct.servingSize * scoopQty).toFixed(0)}g poudre
                </div>
                <button
                  type="button"
                  onClick={() => setScoopQty(prev => Math.min(3, prev + 0.5))}
                  className="w-10 h-10 border border-gray-200 rounded-md bg-white hover:bg-gray-50 font-bold text-gray-600 text-lg flex items-center justify-center"
                >
                  +
                </button>
              </div>
              <span className="text-[10px] text-gray-400 font-medium block">
                Standard : {selectedProduct.servingSize}g par dosette. (Max recommandé: 3 scoops)
              </span>
            </div>

            {/* Flavor selection list */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-[#201b11] uppercase tracking-wider">
                Arôme Moléculaire
              </label>
              <div className="grid grid-cols-1 gap-2">
                {selectedProduct.flavors.map(flv => (
                  <label
                    key={flv}
                    onClick={() => setSelectedFlavor(flv)}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 border rounded-lg cursor-pointer text-xs font-semibold ${
                      selectedFlavor === flv
                        ? 'border-[#43A047] bg-[#f0fcf0] text-[#0c7521]'
                        : 'border-gray-200 hover:border-gray-300 bg-white text-gray-600'
                    }`}
                  >
                    <input
                      type="radio"
                      name="catalog-flavor"
                      checked={selectedFlavor === flv}
                      onChange={() => {}}
                      className="accent-[#43A047] hidden"
                    />
                    <CheckCircle className={`h-4 w-4 shrink-0 transition ${selectedFlavor === flv ? 'text-[#43A047] opacity-100' : 'text-gray-300'}`} />
                    <span>{flv}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Timing recommendation & directions */}
          <div className="bg-[#fff8f2] border border-[#d4c5ab] rounded-lg p-5 space-y-3">
            <span className="text-xs uppercase tracking-wider font-extrabold text-[#785900] block flex items-center gap-1.5">
              <Clock className="h-4 w-4" /> Instructions d'Utilisation Clinique
            </span>
            <p className="text-xs text-[#4f4632] leading-relaxed font-semibold">
              {selectedProduct.directions}
            </p>
          </div>

          {/* Quick Add and Action */}
          <div className="pt-4 flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleLogServing}
              disabled={justAdded}
              className={`flex-1 font-bold text-sm h-12 rounded-lg flex items-center justify-center gap-2 transition duration-200 shadow-xs ${
                justAdded 
                  ? 'bg-[#43A047] text-white cursor-default'
                  : 'bg-gradient-to-r from-[#FFC107] to-[#43A047] hover:brightness-105 text-white active:scale-98'
              }`}
            >
              {justAdded ? (
                <>✔️ Portions ajoutées au journal !</>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Enregistrer {(selectedProduct.proteinPerServe * scoopQty).toFixed(0)}g Protéines
                </>
              )}
            </button>
            <button
              onClick={() => setActiveTab('advisor')}
              className="px-5 h-12 bg-[#201b11] hover:bg-[#363024] text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition"
            >
              <Sparkles className="h-4 w-4 text-[#FFC107]" /> Demander Conseil
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Highly polished clinical health facts label */}
        <div className="lg:col-span-5 bg-white border-2 border-black p-5 font-sans relative shadow-sm max-w-sm mx-auto">
          {/* Scientific nutritional panel layout */}
          <div className="text-center border-b-[8px] border-black pb-1.5 mb-1.5">
            <h3 className="text-xl font-black uppercase tracking-tight text-black">Valeurs Nutritionnelles</h3>
            <span className="text-xs block font-bold mt-0.5">Analyses Certifiées de Nutrition Sportive</span>
          </div>

          <div className="text-xs border-b border-black pb-1 mb-1 font-semibold flex justify-between">
            <span>Portion mesurée : {scoopQty} dose(s)</span>
            <span>Approx. {(selectedProduct.servingSize * scoopQty).toFixed(0)}g</span>
          </div>

          <p className="text-[10px] text-gray-500 mb-1">Portion standard : 1 scoop (~{selectedProduct.servingSize}g)</p>

          <div className="border-b-[4px] border-black text-sm font-black py-1 mb-1.5 flex justify-between uppercase">
            <span>Teneur Énergétique</span>
            <span>{(selectedProduct.caloriesPerServe * scoopQty).toFixed(0)} Cal / {(selectedProduct.caloriesPerServe * scoopQty * 4.184).toFixed(0)} kJ</span>
          </div>

          {/* Main macronutrients standard tables */}
          <div className="space-y-1.5 text-xs border-b border-black pb-1.5 mb-1.5">
            <div className="flex justify-between items-center pb-1 border-b border-gray-100">
              <span className="font-bold flex items-center gap-1">
                Protéines Pures
                <span className="text-[10px] text-[#43A047] bg-[#f0fcf0] px-1.5 rounded-full">{(selectedProduct.proteinPercent)}%</span>
              </span>
              <span className="font-black text-black">{(selectedProduct.proteinPerServe * scoopQty).toFixed(1)} g</span>
            </div>
            <div className="flex justify-between items-center pb-1 border-b border-gray-100 pl-3 text-gray-600">
              <span>Glucides (carbs)</span>
              <span className="font-bold">{(selectedProduct.carbsPerServe * scoopQty).toFixed(1)} g</span>
            </div>
            <div className="flex justify-between items-center pb-1 border-b border-gray-100 pl-3 text-gray-600">
              <span>Matières Grasses (lipides)</span>
              <span className="font-bold">{(selectedProduct.fatsPerServe * scoopQty).toFixed(1)} g</span>
            </div>
          </div>

          {/* AMINO ACIDS SPECS HEADER */}
          <div className="border-b text-[10px] uppercase font-extrabold tracking-wider border-black pb-1 mb-1.5 flex items-center gap-1 text-[#006e1c]">
            <Zap className="h-3 w-3 text-[#FFC107]" /> Profil Acides Aminés Essentiels (BCAA)
          </div>

          <div className="space-y-1 text-xs mb-3 font-mono">
            <div className="flex justify-between pb-0.5 border-b border-dashed border-gray-200">
              <span className="font-semibold text-gray-700">L-Leucine (Anabolic Signal)</span>
              <span className="font-extrabold text-black">{(selectedProduct.aminoAcids.leucine * scoopQty).toLocaleString()} mg</span>
            </div>
            <div className="flex justify-between pb-0.5 border-b border-dashed border-gray-200">
              <span className="font-semibold text-gray-700">L-Isoleucine</span>
              <span className="font-extrabold text-black">{(selectedProduct.aminoAcids.isoleucine * scoopQty).toLocaleString()} mg</span>
            </div>
            <div className="flex justify-between pb-0.5 border-b border-dashed border-gray-200">
              <span className="font-semibold text-gray-700">L-Valine</span>
              <span className="font-extrabold text-black">{(selectedProduct.aminoAcids.valine * scoopQty).toLocaleString()} mg</span>
            </div>
            <div className="flex justify-between pb-0.5 border-b border-dashed border-gray-200">
              <span className="font-semibold text-gray-700">L-Glutamine (Anti-Catabolique)</span>
              <span className="font-extrabold text-black">{(selectedProduct.aminoAcids.glutamine * scoopQty).toLocaleString()} mg</span>
            </div>
          </div>

          {/* Total BCAA and info warning box */}
          <div className="bg-gray-50 border border-gray-200 p-2.5 rounded text-[10px] text-gray-500 leading-normal">
            <div className="flex justify-between font-bold text-[#201b11] mb-1">
              <span>BCAA Totaux :</span>
              <span>{(((selectedProduct.aminoAcids.leucine + selectedProduct.aminoAcids.isoleucine + selectedProduct.aminoAcids.valine) * scoopQty) / 1000).toFixed(1)} g</span>
            </div>
            L'apport combiné de L-Leucine, L-Isoleucine et L-Valine stimule le récepteur intracellulaire <strong className="text-black">mTORC1</strong> pour activer le catabolisme positif en déclenchant la synthèse anabolisante.
          </div>
        </div>

      </div>
    </div>
  );
}
