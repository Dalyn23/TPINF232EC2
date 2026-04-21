import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { DataProvider } from './data';
import { LayoutDashboard, Database, PlusCircle, BarChart3, Info, Building2 } from 'lucide-react';
import { useEffect, useState } from 'react';

// Pages
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Collect from './pages/Collect';
import Analysis from './pages/Analysis';
import ImportData from './pages/ImportData';
import About from './pages/About';

function Navbar() {
  const location = useLocation();

  const links = [
    { name: 'Tableau de bord', path: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { name: 'Collecte de données', path: '/collect', icon: <PlusCircle className="w-5 h-5" /> },
    { name: 'Import CSV', path: '/import', icon: <Database className="w-5 h-5" /> },
    { name: 'Analyse Descriptive', path: '/analysis', icon: <BarChart3 className="w-5 h-5" /> },
    { name: 'À Propos', path: '/about', icon: <Info className="w-5 h-5" /> },
  ];

  return (
    <aside className="w-64 flex flex-col gap-8 shrink-0">
      <div className="flex items-center gap-3 px-2">
        <Link to="/" className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00d4ff] to-[#7c3aed] flex items-center justify-center shadow-lg shadow-cyan-500/20">
          <span className="text-xl">🏙️</span>
        </Link>
        <h1 className="text-xl font-bold tracking-tight text-gradient">TPINF232 EC2</h1>
      </div>
      <nav className="flex flex-col gap-2">
        {links.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive 
                  ? 'bg-white/5 border border-white/10 text-cyan-400' 
                  : 'text-slate-400 hover:bg-white/5'
              }`}
            >
              {link.icon}
              {link.name}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto glass-card p-4 rounded-2xl">
        <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">Étudiant</p>
        <p className="text-sm font-medium">Gerome DONGMO</p>
        <p className="text-[10px] text-slate-400">Matricule: 23V2130</p>
      </div>
    </aside>
  );
}

function Footer() {
  return (
    <footer className="w-full border-t border-white/5 py-8 mt-20">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <p className="text-[var(--text-secondary)] text-sm">
          TP INF 232 Analyse de données 2026<br/>
          Nom: DONGMO NGUEMO GEROME | Matricule: 23V2130 | Pr NDOM
        </p>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <DataProvider>
      <Router>
        <div className="flex h-screen w-full p-6 gap-6 text-slate-200 antialiased overflow-hidden selection:bg-[#7c3aed] selection:text-white">
          <Navbar />
          <main className="flex-1 flex flex-col gap-6 overflow-y-auto">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/collect" element={<Collect />} />
              <Route path="/import" element={<ImportData />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/analysis" element={<Analysis />} />
              <Route path="/about" element={<About />} />
            </Routes>
            <Footer />
          </main>
        </div>
      </Router>
    </DataProvider>
  );
}