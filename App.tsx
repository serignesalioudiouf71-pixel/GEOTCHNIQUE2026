
import React, { useState, useEffect } from 'react';
import { Project, Survey } from './types';
import Dashboard from './components/Dashboard';
import FieldEntry from './components/FieldEntry';
import LabManager from './components/LabManager';
import LoginScreen from './components/LoginScreen';
import Management from './components/Management'; // Import Management component
import { db } from './services/db'; 
import { LayoutDashboard, Drill, Microscope, FileText, Menu, X, LogOut, Database, Users, CreditCard, Crown } from 'lucide-react';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // State for data loaded from DB
  const [projects, setProjects] = useState<Project[]>([]);
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Check session on mount
  useEffect(() => {
    if (db.hasSession()) {
        const session = db.getSession();
        setCurrentUser(session);
        setIsAuthenticated(true);
    }
  }, []);

  // Load Data when authenticated
  useEffect(() => {
    if (isAuthenticated) {
        const loadDbData = async () => {
            setLoadingData(true);
            try {
                const [loadedProjects, loadedSurveys] = await Promise.all([
                    db.getProjects(),
                    db.getSurveys()
                ]);
                setProjects(loadedProjects);
                setSurveys(loadedSurveys);
            } catch (error) {
                console.error("Failed to load database:", error);
            } finally {
                setLoadingData(false);
            }
        };
        loadDbData();
    }
  }, [isAuthenticated]);

  const handleLogin = async () => {
      const session = db.getSession();
      setCurrentUser(session);
      setIsAuthenticated(true);
  }

  const handleLogout = async () => {
    await db.clearSession();
    setIsAuthenticated(false);
    setCurrentUser(null);
    setActiveTab('dashboard');
  };

  const refreshData = async () => {
      const s = await db.getSurveys();
      setSurveys(s);
      const p = await db.getProjects();
      setProjects(p);
  };

  const NavItem = ({ id, label, icon: Icon }: any) => (
    <button
      onClick={() => { setActiveTab(id); setMobileMenuOpen(false); }}
      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors mb-1 ${
        activeTab === id 
        ? 'bg-geo-600 text-white shadow-md' 
        : 'text-gray-300 hover:bg-geo-800 hover:text-white'
      }`}
    >
      <Icon className="w-5 h-5" />
      <span className="font-medium">{label}</span>
    </button>
  );

  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  // Helper to get initials
  const getInitials = (email: string) => {
    if (!email) return '??';
    const parts = email.split('@')[0].split('.');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0].slice(0, 2).toUpperCase();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row font-sans">
      
      {/* Mobile Header */}
      <div className="md:hidden bg-geo-900 text-white p-4 flex justify-between items-center shadow-lg z-20 sticky top-0">
        <div className="font-bold text-lg tracking-wide">Ndiouroul<span className="text-geo-300">Geo</span></div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-10 w-64 bg-geo-900 text-white transform transition-transform duration-300 ease-in-out
        md:relative md:translate-x-0 flex flex-col
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 border-b border-geo-800 hidden md:block">
          <h1 className="text-2xl font-bold tracking-tight">Ndiouroul<span className="text-geo-300">Geo</span></h1>
          <p className="text-[10px] text-geo-400 mt-1 uppercase tracking-widest font-bold">Ndiouroul Engineering</p>
        </div>

        <nav className="flex-1 p-4 overflow-y-auto">
          <div className="mb-2 px-4 text-xs font-semibold text-geo-500 uppercase tracking-wider">Opérations</div>
          <NavItem id="dashboard" label="Tableau de Bord" icon={LayoutDashboard} />
          <NavItem id="field" label="Saisie Terrain" icon={Drill} />
          <NavItem id="lab" label="Laboratoire" icon={Microscope} />
          <NavItem id="reports" label="Rapports" icon={FileText} />

          <div className="mt-6 mb-2 px-4 text-xs font-semibold text-geo-500 uppercase tracking-wider">Gestion Entr.</div>
          <NavItem id="subscription" label="Abonnement" icon={Crown} />
          <NavItem id="billing" label="Facturation" icon={CreditCard} />
          <NavItem id="admin" label="Administration" icon={Users} />
        </nav>

        <div className="p-4 border-t border-geo-800">
           <div className="mb-4 flex items-center gap-2 text-[10px] text-geo-400 bg-geo-950 p-2 rounded border border-geo-800">
             <Database className="w-3 h-3 text-green-500" />
             <span>Serveur Ndiouroul: Connecté</span>
           </div>
           <div className="flex items-center gap-3 px-4 py-3 text-geo-200">
              <div className="w-8 h-8 rounded-full bg-geo-700 flex items-center justify-center font-bold text-xs">
                 {getInitials(currentUser?.user)}
              </div>
              <div className="flex-1 min-w-0">
                 <p className="text-sm font-medium text-white truncate">{currentUser?.user?.split('@')[0] || 'Utilisateur'}</p>
                 <p className="text-[10px] opacity-70 uppercase font-bold tracking-tighter">{currentUser?.role || 'Membre'}</p>
              </div>
              <button 
                onClick={handleLogout}
                className="p-1 hover:bg-geo-800 rounded transition-colors text-geo-300 hover:text-white"
                title="Se déconnecter"
              >
                <LogOut className="w-4 h-4" />
              </button>
           </div>
           <div className="mt-2 text-center">
              <p className="text-[9px] text-geo-500 font-medium tracking-tight">
                &copy; 2024 Ndiouroul Engineering Suite
              </p>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-[calc(100vh-64px)] md:h-screen overflow-y-auto p-4 md:p-8 relative">
        
        {loadingData && (
            <div className="absolute inset-0 bg-white/80 z-50 flex items-center justify-center backdrop-blur-sm">
                <div className="flex flex-col items-center">
                    <div className="w-8 h-8 border-4 border-geo-600 border-t-transparent rounded-full animate-spin mb-2"></div>
                    <p className="text-geo-800 font-medium">Synchronisation Base de Données...</p>
                </div>
            </div>
        )}

        {activeTab === 'dashboard' && (
          <Dashboard 
            projects={projects} 
            surveys={surveys} 
            navigateTo={setActiveTab} 
          />
        )}

        {activeTab === 'field' && (
          <FieldEntry 
            projects={projects} 
            onSurveySaved={() => {
                refreshData();
                setActiveTab('dashboard'); // Redirect to dashboard after "Save & Close"
            }} 
          />
        )}

        {activeTab === 'lab' && (
          <LabManager />
        )}

        {activeTab === 'reports' && (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
             <FileText className="w-16 h-16 mb-4 text-gray-300" />
             <h2 className="text-xl font-bold text-gray-700">Module de Rapports</h2>
             <p className="max-w-md text-center mt-2">
               Génération de PDF, exports Excel et logs de sondage. 
               Fonctionnalité disponible après synchronisation des données.
             </p>
          </div>
        )}

        {/* Management Views */}
        {(activeTab === 'admin' || activeTab === 'billing' || activeTab === 'subscription') && (
            <Management view={activeTab as any} />
        )}

      </main>

      {/* Overlay for mobile */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-0 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
