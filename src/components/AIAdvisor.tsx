import React, { useState } from 'react';
import { Profile, Product } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Send, 
  Dumbbell, 
  Award, 
  Heart, 
  Activity, 
  HelpCircle,
  FlaskConical,
  Clock
} from 'lucide-react';

interface AIAdvisorProps {
  profile: Profile;
  selectedProduct: Product | null;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function AIAdvisor({ profile, selectedProduct }: AIAdvisorProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `### Bonjour Athlète ! Bienvenue chez Nutri-Whey Performance IA Coach. 

Je suis votre assistant spécialisé en **biochimie musculaire** et **nutrition sportive de pointe**. Mon objectif est de faire le lien entre la recherche clinique et vos séances d'entraînement.

D'après mes capteurs, vous observez les réglages suivants :
* **Poids d'entraînement** : ${profile.weightKg} kg
* **Cible nutritionnelle** : ${
        profile.fitnessGoal === 'gain_muscle' ? 'Prise de masse musculaire sèche' :
        profile.fitnessGoal === 'perte_poids' ? 'Perte active de gras / Sèche' :
        profile.fitnessGoal === 'endurance' ? 'Endurance et régénération rapide' : 'Optimisation santé'
      }
* **Whey ciblée** : ${selectedProduct ? selectedProduct.name : 'Nutri-Whey Isolate'}

**Comment puis-je optimiser vos cycles métaboliques aujourd'hui ?** Sélectionnez l'une des requêtes rapides ci-dessous ou saisissez votre question scientifique.`
    }
  ]);

  const [inputVal, setInputVal] = useState('');
  const [loading, setLoading] = useState(false);

  // Quick prompt presets
  const promptPresets = [
    {
      label: "Diagnostic de performance complet",
      text: "Fais-moi une évaluation nutritionnelle et métabolique complète basée sur mes données de profil corporelles et d'activité physique."
    },
    {
      label: "Meilleur Timing (\"Anabolic timing\")",
      text: `Quel est le meilleur protocole de synchronisation d'ingestion ("Anabolic Timing") pour maximiser les effets de ma Whey ${selectedProduct?.name || 'Isolate'} ?`
    },
    {
      label: "Déclencher le Seuil de Leucine",
      text: "Qu'est-ce que le 'seuil de Leucine' (Leucine Threshold Trigger) et comment puis-je l'optimiser pour maximiser la croissance myofibrillaire ?"
    }
  ];

  const handleSendMessage = async (userText: string) => {
    if (!userText.trim() || loading) return;

    const newMsgs = [...messages, { role: 'user', content: userText } as Message];
    setMessages(newMsgs);
    setInputVal('');
    setLoading(true);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          profile,
          selectedProduct,
          question: userText
        }),
      });

      const data = await response.json();

      if (data.success && data.text) {
        setMessages([...newMsgs, { role: 'assistant', content: data.text }]);
      } else {
        setMessages([
          ...newMsgs,
          { 
            role: 'assistant', 
            content: `### ⚠️ Une erreur est survenue lors de l'analyse.

Il semble que la clé API Gemini soit absente ou non configurée pour ce projet. Activez ou configurez votre clé dans l'onglet **Settings > Secrets** pour connecter l'IA Coach !` 
          }
        ]);
      }
    } catch (err: any) {
      setMessages([
        ...newMsgs,
        { 
          role: 'assistant', 
          content: `### ⚠️ Liaison Réseau Rompue

Erreur de communication avec le serveur intelligent d'évaluation. Détails: ${err.message}` 
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Safe simple parser for local markdown rendering
  const renderMarkdown = (text: string) => {
    return text.split('\n').map((line, idx) => {
      let trimmed = line.trim();
      
      // Match headings
      if (trimmed.startsWith('###')) {
        return (
          <h4 key={idx} className="text-base font-extrabold text-[#201b11] mt-4 mb-2 tracking-tight flex items-center gap-1.5 border-b border-gray-100 pb-1">
            <FlaskConical className="h-4 w-4 text-[#43A047]" />
            {trimmed.replace('###', '').trim()}
          </h4>
        );
      }
      if (trimmed.startsWith('##')) {
        return (
          <h3 key={idx} className="text-lg font-black text-[#201b11] mt-5 mb-2.5 tracking-tight flex items-center gap-2">
            <Activity className="h-5 w-5 text-[#FFC107]" />
            {trimmed.replace('##', '').trim()}
          </h3>
        );
      }
      if (trimmed.startsWith('#')) {
        return (
          <h2 key={idx} className="text-xl font-bold text-[#201b11] mt-6 mb-3 tracking-tight border-b-2 border-[#FFC107] pb-1.5 uppercase">
            {trimmed.replace('#', '').trim()}
          </h2>
        );
      }

      // Match bullets
      if (trimmed.startsWith('*') || trimmed.startsWith('-')) {
        let content = trimmed.substring(1).trim();
        return (
          <li key={idx} className="ml-4 list-disc text-xs text-gray-700 leading-relaxed mb-1 pl-1">
            {replaceBold(content)}
          </li>
        );
      }

      // Default paragraph
      if (trimmed === '') return <div key={idx} className="h-2" />;
      return (
        <p key={idx} className="text-xs text-gray-700 leading-relaxed mb-2 pb-0.5">
          {replaceBold(trimmed)}
        </p>
      );
    });
  };

  // Render bold asterisks elegantly
  const replaceBold = (str: string) => {
    const parts = str.split('**');
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className="font-extrabold text-black">{part}</strong>;
      }
      return part;
    });
  };

  return (
    <div className="space-y-8" id="advisor-tab">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-tr from-[#FFC107] to-[#43A047] rounded-xl text-white shadow-sm shrink-0">
          <Sparkles className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold font-sans text-[#201b11] tracking-tight">
            Consultations & Diagnostics IA
          </h1>
          <p className="text-[#827660] text-sm mt-0.5">
            Interrogez notre intelligence intégrée pour calibrer de manière optimale vos heures de prise et la réparation des tissus musculaires.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Main Consultation Chat Box */}
        <div className="lg:col-span-8 bg-white rounded-xl shadow-xs border border-gray-100 p-6 flex flex-col h-[600px] justify-between">
          
          {/* Messages screen */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin">
            {messages.map((msg, i) => (
              <div 
                key={i} 
                className={`flex gap-3.5 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                {/* Role Icon block */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === 'user' ? 'bg-[#785900] text-white' : 'bg-[#e8f5e9] text-[#43A047]'
                }`}>
                  {msg.role === 'user' ? 'A' : 'IA'}
                </div>
                
                {/* Talk bubble */}
                <div className={`p-4 rounded-xl ${
                  msg.role === 'user' 
                    ? 'bg-[#fef2e1] text-[#201b11] border-r-4 border-[#FFC107] rounded-tr-none' 
                    : 'bg-gray-50 border border-gray-100 rounded-tl-none space-y-2'
                }`}>
                  {msg.role === 'user' ? (
                    <p className="text-xs font-semibold leading-relaxed">{msg.content}</p>
                  ) : (
                    <div className="space-y-1">{renderMarkdown(msg.content)}</div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-3.5 max-w-[80%] mr-auto items-center">
                <div className="w-8 h-8 rounded-full bg-[#e8f5e9] text-[#43A047] flex items-center justify-center shrink-0">
                  IA
                </div>
                <div className="bg-gray-50 border border-gray-100 p-4 rounded-xl rounded-tl-none flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <span className="w-2 h-2 bg-[#43A047] rounded-full animate-bounce" />
                    <span className="w-2 h-2 bg-[#43A047] rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-2 h-2 bg-[#43A047] rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                  <span className="text-xs text-gray-500 font-medium font-sans">Analyse moléculaire de vos données...</span>
                </div>
              </div>
            )}
          </div>

          {/* Form & Preset prompts input */}
          <div className="mt-4 pt-4 border-t border-gray-100 space-y-4">
            
            {/* Quick Presets chip list */}
            <div className="flex flex-wrap gap-2.5">
              {promptPresets.map((preset, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(preset.text)}
                  disabled={loading}
                  className="text-[10px] sm:text-[11px] font-bold px-3 py-1.5 border border-gray-200 hover:border-[#43A047] bg-white hover:bg-[#f0fcf0]/30 text-gray-600 rounded-full transition duration-150 flex items-center gap-1 shrink-0"
                >
                  <Sparkles className="h-3 w-3 text-[#FFC107]" />
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Prompt send wrapper */}
            <form 
              onSubmit={e => {
                e.preventDefault();
                handleSendMessage(inputVal);
              }} 
              className="flex gap-2"
            >
              <input 
                type="text" 
                value={inputVal}
                onChange={e => setInputVal(e.target.value)}
                placeholder="Posez une question métabolique (ex: Quelle dose après mon cardio ?)..."
                disabled={loading}
                className="flex-1 bg-gray-50 border border-gray-200 focus:border-[#43A047] focus:ring-1 focus:ring-[#43A047] rounded-lg px-4 py-2.5 text-xs focus:outline-none transition duration-150"
              />
              <button
                type="submit"
                disabled={loading || !inputVal.trim()}
                className="h-10 w-10 flex items-center justify-center bg-[#201b11] hover:bg-[#363024] text-white rounded-lg transition duration-200 shrink-0"
              >
                <Send className="h-4 w-4 text-[#FFC107]" />
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN: Performance indicators */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Anabolic timing guidelines Card */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-3.5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#201b11] flex items-center gap-1.5 pb-2 border-b border-gray-50">
              <Clock className="h-4 w-4 text-[#785900]" />
              Rapport d'Anabolic Timing
            </h3>

            <div className="space-y-4">
              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-full bg-[#fef2e1] text-[#785900] text-xs font-bold flex items-center justify-center shrink-0">W1</span>
                <div>
                  <h4 className="text-xs font-bold text-[#201b11]">Post-Workout (Fenêtre anabolique)</h4>
                  <p className="text-[10px] text-gray-500 mt-1">Ingérer 25 à 30g de Whey dans les 45 mins. Stimule la glycobiologie et la reconstruction cellulaire de manière exponentielle.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-full bg-[#fef2e1] text-[#785900] text-xs font-bold flex items-center justify-center shrink-0">W2</span>
                <div>
                  <h4 className="text-xs font-bold text-[#201b11]">Morning Trigger (Réveil)</h4>
                  <p className="text-[10px] text-gray-500 mt-1">Interrompt le jeûne de nuit et la protéolyse hépatique en apportant une dose express d'acides aminés branchés.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-6 h-6 rounded-full bg-[#fef2e1] text-[#785900] text-xs font-bold flex items-center justify-center shrink-0">W3</span>
                <div>
                  <h4 className="text-xs font-bold text-[#201b11]">Night Slow release (Au coucher)</h4>
                  <p className="text-[10px] text-gray-500 mt-1">Utiliser de la Caséine Micellaire pour former un gel gastrique régulier assurant l'anabolisme nocturne.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Clinical protein standards */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-black flex items-center gap-1.5">
              <Award className="h-4 w-4 text-[#FFC107]" />
              Cibles de Synthèse d'Azote
            </h3>

            <div className="space-y-3.5 text-xs text-gray-600">
              <p className="leading-relaxed text-[11px]">
                Pour favoriser l'accrétion de protéines, les données de médecine athlétique internationale recommandent :
              </p>
              
              <div className="space-y-2 border-l-2 border-gray-100 pl-3">
                <div>
                  <span className="font-bold text-black block">Échauffement léger / Endurance :</span>
                  <span className="text-[10px] text-gray-400">1.2 à 1.4g / kg / jour</span>
                </div>
                <div>
                  <span className="font-bold text-black block">Prise de masse modérée / Fitness :</span>
                  <span className="text-[10px] text-gray-400">1.6 à 2.0g / kg / jour</span>
                </div>
                <div>
                  <span className="font-bold text-black block">Entraînement hyper-trophique intense :</span>
                  <span className="text-[10px] text-gray-400">2.0 à 2.4g / kg / jour</span>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
