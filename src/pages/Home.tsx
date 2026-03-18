
import React, { useEffect, useState } from 'react';
import CourseCard from '../components/CourseCard';
import { Content, User } from '../types';
import { apiService } from '../services/apiService';

interface HomeProps {
  user: User;
  courses: Content[]; // Fallback
  onToggleFavorite: (id: string) => void;
}

const Home: React.FC<HomeProps> = ({ user, onToggleFavorite }) => {
  const [recommendedCourses, setRecommendedCourses] = useState<Content[]>([]);
  const [aiMessage, setAiMessage] = useState<string>('');
  const [allCourses, setAllCourses] = useState<Content[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        // Fix: Removed .data because apiService methods already return the mapped Content[] directly
        const [coursesRes, recsRes] = await Promise.all([
          apiService.getCourses(searchQuery),
          apiService.getRecommendations(user.id)
        ]);
        setAllCourses(coursesRes);
        setRecommendedCourses(recsRes.recommendations);
        setAiMessage(recsRes.ai_message);
      } catch (e) {
        console.error("Erreur de chargement", e);
      }
      setLoading(false);
    };
    loadData();
  }, [user.id, searchQuery]);

  
  const otherCourses = allCourses.filter(
  (course) => !recommendedCourses.some((rec) => rec.id === course.id)
);

  return (
    <div className="space-y-10 animate-fadeIn">
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">Bonjour, {user.name} 👋</h1>
          <p className="text-slate-500 font-medium"> EduSmart a analysé {allCourses.length} contenus pour vous.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 flex-1 max-w-2xl">
          <div className="relative flex-1 group">
            <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors"></i>
            <input 
              type="text"
              placeholder="Rechercher par sémantique ou catégorie..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full light:text-white pl-12 pr-4 py-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl focus:ring-4 focus:ring-indigo-500/10 focus:outline-none shadow-sm transition-all"
            />
          </div>
        </div>
      </header>

      {/* IA Recommendations Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-amber-400 to-orange-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-amber-200 dark:shadow-none">
              <i className="fa-solid fa-wand-magic-sparkles text-lg"></i>
            </div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Sélection Intelligence Artificielle</h2>
          </div>
        </div>

        {/* Bulle de dialogue Llama 3.2 */}
        {aiMessage && !loading && (
          <div className="bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900/50 p-6 rounded-[2rem] shadow-sm flex gap-4 items-start animate-slideIn">
            <div className="bg-indigo-100 dark:bg-indigo-900/40 p-3 rounded-full text-indigo-600">
              <i className="fa-solid fa-robot text-xl"></i>
            </div>
            <div>
              <p className="text-slate-700 dark:text-slate-300 italic font-medium leading-relaxed">
                "{aiMessage}"
              </p>
              <span className="text-xs font-bold text-indigo-500 uppercase mt-2 block">Analyse par Llama 3.2</span>
            </div>
          </div>
        )}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => <div key={i} className="bg-slate-200 dark:bg-slate-800 animate-pulse h-80 rounded-[2.5rem]"></div>)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {recommendedCourses.map(course => (
              <CourseCard 
                key={course.id} 
                content={course} 
                isFavorite={user.favorites.includes(course.id)}
                onToggleFavorite={onToggleFavorite}
                isRecommended={true}
              />
            ))}
          </div>
        )}
      </section>

      {/* All Content */}
      <section className="space-y-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 rounded-2xl flex items-center justify-center">
            <i className="fa-solid fa-layer-group text-lg"></i>
          </div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Bibliothèque Complète</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {otherCourses.map(course => (
            <CourseCard 
              key={course.id} 
              content={course} 
              isFavorite={user.favorites.includes(course.id)}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
