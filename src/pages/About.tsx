import { motion } from 'motion/react';

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <motion.div initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} className="glass-card p-10 backdrop-blur-xl">
        <div className="flex items-center gap-4 mb-8">
           <div className="text-5xl">🏙️</div>
           <div>
             <h1 className="text-3xl font-bold font-mono tracking-tighter text-gradient">TPINF232 EC2</h1>
             <p className="text-[var(--text-secondary)]">Plateforme avancée d'analyse de la qualité de vie urbaine.</p>
           </div>
        </div>

        <div className="prose prose-invert max-w-none text-gray-300">
          <h3 className="text-xl font-bold text-white mb-4 border-b border-white/10 pb-2">À Propos du Projet</h3>
          <p className="mb-6">
            Ce projet est réalisé dans le cadre du <strong>TP INF 232 Analyse de données</strong>.
            Il vise à démontrer l'application pratique des concepts statistiques mathématiques et d'analyse de données 
            sur un jeu de données complexe du monde réel.
          </p>
          
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div>
              <h4 className="font-bold text-white mb-3 text-purple-300">Concepts Appliqués</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>Statistiques descriptives</li>
                <li>Détection d'Outliers (IQR)</li>
                <li>Matrices de Corrélation</li>
                <li>Régression Linéaire Simple</li>
                <li>Régression Linéaire Multiple</li>
                <li>Réduction de Dimensionnalité (ACP/PCA)</li>
                <li>Classification Non-Supervisée (K-Means)</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-3 text-cyan-300">Technologies (Adaptation Build)</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>TypeScript & React (UI & Logique)</li>
                <li>Tailwind CSS (Stylisation premium)</li>
                <li>Recharts (Visualisation de données)</li>
                <li>simple-statistics (Mathématiques)</li>
                <li>ml-pca & ml-kmeans (Machine Learning)</li>
              </ul>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 p-6 rounded-xl mt-8">
             <h4 className="font-bold text-white mb-2">Crédits</h4>
             <div className="grid grid-cols-2 gap-4 text-sm mt-4">
                <div>
                   <span className="text-gray-500">Étudiant :</span><br/>
                   <span className="font-bold">DONGMO NGUEMO GEROME</span>
                </div>
                <div>
                   <span className="text-gray-500">Matricule :</span><br/>
                   <span className="font-mono bg-black/50 px-2 py-1 rounded">23V2130</span>
                </div>
                <div>
                   <span className="text-gray-500">Enseignant :</span><br/>
                   <span className="font-bold">DOCTEUR NDOM</span>
                </div>
                <div>
                   <span className="text-gray-500">UE :</span><br/>
                   <span className="font-bold">INF 232 (ANALYSE DE DONNEE)</span>
                </div>
             </div>
          </div>
          
          <div className="mt-8 text-xs text-gray-500 text-center">
            * Note : Bien que le cahier des charges initial spécifie Flask/Python, cette version a été recompilée en TypeScript/React 
            affichable nativement en Full-Static pour maximiser la réactivité de l'application. 
          </div>
        </div>
      </motion.div>
    </div>
  );
}
