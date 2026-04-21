import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useData } from '../data';
import { getNumericKeys } from '../analytics';

export default function Home() {
  const { cities } = useData();
  
  const numAnalyses = getNumericKeys().length;
  
  return (
    <div className="relative isolate px-6 lg:px-8">
      {/* Background Matrix/Constellation pure CSS */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-[#0a0a0f] to-[#0a0a0f]">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
      </div>

      <div className="mx-auto max-w-4xl py-20 sm:py-32 lg:py-24 text-center relative">
        <motion.div 
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.8 }}
        >
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl mb-8">
            <span className="text-gradient drop-shadow-2xl">TPINF232 EC2</span>
          </h1>
          <p className="mt-6 text-xl leading-8 text-[var(--text-secondary)]">
            Analysez la qualité de vie urbaine avec la puissance des données.
            Cette plateforme offre une analyse descriptive complète, avec des visualisations interactives magnifiques.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Link
              to="/collect"
              className="btn-primary"
            >
              Commencer la collecte
            </Link>
            <Link to="/import" className="btn-outline">
              Importer CSV
            </Link>
          </div>
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1 }}
        className="mx-auto max-w-7xl mt-16 sm:mt-24 lg:mt-32"
      >
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Métriques clés</h2>
        </div>
        <dl className="grid grid-cols-1 gap-x-8 gap-y-16 text-center lg:grid-cols-4">
          <div className="max-w-xs mx-auto flex flex-col gap-y-4 glass-card p-8 w-full">
            <dt className="text-base leading-7 text-[var(--text-secondary)]">Villes Analysées</dt>
            <dd className="order-first text-5xl font-semibold tracking-tight text-white mb-2">{cities.length}</dd>
          </div>
          <div className="max-w-xs mx-auto flex flex-col gap-y-4 glass-card p-8 w-full">
            <dt className="text-base leading-7 text-[var(--text-secondary)]">Pays Couverts</dt>
            <dd className="order-first text-5xl font-semibold tracking-tight text-white mb-2">
              {new Set(cities.map(c => c.country)).size}
            </dd>
          </div>
          <div className="max-w-xs mx-auto flex flex-col gap-y-4 glass-card p-8 w-full">
            <dt className="text-base leading-7 text-[var(--text-secondary)]">Variables</dt>
            <dd className="order-first text-5xl font-semibold tracking-tight text-white mb-2">{numAnalyses}</dd>
          </div>
          <div className="max-w-xs mx-auto flex flex-col gap-y-4 glass-card p-8 w-full">
            <dt className="text-base leading-7 text-[var(--text-secondary)]">Modèles Stat.</dt>
            <dd className="order-first text-5xl font-semibold tracking-tight text-white mb-2">5+</dd>
          </div>
        </dl>
      </motion.div>
      
      <motion.div 
         initial={{ opacity: 0, y: 30 }}
         whileInView={{ opacity: 1, y: 0 }}
         viewport={{ once: true }}
         transition={{ duration: 0.8 }}
         className="mx-auto max-w-7xl mt-32 sm:mt-40 mb-32"
      >
        <div className="grid md:grid-cols-3 gap-8">
          <div className="glass-card p-10 flex flex-col items-center text-center">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-xl font-bold mb-4">Collectez</h3>
            <p className="text-[var(--text-secondary)]">Saisissez les données urbaines manuellement via un formulaire optimisé ou importez directement un fichier CSV/Excel.</p>
          </div>
          <div className="glass-card p-10 flex flex-col items-center text-center">
             <div className="text-4xl mb-4">🔍</div>
            <h3 className="text-xl font-bold mb-4">Analysez</h3>
            <p className="text-[var(--text-secondary)]">Appliquez des algorithmes statistiques allant de la description basique (moyenne, écart-type) à la modélisation (PCA, K-Means).</p>
          </div>
          <div className="glass-card p-10 flex flex-col items-center text-center">
             <div className="text-4xl mb-4">📈</div>
            <h3 className="text-xl font-bold mb-4">Visualisez</h3>
            <p className="text-[var(--text-secondary)]">Explorez les données via des tableaux de bord interactifs modernes conçus spécifiquement pour l'analyse de données complexes.</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
