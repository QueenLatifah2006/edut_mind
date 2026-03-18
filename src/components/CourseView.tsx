import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiService } from '../services/apiService';
import { Content, User } from '../types';
import { ArrowLeft, Download, Share2, Heart, Clock, FileText, PlayCircle } from 'lucide-react';

interface CourseViewProps {
  user: User;
}

const CourseView: React.FC<CourseViewProps> = ({ user }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Content | null>(null);
  const [loading, setLoading] = useState(true);

  // --- LOGIQUE IA : TRACKING DU TEMPS PASSÉ ---
  useEffect(() => {
    const startTime = Date.now();

    // Fonction de nettoyage exécutée quand l'utilisateur quitte la page
    return () => {
      const endTime = Date.now();
      const timeSpentSeconds = Math.floor((endTime - startTime) / 1000);

      if (course && timeSpentSeconds > 10) { // On track si > 10 secondes pour le test
        console.log(`IA: Analyse du temps passé sur ${course.category}: ${timeSpentSeconds}s`);
        apiService.trackInterest(user.id, course.category, timeSpentSeconds);
      }
    };
  }, [course, user.id]);

  // Chargement du cours au montage
  useEffect(() => {
    const loadCourse = async () => {
      try {
        if (!id) {
          setLoading(false);
          return;
        }
        const data = await apiService.getCourseById(id);
        setCourse(data);
      } catch (err) {
        console.error("Erreur chargement cours", err);
      } finally {
        setLoading(false);
      }
    };
    loadCourse();
  }, [id]);

  if (loading) return <div className="p-10 text-center font-bold text-indigo-600">Chargement du contenu...</div>;
  if (!course) return <div className="p-10 text-center">Cours introuvable.</div>;
  
  // --- LOGIQUE DE TÉLÉCHARGEMENT ---
const handleDownload = async () => {
  if (!course || !course.url || course.url === "#") {
    alert("Erreur : Aucun fichier attaché à ce cours.");
    return;
  }

  try {
    // Mise à jour des statistiques via l'ID du cours
    await apiService.updateStats(course.id, 'downloads');

    // Déclenche le téléchargement
    const link = document.createElement('a');
    link.href = course.url;
    link.setAttribute('download', `${course.title}`);
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (err) {
    console.error("Erreur téléchargement", err);
  }
};

// --- LOGIQUE DE PARTAGE ---
const handleShare = async () => {
  if (!course) return;

  const shareData = {
    title: course.title,
    text: `Découvre ce cours sur EduSmart : ${course.title}`,
    url: window.location.origin + `/#/course/${course.id}`
  };

  try {
    if (navigator.share) {
      await navigator.share(shareData);
      await apiService.updateStats(course.id, 'shares');
    } else {
      await navigator.clipboard.writeText(shareData.url);
      alert("Lien du cours copié !");
    }
  } catch (err) {
    console.log("Partage annulé");
  }
};

  return (
    <div className="min-vh-100 bg-slate-50 dark:bg-slate-950 p-4">
      <div className="container-fluid max-w-7xl mx-auto">
        
        {/* Barre de navigation haute */}
        <button 
          onClick={() => navigate(-1)}
          className="btn bg-white dark:bg-slate-900 shadow-sm rounded-xl mb-6 flex items-center gap-2 hover:text-indigo-600 transition-all border-0 px-4 py-2"
        >
          <ArrowLeft size={20} /> Retour à la bibliothèque
        </button>

        <div className="row g-4">
          {/* COLONNE GAUCHE : LE CONTENU (VIDÉO OU PDF) */}
          <div className="col-lg-8">
            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-sm overflow-hidden border border-slate-100 dark:border-slate-800">
              <div className="aspect-video bg-black flex items-center justify-center relative">
                {course.type === 'VIDEO' ? (
                  <video 
                    controls 
                    controlsList="nodownload"
                    className="w-full h-full"
                    poster={course.thumbnail}
                  >
                    <source src={course.url} type="video/mp4" />
                    Votre navigateur ne supporte pas la lecture de vidéos.
                  </video>
                ) : (
                  <div className="flex flex-col items-center text-white p-10 text-center">
                    <FileText size={80} className="text-indigo-400 mb-4" />
                    <h3 className="text-2xl font-bold mb-4">{course.title}</h3>
                    <p className="mb-6 text-slate-400">Ce document est prêt pour la lecture.</p>
                    <a href={course.url} target="_blank" rel="noreferrer" className="btn btn-indigo px-8 py-3 rounded-2xl font-bold">
                      Ouvrir le document PDF
                    </a>
                  </div>
                )}
              </div>
              
              <div className="p-8">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <span className="badge bg-indigo-100 text-indigo-600 px-3 py-2 rounded-lg mb-3 uppercase tracking-wider font-bold text-[10px]">
                      {course.category}
                    </span>
                    <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">
                      {course.title}
                    </h1>
                  </div>
                  <div className="flex gap-2">
                    <button className="btn btn-light rounded-xl p-3"><Heart size={20} /></button>
                    <button onClick={handleShare} className="btn btn-light rounded-xl p-3"><Share2 size={20} /></button>
                    <button onClick={handleDownload} className="btn btn-light rounded-xl p-3 text-indigo-600"><Download size={20} /></button>
                  </div>
                </div>

                <h5 className="font-bold mb-3">À propos de ce cours</h5>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-lg">
                  {course.description}
                </p>
              </div>
            </div>
          </div>

          {/* COLONNE DROITE : INFOS & IA INSIGHTS */}
          <div className="col-lg-4">
            <div className="space-y-6">
              {/* Carte Auteur */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                <h6 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Formateur</h6>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white text-xl font-bold">
                    {course.author?.[0] ?? ''}
                  </div>
                  <div>
                    <div className="font-black text-slate-800 dark:text-white">{course.author}</div>
                    <div className="text-sm text-slate-500">Expert en {course.category}</div>
                  </div>
                </div>
              </div>

              {/* IA Insight Box */}
              <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-6 rounded-[2rem] text-white shadow-xl shadow-indigo-200 dark:shadow-none relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-3">
                    <Clock size={18} />
                    <span className="text-xs font-bold uppercase tracking-tighter">Analyse IA en cours</span>
                  </div>
                  <p className="text-sm opacity-90 leading-relaxed font-medium">
                    L'IA analyse votre temps d'apprentissage sur cette discipline pour personnaliser vos prochaines recommandations.
                  </p>
                </div>
                <div className="absolute -bottom-4 -right-4 opacity-10">
                  <PlayCircle size={120} />
                </div>
              </div>

              {/* Statistiques du cours */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                <h6 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Engagement</h6>
                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Vues</span>
                    <span className="font-bold">{course.stats?.views || 0}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Téléchargements</span>
                    <span className="font-bold">{course.stats?.downloads || 0}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseView;