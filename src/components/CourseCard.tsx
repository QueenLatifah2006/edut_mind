
import React from 'react';
import { Content } from '../types';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../services/apiService';

interface CourseCardProps {
  content: Content;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  isRecommended?: boolean;
}

const CourseCard: React.FC<CourseCardProps> = ({ content, isFavorite, onToggleFavorite, isRecommended }) => {
     const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(`/course/${content.id}`);
  };

   const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!content.url || content.url === "#") {
      alert("Erreur : Aucun fichier attaché à ce cours.");
      return;
    }

    try {
      await apiService.updateStats(content.id, 'downloads');
      
      // Déclenche le téléchargement
      const link = document.createElement('a');
      link.href = content.url;
      link.setAttribute('download', `${content.title}`);
      link.target = "_blank";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Erreur téléchargement", err);
    }
  };

   const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Empêche d'ouvrir la page du cours
    
    const shareData = {
      title: content.title,
      text: `Découvre ce cours sur EduSmart : ${content.title}`,
      url: window.location.origin + `/#/course/${content.id}`
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData); // Ouvre le menu natif du téléphone/PC
        await apiService.updateStats(content.id, 'shares');
      } else {
        // Fallback si le navigateur ne supporte pas le partage natif
        await navigator.clipboard.writeText(shareData.url);
        alert("Lien du cours copié ! Vous pouvez l'envoyer sur vos réseaux.");
      }
    } catch (err) {
      console.log("Partage annulé");
    }
  };

  return (
    <div onClick={handleCardClick} className="group bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 relative">
       {/* Badge IA : Visible uniquement si recommandé par le moteur RAG */}
      
      {isRecommended && (
        <div className="absolute top-4 left-4 z-10 bg-amber-400 text-amber-900 text-xs font-bold px-3 py-1.5 rounded-full flex items-center shadow-md animate-pulse">
          <i className="fa-solid fa-star mr-1"></i> IA Recommandé
        </div>
      )}
        {/* Type de contenu (Badge en haut à droite) */}
      
      <div className="absolute top-4 right-4 z-10 bg-white/20 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded-lg border border-white/30">
        {content.type === 'VIDEO' ? <i className="fa-solid fa-play mr-1"></i> : <i className="fa-solid fa-file-pdf mr-1"></i>}
        {content.type}
      </div>

      <div className="relative aspect-video overflow-hidden">
        <img 
          src={content.thumbnail} 
          alt={content.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
          <span className="text-white text-xs font-medium bg-white/20 backdrop-blur-md px-3 py-1 rounded-full">
            {content.category}
          </span>
        </div>
      </div>

      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-slate-800 line-clamp-1 group-hover:text-indigo-600 transition-colors">
            {content.title}
          </h3>
          <button 
            onClick={() => onToggleFavorite(content.id)}
            className={`p-2 rounded-full transition-colors ${isFavorite ? 'text-rose-500 bg-rose-50' : 'text-slate-300 hover:text-rose-500'}`}
          >
            <i className={`fa-${isFavorite ? 'solid' : 'regular'} fa-heart`}></i>
          </button>
        </div>
        
        <p className="text-slate-500 text-sm line-clamp-2 mb-4 h-10">
          {content.description}
        </p>

        <div className="flex items-center justify-between pt-4 border-t border-slate-50">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 text-xs font-bold">
              {content.author[0]}
            </div>
            <span className="text-xs font-medium text-slate-600">{content.author}</span>
          </div>
          <div className="flex space-x-2">
            <button onClick={handleShare}  title="Partager" className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
              <i className="fa-solid fa-share-nodes"></i>
            </button>
            <button onClick={handleDownload} title="Télécharger" className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
              <i className="fa-solid fa-download"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
