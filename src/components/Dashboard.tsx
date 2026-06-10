import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Dumbbell, 
  Scale, 
  Plus, 
  Trash2, 
  User, 
  Flame, 
  Droplet, 
  TrendingUp, 
  ChevronRight, 
  Award,
  Sparkles,
  Cloud,
  ArrowRight
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ReferenceLine 
} from 'recharts';
import { Profile, DailyLog } from '../types';
import { User as FirebaseUser } from 'firebase/auth';

interface DashboardProps {
  profile: Profile;
  setProfile: (p: Profile) => void;
  logs: DailyLog[];
  setLogs: React.Dispatch<React.SetStateAction<DailyLog[]>>;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user?: FirebaseUser | null;
  onAuthClick?: () => void;
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-[#201b11] text-white p-3.5 rounded-xl shadow-lg border border-amber-500/30 text-xs font-sans space-y-1">
        <p className="font-bold border-b border-white/10 pb-1 mb-1 text-amber-400">
          {data.dayLabelFull || data.dayLabel}
        </p>
        <p className="flex justify-between gap-4 font-medium">
          <span>Protéines:</span> 
          <span className="font-black text-[#43A047]">{data.protein} g</span>
        </p>
        <p className="flex justify-between gap-4 text-white/70">
          <span>Objectif:</span> 
          <span>{data.goal} g</span>
        </p>
        <p className="flex justify-between gap-4 text-white/70">
          <span>Énergie:</span> 
          <span>{data.calories} kcal</span>
        </p>
      </div>
    );
  }
  return null;
};

export default function Dashboard({ 
  profile, 
  setProfile, 
  logs, 
  setLogs, 
  activeTab, 
  setActiveTab,
  user,
  onAuthClick
}: DashboardProps) {
  const [weightInput, setWeightInput] = useState(profile.weightKg.toString());
  const [ageInput, setAgeInput] = useState(profile.age.toString());
  const [heightInput, setHeightInput] = useState(profile.heightCm.toString());
  const [customGoalInput, setCustomGoalInput] = useState(profile.dailyProteinGoal.toString());
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // New Log form states
  const [logName, setLogName] = useState('');
  const [logProtein, setLogProtein] = useState('25');
  const [logCalories, setLogCalories] = useState('120');

  // Load latest log or create one for today
  const todayStr = new Date().toISOString().split('T')[0];
  const currentLog = logs.find(l => l.date === todayStr) || {
    id: todayStr,
    date: todayStr,
    proteinGrams: 0,
    calories: 0,
    waterMl: 0,
    activityMinutes: 0,
    items: []
  };

  // Generate data for the last 7 days of protein intakes
  const getChartData = () => {
    const data = [];
    const locales = 'fr-FR';
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      
      const log = logs.find(l => l.date === dateStr);
      
      const weekday = d.toLocaleDateString(locales, { weekday: 'short' });
      const dayNum = d.toLocaleDateString(locales, { day: 'numeric' });
      const dayLabel = `${weekday} ${dayNum}`;
      const dayLabelFull = d.toLocaleDateString(locales, { weekday: 'long', day: 'numeric', month: 'long' });

      data.push({
        date: dateStr,
        dayLabel,
        dayLabelFull,
        protein: log ? log.proteinGrams : 0,
        goal: profile.dailyProteinGoal,
        calories: log ? log.calories : 0
      });
    }
    return data;
  };

  // Recalculate automatic protein targets safely
  // Active athletes need 1.6 to 2.2g per kg.
  const calculateAutoProtein = (weight: number, activity: string, goal: string) => {
    let multiplier = 1.2;
    if (activity === 'modere') multiplier = 1.6;
    if (activity === 'intense') multiplier = 2.0;
    if (activity === 'extreme') multiplier = 2.4;

    if (goal === 'gain_muscle') multiplier += 0.2;
    if (goal === 'perte_poids') multiplier += 0.1; // maintain dry muscle

    return Math.round(weight * multiplier);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(weightInput) || 70;
    const a = parseInt(ageInput) || 28;
    const h = parseInt(heightInput) || 175;
    
    let target = profile.dailyProteinGoal;
    // recalculate if changed weight/activity/goal
    const newAuto = calculateAutoProtein(w, profile.activityLevel, profile.fitnessGoal);
    target = newAuto;

    const newProfile: Profile = {
      ...profile,
      weightKg: w,
      age: a,
      heightCm: h,
      dailyProteinGoal: target
    };
    setProfile(newProfile);
    setIsEditingProfile(false);
  };

  const updateProfileField = <K extends keyof Profile>(field: K, value: Profile[K]) => {
    const updated = { ...profile, [field]: value };
    if (field === 'activityLevel' || field === 'fitnessGoal' || field === 'weightKg') {
      updated.dailyProteinGoal = calculateAutoProtein(
        updated.weightKg,
        updated.activityLevel,
        updated.fitnessGoal
      );
    }
    setProfile(updated);
    if (field === 'dailyProteinGoal') {
      setCustomGoalInput(value.toString());
    }
  };

  const handleAddLogItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logName.trim()) return;

    const prot = parseFloat(logProtein) || 0;
    const cal = parseFloat(logCalories) || 0;

    const newItem = {
      id: Math.random().toString(36).substr(2, 9),
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      name: logName,
      proteinGrams: prot,
      calories: cal
    };

    const updatedLogs = logs.map(l => {
      if (l.date === todayStr) {
        return {
          ...l,
          proteinGrams: Number((l.proteinGrams + prot).toFixed(1)),
          calories: l.calories + cal,
          items: [newItem, ...l.items]
        };
      }
      return l;
    });

    // If today's log doesn't exist yet
    if (!logs.some(l => l.date === todayStr)) {
      updatedLogs.push({
        id: todayStr,
        date: todayStr,
        proteinGrams: prot,
        calories: cal,
        waterMl: 0,
        activityMinutes: 0,
        items: [newItem]
      });
    }

    setLogs(updatedLogs);
    setLogName('');
    setLogProtein('25');
    setLogCalories('120');
  };

  const handleDeleteItem = (itemId: string) => {
    const updatedLogs = logs.map(l => {
      if (l.date === todayStr) {
        const item = l.items.find(i => i.id === itemId);
        if (item) {
          return {
            ...l,
            proteinGrams: Math.max(0, Number((l.proteinGrams - item.proteinGrams).toFixed(1))),
            calories: Math.max(0, l.calories - item.calories),
            items: l.items.filter(i => i.id !== itemId)
          };
        }
      }
      return l;
    });
    setLogs(updatedLogs);
  };

  const handleAdjustMetric = (metric: 'water' | 'activity', amount: number) => {
    const updatedLogs = [...logs];
    const logIdx = updatedLogs.findIndex(l => l.date === todayStr);

    if (logIdx >= 0) {
      if (metric === 'water') {
        updatedLogs[logIdx] = {
          ...updatedLogs[logIdx],
          waterMl: Math.max(0, updatedLogs[logIdx].waterMl + amount)
        };
      } else {
        updatedLogs[logIdx] = {
          ...updatedLogs[logIdx],
          activityMinutes: Math.max(0, updatedLogs[logIdx].activityMinutes + amount)
        };
      }
      setLogs(updatedLogs);
    } else {
      const newLog: DailyLog = {
        id: todayStr,
        date: todayStr,
        proteinGrams: 0,
        calories: 0,
        waterMl: metric === 'water' ? Math.max(0, amount) : 0,
        activityMinutes: metric === 'activity' ? Math.max(0, amount) : 0,
        items: []
      };
      setLogs([...logs, newLog]);
    }
  };

  const proteinPct = Math.min(100, Math.round((currentLog.proteinGrams / profile.dailyProteinGoal) * 100)) || 0;

  return (
    <div className="space-y-8" id="dashboard-tab">
      {/* Top Banner Hero */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#FFC107] to-[#43A047] p-8 text-white shadow-md">
        <div className="absolute right-0 top-0 h-full w-1/3 opacity-15 pointer-events-none">
          <img 
            src="/src/assets/images/nutri_whey_hero_1781087889281.png" 
            alt="Hero Banner Decor" 
            className="object-cover h-full w-full"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="relative z-10 max-w-2xl">
          <span className="bg-white/20 text-xs uppercase tracking-widest font-semibold px-3 py-1 rounded-full backdrop-blur-md">
            Biologie de Performance Clinique
          </span>
          <h1 className="text-3xl md:text-4xl font-bold mt-4 tracking-tight font-sans">
            Nutri-Whey Performance
          </h1>
          <p className="text-white/95 mt-2 font-medium max-w-lg text-sm md:text-base leading-relaxed">
            Optimisez et suivez scientifiquement vos apports en protéines, boostez le seuil de Leucine et accélérez votre récupération anabolique.
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            <button 
              onClick={() => setActiveTab('shaker')}
              className="bg-white text-[#201b11] hover:bg-[#fff8f2] font-semibold text-sm px-5 py-2.5 rounded-lg shadow-sm transition duration-200"
            >
              Créer un Shaker
            </button>
            <button 
              onClick={() => setActiveTab('advisor')}
              className="bg-[#201b11]/30 hover:bg-[#201b11]/50 border border-white/40 text-white font-semibold text-sm px-5 py-2.5 rounded-lg backdrop-blur-sm transition duration-200 flex items-center gap-2"
            >
              <Sparkles className="h-4 w-4 text-[#FFC107]" />
              Consulter l'IA Coach
            </button>
          </div>
        </div>
      </div>

      {/* Sync/Authentication CTA banner if user not logged in */}
      {!user && onAuthClick && (
        <div className="bg-white rounded-xl border border-amber-200/60 p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gradient-to-r from-white via-[#fffdfa] to-[#fffaf0] relative overflow-hidden">
          <div className="absolute top-0 right-0 h-full w-24 opacity-5 pointer-events-none select-none">
            <Cloud className="h-full w-full text-amber-500" />
          </div>
          <div className="flex items-start gap-3.5 relative z-10">
            <div className="p-3 bg-amber-50 text-[#785900] rounded-xl border border-amber-200/50">
              <Cloud className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-black text-[#201b11] uppercase tracking-wide flex items-center gap-2">
                sauvegardez vos données d'entraînement
                <span className="bg-[#FFC107]/20 text-[#785900] text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full">Progrès en cloud</span>
              </h4>
              <p className="text-xs text-gray-500 font-medium leading-relaxed mt-1 max-w-xl">
                Vos formules de shakes personnalisées, vos macronutriments cibles et votre historique ne sont stockés que localement. Créez un compte gratuit pour les synchroniser et y accéder sur tous vos appareils.
              </p>
            </div>
          </div>
          <button 
            onClick={onAuthClick}
            className="shrink-0 w-full sm:w-auto bg-[#201b11] hover:bg-[#363024] text-white text-xs font-extrabold px-5 py-3 rounded-xl transition duration-150 flex items-center justify-center gap-1.5 shadow-xs active:scale-95 cursor-pointer uppercase tracking-wider"
          >
            <span>Créer un compte / Connexion</span>
            <ArrowRight className="h-4 w-4 text-[#FFC107]" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Protein progress & quick metrics */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Main Progress Ring & Stats */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-[#201b11] border-b border-gray-50 pb-3 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[#43A047]" />
              Statut Métabolique du Jour
            </h2>

            <div className="flex flex-col md:flex-row items-center justify-around gap-8 mt-6">
              
              {/* Protein circular indicator */}
              <div className="relative flex items-center justify-center">
                <svg className="w-40 h-40 transform -rotate-90">
                  <circle
                    cx="80"
                    cy="80"
                    r="68"
                    className="stroke-[#ece1d0]"
                    strokeWidth="14"
                    fill="transparent"
                  />
                  <motion.circle
                    cx="80"
                    cy="80"
                    r="68"
                    className="stroke-url(#progressGrad)"
                    strokeWidth="14"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 68}
                    initial={{ strokeDashoffset: 2 * Math.PI * 68 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 68 * (1 - proteinPct / 100) }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FFC107" />
                      <stop offset="100%" stopColor="#43A047" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute text-center">
                  <span className="text-3xl font-bold text-[#201b11] block font-sans">
                    {proteinPct}%
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-[#827660] font-semibold">
                    Protéines atteintes
                  </span>
                </div>
              </div>

              {/* Protein specs detailed counts */}
              <div className="space-y-4 flex-1 max-w-xs">
                <div className="bg-[#fef2e1] rounded-lg p-3.5 border-l-4 border-[#FFC107]">
                  <span className="text-xs uppercase tracking-wider text-[#827660] font-semibold block">Actuel</span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="text-2xl font-bold text-[#201b11]">{currentLog.proteinGrams}</span>
                    <span className="text-sm font-medium text-[#403c34]">g</span>
                  </div>
                </div>

                <div className="bg-[#f0fcf0] rounded-lg p-3.5 border-l-4 border-[#43A047]">
                  <span className="text-xs uppercase tracking-wider text-[#827660] font-semibold block">Objectif Quotidien</span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="text-2xl font-bold text-[#201b11]">{profile.dailyProteinGoal}</span>
                    <span className="text-sm font-medium text-[#403c34]">g</span>
                    <span className="text-xs text-gray-500 ml-2">({(profile.dailyProteinGoal * 4).toLocaleString()} kcal)</span>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-3">
                  <span className="text-xs text-gray-500 block">Déficit protéique</span>
                  <span className="text-sm font-semibold text-[#201b11]">
                    {Math.max(0, Number((profile.dailyProteinGoal - currentLog.proteinGrams).toFixed(1)))}g restant
                  </span>
                </div>
              </div>
            </div>
            
            {/* Energy calories summary slider */}
            <div className="mt-8 pt-6 border-t border-gray-100 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-50 p-3 rounded-lg flex items-center gap-3">
                <div className="p-2 bg-[#ffc107]/10 rounded-md text-[#785900]">
                  <Flame className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-xs text-gray-500 block">Énergie active</span>
                  <span className="text-sm font-bold text-[#201b11]">{currentLog.calories} kcal</span>
                </div>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg flex items-center gap-3">
                <div className="p-2 bg-blue-50 rounded-md text-blue-600">
                  <Droplet className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-xs text-gray-500 block">Hydratation</span>
                  <span className="text-sm font-bold text-[#201b11]">{currentLog.waterMl} ml</span>
                </div>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg flex items-center gap-3">
                <div className="p-2 bg-green-50 rounded-md text-[#43A047]">
                  <Dumbbell className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-xs text-gray-500 block">Entraînement</span>
                  <span className="text-sm font-bold text-[#201b11]">{currentLog.activityMinutes} min</span>
                </div>
              </div>
            </div>
          </div>

          {/* Suivi historique sur 7 jours */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-4" id="protein-trend-chart">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-50 pb-3">
              <div>
                <h3 className="text-lg font-bold text-[#201b11] flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-[#43A047]" />
                  Rétrospective Temporelle (7 derniers jours)
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  Suivez la régularité de votre synthèse et de votre anabolisme musculaire.
                </p>
              </div>
              <div className="flex items-center gap-3 self-end sm:self-auto">
                <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                  <span className="w-3 h-1.5 bg-[#43A047]/30 rounded-full border border-[#43A047]"></span>
                  <span>Apport</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                  <span className="w-3 h-0.5 bg-red-400 inline-block border-t border-dashed border-red-500"></span>
                  <span>Cible ({profile.dailyProteinGoal}g)</span>
                </div>
              </div>
            </div>

            <div className="h-[240px] w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={getChartData()}
                  margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="proteinGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="5%" stopColor="#43A047" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#43A047" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="dayLabel" 
                    tickLine={false} 
                    axisLine={false} 
                    tick={{ fill: '#827660', fontSize: 10, fontWeight: 500 }}
                  />
                  <YAxis 
                    tickLine={false} 
                    axisLine={false} 
                    tick={{ fill: '#827660', fontSize: 10, fontWeight: 500 }}
                    domain={[0, (dataMax: number) => Math.max(Math.round(profile.dailyProteinGoal * 1.2), dataMax + 10)]}
                  />
                  <RechartsTooltip content={<CustomTooltip />} />
                  <ReferenceLine 
                    y={profile.dailyProteinGoal} 
                    stroke="#ef4444" 
                    strokeDasharray="4 4" 
                    strokeWidth={1.5}
                    label={{ 
                      value: `${profile.dailyProteinGoal}g`, 
                      position: 'insideBottomRight', 
                      fill: '#ef4444', 
                      fontSize: 10, 
                      fontWeight: 700 
                    }} 
                  />
                  <Area
                    type="monotone"
                    dataKey="protein"
                    stroke="#43A047"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#proteinGrad)"
                    activeDot={{ r: 6, strokeWidth: 0, fill: '#201b11' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Intake Logs & Interactive Manual Entry */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-6">
            <h3 className="text-lg font-semibold text-[#201b11] flex items-center justify-between">
              <span>Journal des prises protéiques</span>
              <span className="text-xs font-semibold px-2.5 py-1 bg-gray-100 rounded-full text-gray-600">Aujourd'hui</span>
            </h3>

            {/* Manual entry mini form */}
            <form onSubmit={handleAddLogItem} className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-gray-50 p-4 rounded-lg">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-600 mb-1">Source / Shaker</label>
                <input 
                  type="text" 
                  value={logName} 
                  onChange={e => setLogName(e.target.value)}
                  placeholder="Ex: Shake Whey Isolate Vanille" 
                  className="w-full text-sm bg-white border border-gray-200 rounded px-3 py-2 focus:outline-none focus:ring-1 focus:ring-[#43A047]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Protéines (g)</label>
                <input 
                  type="number" 
                  value={logProtein} 
                  onChange={e => setLogProtein(e.target.value)}
                  placeholder="25" 
                  className="w-full text-sm bg-white border border-gray-200 rounded px-3 py-2 focus:outline-none focus:ring-1 focus:ring-[#43A047]"
                />
              </div>
              <div className="flex items-end">
                <button 
                  type="submit" 
                  className="w-full bg-[#primary] bg-[#785900] hover:bg-[#6d5100] text-white font-semibold text-sm py-2 px-4 rounded-lg flex items-center justify-center gap-1.5 transition duration-150 shadow-xs"
                >
                  <Plus className="h-4 w-4" /> Ajouter
                </button>
              </div>
            </form>

            {/* List of items */}
            <div className="space-y-3.5">
              <AnimatePresence initial={false}>
                {currentLog.items.length === 0 ? (
                  <div className="text-center py-6 text-gray-400 text-sm">
                    Aucun apport enregistré pour aujourd'hui. Consommez un shake pour démarrer la synthèse protéique !
                  </div>
                ) : (
                  currentLog.items.map(item => (
                    <motion.div 
                      key={item.id}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex items-center justify-between p-3.5 border border-gray-100 rounded-lg hover:border-[#43A047]/30 transition duration-150"
                    >
                      <div>
                        <span className="text-xs text-gray-400 font-medium block">{item.time}</span>
                        <span className="text-sm font-semibold text-[#201b11]">{item.name}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="text-sm font-bold text-[#43A047] block">+{item.proteinGrams}g Protein</span>
                          <span className="text-xs text-gray-400">{item.calories} kcal</span>
                        </div>
                        <button 
                          onClick={() => handleDeleteItem(item.id)}
                          className="text-gray-400 hover:text-red-500 rounded p-1 hover:bg-red-50 transition duration-150"
                          title="Supprimer la prise"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: User Profile & Dynamic Metrics */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Quick Metrics Adjustable Dials (Water, Training) */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-6">
            <h3 className="text-lg font-semibold text-[#201b11]">Optimisation Hydrique & Effort</h3>
            
            {/* Water block */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-[#201b11] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                  Garder un muscle hydraté
                </span>
                <span className="text-sm font-bold text-blue-600">{currentLog.waterMl} ml</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 transition-all duration-300"
                  style={{ width: `${Math.min(100, (currentLog.waterMl / 3000) * 100)}%` }}
                ></div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => handleAdjustMetric('water', 250)}
                  className="flex-1 text-xs border border-blue-200 hover:bg-blue-50 text-blue-700 py-1.5 rounded transition duration-150 font-medium"
                >
                  +250ml (Verre)
                </button>
                <button 
                  onClick={() => handleAdjustMetric('water', 750)}
                  className="flex-1 text-xs border border-blue-200 hover:bg-blue-50 text-blue-700 py-1.5 rounded transition duration-150 font-medium"
                >
                  +750ml (Shaker)
                </button>
              </div>
            </div>

            {/* Training block */}
            <div className="space-y-3 pt-4 border-t border-gray-100">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-[#201b11] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span>
                  Stress d'entraînement
                </span>
                <span className="text-sm font-bold text-[#43A047]">{currentLog.activityMinutes} min</span>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => handleAdjustMetric('activity', 15)}
                  className="flex-1 text-xs border border-green-200 hover:bg-green-50 text-[#006e1c] py-1.5 rounded transition duration-150 font-medium"
                >
                  +15 min (Fitness)
                </button>
                <button 
                  onClick={() => handleAdjustMetric('activity', 45)}
                  className="flex-1 text-xs border border-green-200 hover:bg-green-50 text-[#006e1c] py-1.5 rounded transition duration-150 font-medium"
                >
                  +45 min (Muscu)
                </button>
              </div>
            </div>
          </div>

          {/* Athlète Clinical Profile Container */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-50 pb-3">
              <h3 className="text-base font-bold text-[#201b11] flex items-center gap-2">
                <User className="h-5 w-5 text-[#785900]" />
                Profil de Performance Clinique
              </h3>
              {!isEditingProfile && (
                <button 
                  onClick={() => setIsEditingProfile(true)}
                  className="text-xs text-[#785900] hover:underline font-semibold"
                >
                  Modifier
                </button>
              )}
            </div>

            {isEditingProfile ? (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Poids (kg)</label>
                    <input 
                      type="number" 
                      value={weightInput}
                      onChange={e => setWeightInput(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded p-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Âge (ans)</label>
                    <input 
                      type="number" 
                      value={ageInput}
                      onChange={e => setAgeInput(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded p-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Taille (cm)</label>
                    <input 
                      type="number" 
                      value={heightInput}
                      onChange={e => setHeightInput(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded p-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">But nutritionnel</label>
                    <select 
                      value={profile.fitnessGoal}
                      onChange={e => updateProfileField('fitnessGoal', e.target.value as any)}
                      className="w-full bg-gray-50 border border-gray-200 rounded p-2 text-sm"
                    >
                      <option value="gain_muscle">Prise de muscle sec</option>
                      <option value="perte_poids">Perte de gras / Sèche</option>
                      <option value="endurance">Performance-Endurance</option>
                      <option value="sante_generale">Santé globale & Tonus</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Niveau d'effort physique</label>
                  <select 
                    value={profile.activityLevel}
                    onChange={e => updateProfileField('activityLevel', e.target.value as any)}
                    className="w-full bg-gray-50 border border-gray-200 rounded p-2 text-sm"
                  >
                    <option value="sedentaire">Sédentaire (Bureau, marche)</option>
                    <option value="modere">Modéré (3x sports / semaine)</option>
                    <option value="intense">Intense (4-5x entraînements / sem)</option>
                    <option value="extreme">Extrême (Double session par jour)</option>
                  </select>
                </div>

                <div className="flex gap-2 pt-2">
                  <button 
                    type="submit"
                    className="flex-1 bg-[#43A047] hover:bg-[#388e3c] text-white font-bold text-xs py-2 rounded shadow-sm"
                  >
                    Confirmer
                  </button>
                  <button 
                    type="button"
                    onClick={() => {
                      setWeightInput(profile.weightKg.toString());
                      setAgeInput(profile.age.toString());
                      setHeightInput(profile.heightCm.toString());
                      setIsEditingProfile(false);
                    }}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs py-2 rounded"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-3.5 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 font-medium">Physique :</span>
                  <span className="font-bold text-[#201b11]">{profile.weightKg} kg / {profile.heightCm} cm</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 font-medium">But principal :</span>
                  <span className="font-bold text-[#43A047] bg-[#f0fcf0] px-2.5 py-0.5 rounded-full text-xs">
                    {profile.fitnessGoal === 'gain_muscle' && '🚀 Masse Musculaire'}
                    {profile.fitnessGoal === 'perte_poids' && '🔥 Sèche active'}
                    {profile.fitnessGoal === 'endurance' && '⚡ Performance / Endurance'}
                    {profile.fitnessGoal === 'sante_generale' && '🌱 Équilibre et Micronutrition'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 font-medium">Intensité :</span>
                  <span className="font-bold text-[#201b11] capitalize">{profile.activityLevel}</span>
                </div>
                <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-gray-500 block">Objectif d'azote métabolique</span>
                    <span className="text-sm font-extrabold text-[#785900]">{profile.dailyProteinGoal}g par jour</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-gray-500 block">Ratio d'azote</span>
                    <span className="text-xs font-semibold bg-amber-50 text-amber-700 px-2 py-0.5 rounded">
                      {(profile.dailyProteinGoal / profile.weightKg).toFixed(1)} g / kg
                    </span>
                  </div>
                </div>

                <div className="bg-[#fff8f2] border border-[#d4c5ab] p-3 rounded-lg flex items-center gap-2.5 mt-2">
                  <Award className="h-5 w-5 text-[#FFC107] shrink-0" />
                  <span className="text-[11px] text-[#4f4632] leading-relaxed">
                    Atteindre votre cible de protéines optimise le <strong className="text-[#201b11]">MPS (Muscle Protein Synthesis)</strong> régulant la rétention cellulaire d'azote.
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
