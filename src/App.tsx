import React, { useState, useEffect } from 'react';
import { products } from './data/products';
import { Profile, DailyLog, Product } from './types';
import Dashboard from './components/Dashboard';
import ProductCatalog from './components/ProductCatalog';
import RecipeCreator from './components/RecipeCreator';
import AIAdvisor from './components/AIAdvisor';
import AuthModal from './components/AuthModal';
import { 
  auth, 
  db, 
  loginWithGoogle, 
  logoutUser,
  handleFirestoreError,
  OperationType
} from './firebase';
import { 
  onAuthStateChanged, 
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  getDocs 
} from 'firebase/firestore';
import { 
  Dumbbell, 
  Sparkles, 
  BookOpen, 
  GlassWater, 
  Activity, 
  ShieldAlert,
  LogIn,
  LogOut,
  Cloud,
  RefreshCw
} from 'lucide-react';

const DEFAULT_PROFILE: Profile = {
  weightKg: 78,
  heightCm: 182,
  age: 27,
  gender: 'homme',
  activityLevel: 'modere',
  dailyProteinGoal: 140,
  fitnessGoal: 'gain_muscle',
};

const DEFAULT_LOGS: DailyLog[] = [
  {
    id: new Date().toISOString().split('T')[0],
    date: new Date().toISOString().split('T')[0],
    proteinGrams: 51,
    calories: 230,
    waterMl: 1250,
    activityMinutes: 45,
    items: [
      { id: 'log1', time: '08:15', name: 'Shaker Nutri-Whey Isolate (Vanille)', proteinGrams: 27, calories: 110 },
      { id: 'log2', time: '13:00', name: 'Collation Blanc d\'Œuf & Amandes', proteinGrams: 24, calories: 120 }
    ]
  }
];

export default function App() {
  const [profile, setProfile] = useState<Profile>(() => {
    const cached = localStorage.getItem('nutri_whey_profile');
    return cached ? JSON.parse(cached) : DEFAULT_PROFILE;
  });

  const [logs, setLogs] = useState<DailyLog[]>(() => {
    const cached = localStorage.getItem('nutri_whey_logs');
    return cached ? JSON.parse(cached) : DEFAULT_LOGS;
  });

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(products[0]);
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Firebase integration states
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);

  // Auth State Listener and Initial Sync
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);

      if (currentUser) {
        setSyncing(true);
        try {
          // 1. PROFILE SYNC
          const profileDocPath = `users/${currentUser.uid}`;
          const profileDocRef = doc(db, 'users', currentUser.uid);
          let profileSnap;
          try {
            profileSnap = await getDoc(profileDocRef);
          } catch (error) {
            handleFirestoreError(error, OperationType.GET, profileDocPath);
          }
          
          if (profileSnap.exists()) {
            setProfile(profileSnap.data() as Profile);
          } else {
            // First time connection: save current local profile to Firebase
            try {
              await setDoc(profileDocRef, profile);
            } catch (error) {
              handleFirestoreError(error, OperationType.CREATE, profileDocPath);
            }
          }

          // 2. LOGS SYNC
          const logsCollectionPath = `users/${currentUser.uid}/logs`;
          const logsCollectionRef = collection(db, 'users', currentUser.uid, 'logs');
          let logsSnap;
          try {
            logsSnap = await getDocs(logsCollectionRef);
          } catch (error) {
            handleFirestoreError(error, OperationType.LIST, logsCollectionPath);
          }
          
          if (!logsSnap.empty) {
            const fetchedLogs: DailyLog[] = [];
            logsSnap.forEach((doc) => {
              fetchedLogs.push(doc.data() as DailyLog);
            });
            // Sort by date descending
            fetchedLogs.sort((a, b) => b.id.localeCompare(a.id));
            setLogs(fetchedLogs);
          } else {
            // Firebase empty: upload existing local logs to Cloud so user doesn't lose progress
            for (const log of logs) {
              const logDocPath = `${logsCollectionPath}/${log.id}`;
              try {
                await setDoc(doc(db, 'users', currentUser.uid, 'logs', log.id), log);
              } catch (error) {
                handleFirestoreError(error, OperationType.CREATE, logDocPath);
              }
            }
          }
        } catch (error) {
          console.error("Firebase startup synchronization error:", error);
        } finally {
          setSyncing(false);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Sync profile edits to cloud & local storage
  useEffect(() => {
    localStorage.setItem('nutri_whey_profile', JSON.stringify(profile));
    
    if (user && !syncing) {
      const syncProfileToCloud = async () => {
        const path = `users/${user.uid}`;
        try {
          await setDoc(doc(db, 'users', user.uid), profile);
        } catch (err) {
          console.error("Firestore Profile sync failure:", err);
          try {
            handleFirestoreError(err, OperationType.UPDATE, path);
          } catch (e) {
            // Logged to console
          }
        }
      };
      syncProfileToCloud();
    }
  }, [profile, user, syncing]);

  // Sync log additions/edits to cloud & local storage
  useEffect(() => {
    localStorage.setItem('nutri_whey_logs', JSON.stringify(logs));
    
    if (user && !syncing) {
      const syncLogsToCloud = async () => {
        try {
          for (const log of logs) {
            const path = `users/${user.uid}/logs/${log.id}`;
            try {
              await setDoc(doc(db, 'users', user.uid, 'logs', log.id), log);
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, path);
            }
          }
        } catch (err) {
          console.error("Firestore Logs sync failure:", err);
        }
      };
      syncLogsToCloud();
    }
  }, [logs, user, syncing]);

  return (
    <div className="min-h-screen bg-[#fff8f2] text-[#201b11] font-sans antialiased pb-12">
      {/* Precision Sport Clinical Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo Badge */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="bg-[#201b11] text-[#FFC107] p-2 rounded-lg flex items-center justify-center">
              <Dumbbell className="h-5 w-5" />
            </div>
            <div>
              <span className="font-extrabold text-sm tracking-widest uppercase block text-black font-sans leading-none">
                Nutri-Whey
              </span>
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block mt-1">
                Performance Lab
              </span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1.5 bg-gray-50 rounded-full p-1 border border-gray-100">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-5 py-2 rounded-full text-xs font-bold transition duration-150 flex items-center gap-1.5 ${
                activeTab === 'dashboard'
                  ? 'bg-white text-black shadow-xs'
                  : 'text-gray-500 hover:text-black hover:bg-gray-100'
              }`}
            >
              <Activity className="h-3.5 w-3.5" />
              Tableau de Bord
            </button>
            <button
              onClick={() => setActiveTab('catalog')}
              className={`px-5 py-2 rounded-full text-xs font-bold transition duration-150 flex items-center gap-1.5 ${
                activeTab === 'catalog'
                  ? 'bg-white text-black shadow-xs'
                  : 'text-gray-500 hover:text-black hover:bg-gray-100'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Catalogue Formules
            </button>
            <button
              onClick={() => setActiveTab('shaker')}
              className={`px-5 py-2 rounded-full text-xs font-bold transition duration-150 flex items-center gap-1.5 ${
                activeTab === 'shaker'
                  ? 'bg-white text-black shadow-xs'
                  : 'text-gray-500 hover:text-black hover:bg-gray-100'
              }`}
            >
              <GlassWater className="h-3.5 w-3.5" />
              Laboratoire Shaker
            </button>
            <button
              onClick={() => setActiveTab('advisor')}
              className={`px-5 py-2 rounded-full text-xs font-bold transition duration-150 flex items-center gap-1.5 ${
                activeTab === 'advisor'
                  ? 'bg-white text-black shadow-xs'
                  : 'text-gray-500 hover:text-black hover:bg-gray-100'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              IA Coach
            </button>
          </nav>

          {/* User profile capsule info top bar right */}
          <div className="flex items-center gap-3">
            {authLoading ? (
              <div className="w-5 h-5 border-2 border-gray-100 border-t-[#FFC107] rounded-full animate-spin" />
            ) : user ? (
              <div className="flex items-center gap-2 bg-[#f0fcf0] border border-[#43A047]/20 px-3 py-1.5 rounded-full text-xs transition duration-150">
                {syncing ? (
                  <RefreshCw className="h-3.5 w-3.5 text-[#43A047] animate-spin" />
                ) : (
                  <Cloud className="h-3.5 w-3.5 text-[#43A047]" />
                )}
                <div className="hidden sm:block text-left select-none">
                  <span className="text-[9px] text-[#0c7521] font-bold block uppercase tracking-wider">Sync Firebase Actif</span>
                  <span className="text-[10px] text-gray-600 block max-w-[125px] truncate font-medium">{user.email || 'Mode Synchronisé'}</span>
                </div>
                <button
                  onClick={async () => {
                    if (confirm("Voulez-vous vous déconnecter de votre compte Nutri-Whey ? Vos nouvelles modifications seront conservées uniquement sur cet appareil jusqu'à votre prochaine connexion.")) {
                      try {
                        await logoutUser();
                      } catch (err) {
                        alert("Erreur lors de la déconnexion.");
                      }
                    }
                  }}
                  className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-1 rounded-full transition duration-150"
                  title="Déconnexion Firebase"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="flex items-center gap-1.5 bg-[#201b11] hover:bg-[#363024] text-white px-3.5 py-2 rounded-full text-xs font-bold transition duration-150 shadow-xs cursor-pointer select-none active:scale-95"
                title="S'authentifier ou créer un compte d'athlète"
                id="header-auth-trigger"
              >
                <LogIn className="h-3.5 w-3.5 text-[#FFC107]" />
                <span>Se Connecter / S'Enregistrer</span>
              </button>
            )}

            <div className="flex items-center gap-2">
              <div className="text-right hidden lg:block">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Athlète Actif</span>
                <span className="text-xs font-bold block">{profile.weightKg} kg / {profile.dailyProteinGoal}g P</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#FFC107] to-[#43A047] flex items-center justify-center font-bold text-white text-xs text-shadow-sm select-none uppercase shadow-xs">
                {user && user.displayName ? user.displayName.charAt(0) : 'A'}
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* Main Container Wrapper */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Dynamic active tab render view */}
        <div>
          {activeTab === 'dashboard' && (
            <Dashboard 
              profile={profile} 
              setProfile={setProfile} 
              logs={logs} 
              setLogs={setLogs} 
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              user={user}
              onAuthClick={() => setShowAuthModal(true)}
            />
          )}

          {activeTab === 'catalog' && (
            <ProductCatalog 
              logs={logs} 
              setLogs={setLogs} 
              selectedProduct={selectedProduct}
              setSelectedProduct={setSelectedProduct}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'shaker' && (
            <RecipeCreator 
              logs={logs} 
              setLogs={setLogs} 
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'advisor' && (
            <AIAdvisor 
              profile={profile} 
              selectedProduct={selectedProduct}
            />
          )}
        </div>
      </main>

      {/* Floating Bottom Navigation Rail for mobile */}
      <div className="md:hidden fixed bottom-4 inset-x-4 z-50 bg-[#201b11]/95 text-white p-2 rounded-2xl flex items-center justify-around border border-white/10 backdrop-blur-md shadow-lg">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center gap-1 p-2 ${activeTab === 'dashboard' ? 'text-[#FFC107]' : 'text-gray-400'}`}
        >
          <Activity className="h-5 w-5" />
          <span className="text-[9px] font-bold">Suivi</span>
        </button>
        <button
          onClick={() => setActiveTab('catalog')}
          className={`flex flex-col items-center gap-1 p-2 ${activeTab === 'catalog' ? 'text-[#FFC107]' : 'text-gray-400'}`}
        >
          <BookOpen className="h-5 w-5" />
          <span className="text-[9px] font-bold">Formules</span>
        </button>
        <button
          onClick={() => setActiveTab('shaker')}
          className={`flex flex-col items-center gap-1 p-2 ${activeTab === 'shaker' ? 'text-[#FFC107]' : 'text-gray-400'}`}
        >
          <GlassWater className="h-5 w-5" />
          <span className="text-[9px] font-bold">Shaker</span>
        </button>
        <button
          onClick={() => setActiveTab('advisor')}
          className={`flex flex-col items-center gap-1 p-2 ${activeTab === 'advisor' ? 'text-[#FFC107]' : 'text-gray-400'}`}
        >
          <Sparkles className="h-5 w-5" />
          <span className="text-[9px] font-bold">IA Coach</span>
        </button>
      </div>

      {showAuthModal && (
        <AuthModal onClose={() => setShowAuthModal(false)} />
      )}

    </div>
  );
}
