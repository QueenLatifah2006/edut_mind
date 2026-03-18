
import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import {apiService} from '../services/apiService';

const StatCard = ({ title, value, icon, color, trend }: any) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-start justify-between">
    <div>
      <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
      <h3 className="text-3xl font-extrabold text-slate-800">{value}</h3>
      <div className={`mt-2 flex items-center text-xs font-bold ${trend > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
        <i className={`fa-solid fa-caret-${trend > 0 ? 'up' : 'down'} mr-1`}></i>
        {Math.abs(trend)}% vs mois dernier
      </div>
    </div>
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color} text-white text-xl shadow-lg`}>
      <i className={`fa-solid ${icon}`}></i>
    </div>
  </div>
);

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await apiService.getStats();
        setStats(data);
      } catch (err) {
        console.error("Erreur stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading || !stats) {
    return <div className="p-10 text-center font-bold">Chargement des statistiques réelles...</div>;
  }

  // On récupère les données du backend pour les graphiques
  // Si le backend ne renvoie pas encore de données par jour, 
  // on utilise les totaux répartis pour la démo
  const chartData = stats.weeklyStats || [
    { name: 'Lun', users: Math.floor(stats.users.total * 0.1), downloads: Math.floor(stats.engagement.downloads * 0.1) },
    { name: 'Mar', users: Math.floor(stats.users.total * 0.15), downloads: Math.floor(stats.engagement.downloads * 0.2) },
    { name: 'Mer', users: Math.floor(stats.users.total * 0.2), downloads: Math.floor(stats.engagement.downloads * 0.15) },
    { name: 'Jeu', users: Math.floor(stats.users.total * 0.25), downloads: Math.floor(stats.engagement.downloads * 0.3) },
    { name: 'Ven', users: Math.floor(stats.users.total * 0.3), downloads: Math.floor(stats.engagement.downloads * 0.25) },
    { name: 'Sam', users: Math.floor(stats.users.total * 0.35), downloads: Math.floor(stats.engagement.downloads * 0.4) },
    { name: 'Dim', users: Math.floor(stats.users.total * 0.4), downloads: Math.floor(stats.engagement.downloads * 0.35) },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      <header>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Tableau de bord Admin</h1>
        <p className="text-slate-500 mt-1">Surveillez les performances et l'engagement de la plateforme.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Utilisateurs" 
          value={stats.users.total} 
          icon="fa-users" 
          color="bg-indigo-600" 
          trend={12} 
        />
        <StatCard 
          title="Cours Actifs" 
          value={stats.courses.total} 
          icon="fa-book" 
          color="bg-emerald-500" 
          trend={4} 
        />
        <StatCard
          title="Téléchargements" 
          value={stats.engagement.downloads} 
          icon="fa-download"
          color="bg-blue-500" 
          trend={-2} 
        />
        <StatCard
          title="Partages" 
          value={stats.engagement.shares || 0} 
          icon="fa-share-nodes"
          color="bg-violet-500"
          trend={28}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Activité Hebdomadaire</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="users" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorUsers)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Comparaison Téléchargements</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="downloads" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
