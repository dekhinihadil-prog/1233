import React, { useState } from 'react';
import { 
  X, 
  Mail, 
  Lock, 
  User as UserIcon, 
  LogIn, 
  UserPlus, 
  Sparkles,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { signUpWithEmail, signInWithEmail, loginWithGoogle } from '../firebase';

interface AuthModalProps {
  onClose: () => void;
}

type AuthTab = 'login' | 'register';

export default function AuthModal({ onClose }: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<AuthTab>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setDisplayName('');
    setError(null);
    setSuccess(null);
  };

  const handleTabChange = (tab: AuthTab) => {
    setActiveTab(tab);
    resetForm();
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await loginWithGoogle();
      setSuccess("Connexion Google réussie !");
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err: any) {
      console.error(err);
      if (err.code === "auth/popup-blocked") {
        setError("Le popup a été bloqué par votre navigateur. Veuillez autoriser les popups pour ce site.");
      } else {
        setError("Erreur de connexion via Google. Veuillez réessayer.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email || !password) {
      setError("Veuillez remplir tous les champs requis.");
      return;
    }

    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères d'après les règles de sécurité Firebase.");
      return;
    }

    if (activeTab === 'register' && !displayName) {
      setError("Veuillez saisir votre nom ou pseudo d'athlète.");
      return;
    }

    setLoading(true);
    try {
      if (activeTab === 'login') {
        await signInWithEmail(email, password);
        setSuccess("Ravi de vous revoir ! Connexion réussie.");
        setTimeout(() => {
          onClose();
        }, 1200);
      } else {
        await signUpWithEmail(email, password, displayName);
        setSuccess("Votre compte athlète Nutri-Whey a été créé avec succès ! Vos données sont désormais synchronisées.");
        setTimeout(() => {
          onClose();
        }, 1500);
      }
    } catch (err: any) {
      console.error(err);
      let localMsg = "Une erreur est survenue lors de l'authentification.";
      
      switch (err.code) {
        case 'auth/email-already-in-use':
          localMsg = "Cette adresse email est déjà associée à un compte existant.";
          break;
        case 'auth/invalid-email':
          localMsg = "L'adresse email n'est pas valide.";
          break;
        case 'auth/operation-not-allowed':
          localMsg = "La connexion par Email/Mot de passe n'est pas activée par défaut ou temporairement indisponible. Veuillez activer le fournisseur 'E-mail/mot de passe' dans votre Console Firebase.";
          break;
        case 'auth/weak-password':
          localMsg = "Le mot de passe est trop faible. Veuillez choisir un mot de passe plus robuste.";
          break;
        case 'auth/user-disabled':
          localMsg = "Ce compte d'athlète a été désactivé.";
          break;
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
          localMsg = "Identifiants incorrects. Veuillez revérifier votre email et mot de passe.";
          break;
        default:
          localMsg = err.message || localMsg;
      }
      setError(localMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Semi-transparent backdrop blur */}
      <div 
        className="absolute inset-0 bg-[#201b11]/70 backdrop-blur-md transition-opacity duration-300"
        onClick={!loading ? onClose : undefined}
        id="auth-modal-overlay"
      />

      {/* Modal Container */}
      <div className="relative bg-white w-full max-w-md rounded-2xl shadow-2xl border border-gray-100 overflow-hidden transform transition-all duration-300 scale-100 flex flex-col z-10">
        
        {/* Decorative Top Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#FFC107] via-amber-500 to-[#43A047]" />

        {/* Header section with Close button */}
        <div className="p-6 pb-4 flex items-center justify-between border-b border-gray-50">
          <div>
            <span className="text-[10px] uppercase font-black text-amber-500 tracking-widest flex items-center gap-1.5">
              <Sparkles className="h-3 w-3" /> performance lab cloud
            </span>
            <h3 className="text-xl font-extrabold text-[#201b11] leading-tight mt-1">
              {activeTab === 'login' ? 'Espace Athlète Connexion' : 'Rejoindre le Performance Lab'}
            </h3>
          </div>
          <button 
            onClick={onClose}
            disabled={loading}
            className="text-gray-400 hover:text-gray-600 hover:bg-gray-50 p-2 rounded-xl transition duration-150 active:scale-95 disabled:opacity-50"
            id="auth-modal-close-btn"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs switcher */}
        <div className="px-6 pt-4 flex gap-1 border-b border-gray-50 bg-gray-50/50">
          <button
            onClick={() => handleTabChange('login')}
            disabled={loading}
            className={`flex-1 pb-3 text-xs font-extrabold tracking-wider uppercase border-b-2 transition duration-200 ${
              activeTab === 'login'
                ? 'border-[#201b11] text-[#201b11]'
                : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
            id="auth-tab-login"
          >
            <span className="flex items-center justify-center gap-1.5">
              <LogIn className="h-3.5 w-3.5" />
              Se Connecter
            </span>
          </button>
          <button
            onClick={() => handleTabChange('register')}
            disabled={loading}
            className={`flex-1 pb-3 text-xs font-extrabold tracking-wider uppercase border-b-2 transition duration-200 ${
              activeTab === 'register'
                ? 'border-[#201b11] text-[#201b11]'
                : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
            id="auth-tab-register"
          >
            <span className="flex items-center justify-center gap-1.5">
              <UserPlus className="h-3.5 w-3.5" />
              Créer un Compte
            </span>
          </button>
        </div>

        {/* Modal body */}
        <div className="p-6 flex-1 overflow-y-auto">
          {/* Status Message Alerts */}
          {error && (
            <div className="mb-5 bg-red-50 border border-red-200 rounded-xl p-4 flex gap-3 text-xs text-red-800 font-medium" id="auth-error-msg">
              <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-bold block">Échec de l'authentification</span>
                <p className="leading-relaxed">{error}</p>
                {error.includes("mot de passe") && (
                  <p className="text-[10px] text-red-500 font-medium mt-1">
                    Aide : Assurez-vous d'activer l'authentification par e-mail dans la console Firebase si ce n'est pas fait !
                  </p>
                )}
              </div>
            </div>
          )}

          {success && (
            <div className="mb-5 bg-green-50 border border-green-200 rounded-xl p-4 flex gap-3 text-xs text-green-800 font-medium" id="auth-success-msg">
              <ShieldCheck className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Félicitations</span>
                <p className="leading-relaxed">{success}</p>
              </div>
            </div>
          )}

          {/* Core Sign-Up/In Input Forms */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Display Name Input (Only on Register) */}
            {activeTab === 'register' && (
              <div>
                <label className="block text-[10px] uppercase font-extrabold tracking-wider text-gray-500 mb-1.5">
                  Nom Complet d'Athlète
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                    <UserIcon className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    disabled={loading}
                    placeholder="ex: Jean Dupont"
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-[#201b11] placeholder-gray-400 focus:outline-hidden focus:border-[#201b11] focus:bg-white transition duration-150"
                  />
                </div>
              </div>
            )}

            {/* Email Address Input */}
            <div>
              <label className="block text-[10px] uppercase font-extrabold tracking-wider text-gray-500 mb-1.5">
                Adresse Email
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  placeholder="ex: athlet@performance.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-[#201b11] placeholder-gray-400 focus:outline-hidden focus:border-[#201b11] focus:bg-white transition duration-150"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-[10px] uppercase font-extrabold tracking-wider text-gray-500 mb-1.5">
                Mot de Passe (Min. 6 caractères)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-[#201b11] placeholder-gray-400 focus:outline-hidden focus:border-[#201b11] focus:bg-white transition duration-150"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#201b11] hover:bg-[#363024] disabled:bg-gray-300 text-white py-3 rounded-xl text-xs font-extrabold tracking-wider uppercase transition duration-150 flex items-center justify-center gap-2 shadow-sm cursor-pointer select-none active:scale-95"
              id="auth-submit-btn"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : activeTab === 'login' ? (
                <>
                  <LogIn className="h-4 w-4 text-[#FFC107]" />
                  <span>Se Connecter</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4 text-[#FFC107]" />
                  <span>Créer Mon Compte</span>
                </>
              )}
            </button>
          </form>

          {/* OR divider */}
          <div className="my-6 flex items-center justify-center gap-3">
            <span className="h-px bg-gray-100 flex-grow" />
            <span className="text-[9px] uppercase font-black text-gray-400 tracking-wider">ou continuer avec</span>
            <span className="h-px bg-gray-100 flex-grow" />
          </div>

          {/* Social Google Login Button */}
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            type="button"
            className="w-full bg-white border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 py-3 rounded-xl text-xs font-extrabold transition duration-150 flex items-center justify-center gap-2.5 shadow-xs cursor-pointer select-none"
            id="auth-google-btn"
          >
            {/* Beautiful Custom Google G Icon */}
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            <span>Connexion Google Sync</span>
          </button>
        </div>

        {/* Footer info: Zero-Trust Safe & Security notice */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 text-center flex items-center justify-center gap-1.5 text-[10px] text-gray-400 font-bold tracking-tight">
          <ShieldCheck className="h-3.5 w-3.5 text-[#43A047]" />
          <span>Synchronisation sécurisée SSL • Performance Lab Cloud</span>
        </div>
      </div>
    </div>
  );
}
