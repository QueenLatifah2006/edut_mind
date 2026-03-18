
import React, { useState } from 'react';
import { User, Notification, Content } from '../types';
import CourseCard from '../components/CourseCard';
import { useSettings } from '../context/SettingsContext';

interface ProfileProps {
  user: User;
  notifications: Notification[];
  favorites: Content[];
  onToggleFavorite: (id: string) => void;
  onUpdateProfile: (updatedUser: User) => void;
}

const Profile: React.FC<ProfileProps> = ({ user, notifications, favorites, onToggleFavorite, onUpdateProfile }) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'favorites' | 'settings'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState<User>({ ...user });
  const [newInterest, setNewInterest] = useState('');
  const { language, setLanguage, theme, setTheme, t } = useSettings();

  const handleSaveProfile = () => {
    onUpdateProfile(editFormData);
    setIsEditing(false);
  };

  const addInterest = () => {
    if (newInterest.trim() && !editFormData.interests.includes(newInterest.trim())) {
      setEditFormData({
        ...editFormData,
        interests: [...editFormData.interests, newInterest.trim()]
      });
      setNewInterest('');
    }
  };

  const removeInterest = (interest: string) => {
    setEditFormData({
      ...editFormData,
      interests: editFormData.interests.filter(i => i !== interest)
    });
  };

  return (
    <div className="max-w-6xl mx-auto animate-fadeIn text-slate-900 dark:text-slate-100">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Profile Header */}
        <div className="h-48 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 relative">
          <div className="absolute -bottom-16 left-8 p-1 bg-white dark:bg-slate-800 rounded-2xl shadow-xl">
            <img src={user.avatar} alt={user.name} className="w-32 h-32 rounded-xl object-cover" />
          </div>
        </div>

        <div className="pt-20 px-8 pb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
            <div>
              <h1 className="text-3xl font-extrabold">{user.name}</h1>
              <p className="text-slate-500 dark:text-slate-400 flex items-center mt-1">
                <i className="fa-solid fa-envelope mr-2 opacity-50"></i> {user.email}
                <span className="mx-3 opacity-20">|</span>
                <span className="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 text-xs font-bold px-2 py-0.5 rounded uppercase">{user.role}</span>
              </p>
            </div>
            {!isEditing && activeTab === 'profile' && (
              <button 
                onClick={() => setIsEditing(true)}
                className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
              >
                <i className="fa-solid fa-pen-to-square mr-2"></i> {t('edit')} {t('profile')}
              </button>
            )}
          </div>

          {/* Tabs */}
          <div className="flex border-b border-slate-100 dark:border-slate-800 mb-8 overflow-x-auto whitespace-nowrap scrollbar-hide">
            {[
              { id: 'profile', label: 'Informations', icon: 'fa-user' },
              { id: 'notifications', label: 'Notifications', icon: 'fa-bell' },
              { id: 'favorites', label: 'Favoris', icon: 'fa-heart' },
              { id: 'settings', label: 'Paramètres', icon: 'fa-gear' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id as any); setIsEditing(false); }}
                className={`flex items-center space-x-2 px-6 py-4 border-b-2 transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                <i className={`fa-solid ${tab.icon}`}></i>
                <span className="font-semibold">{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="min-h-[400px]">
            {activeTab === 'profile' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl border border-slate-100 dark:border-slate-700">
                    <h3 className="text-xl font-bold mb-6 flex items-center">
                      <i className="fa-solid fa-address-card mr-3 text-indigo-500"></i>
                      Détails personnels
                    </h3>
                    
                    {isEditing ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-sm font-bold text-slate-500">Nom complet</label>
                            <input 
                              type="text" 
                              value={editFormData.name}
                              onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-sm font-bold text-slate-500">Email</label>
                            <input 
                              type="email" 
                              value={editFormData.email}
                              onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                          </div>
                        </div>
                        <div className="flex gap-4 pt-4">
                          <button 
                            onClick={handleSaveProfile}
                            className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 dark:shadow-none"
                          >
                            {t('save')}
                          </button>
                          <button 
                            onClick={() => { setIsEditing(false); setEditFormData({ ...user }); }}
                            className="flex-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 py-3 rounded-xl font-bold hover:bg-slate-300 transition-all"
                          >
                            {t('cancel')}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Nom complet</p>
                          <p className="text-lg font-semibold">{user.name}</p>
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Email</p>
                          <p className="text-lg font-semibold">{user.email}</p>
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Membre depuis</p>
                          <p className="text-lg font-semibold">{new Date(user.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl border border-slate-100 dark:border-slate-700">
                    <h3 className="text-xl font-bold mb-6 flex items-center">
                      <i className="fa-solid fa-heart-pulse mr-3 text-rose-500"></i>
                      Centres d'intérêt
                    </h3>
                    
                    <div className="flex flex-wrap gap-2 mb-6">
                      {(isEditing ? editFormData.interests : user.interests).map((interest) => (
                        <span 
                          key={interest} 
                          className="group px-4 py-2 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 rounded-xl border border-slate-100 dark:border-slate-700 font-medium flex items-center shadow-sm"
                        >
                          {interest}
                          {isEditing && (
                            <button 
                              onClick={() => removeInterest(interest)}
                              className="ml-2 text-slate-300 hover:text-rose-500 transition-colors"
                            >
                              <i className="fa-solid fa-circle-xmark"></i>
                            </button>
                          )}
                        </span>
                      ))}
                    </div>

                    {isEditing && (
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder="Ajouter un intérêt (ex: Machine Learning)"
                          value={newInterest}
                          onChange={(e) => setNewInterest(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && addInterest()}
                          className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                        <button 
                          onClick={addInterest}
                          className="px-6 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all"
                        >
                          <i className="fa-solid fa-plus"></i>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-indigo-600 rounded-3xl p-6 text-white shadow-xl shadow-indigo-100 dark:shadow-none">
                    <h3 className="text-lg font-bold mb-4">Progression globale</h3>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm opacity-80">Niveau 5</span>
                      <span className="text-sm font-bold">1,250 XP</span>
                    </div>
                    <div className="w-full bg-white/20 rounded-full h-2 mb-4">
                      <div className="bg-white h-full rounded-full" style={{ width: '65%' }}></div>
                    </div>
                    <p className="text-xs opacity-80">Encore 250 XP pour atteindre le niveau 6 !</p>
                  </div>

                  <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm">
                    <h3 className="text-lg font-bold mb-4">Statistiques</h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Cours terminés</span>
                        <span className="font-bold">24</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Temps d'étude</span>
                        <span className="font-bold">42h</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Certificats</span>
                        <span className="font-bold">12</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-4 animate-fadeIn">
                {notifications.map((notif) => (
                  <div key={notif.id} className={`p-4 rounded-2xl border ${notif.read ? 'bg-white border-slate-100 dark:bg-slate-900 dark:border-slate-800' : 'bg-indigo-50/50 border-indigo-100 dark:bg-indigo-900/10 dark:border-indigo-900/30'} flex items-start space-x-4`}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${notif.read ? 'bg-slate-100 text-slate-400 dark:bg-slate-800' : 'bg-indigo-600 text-white'}`}>
                      <i className={`fa-solid ${notif.read ? 'fa-check' : 'fa-bell'}`}></i>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-bold text-slate-800 dark:text-slate-200">{notif.title}</h4>
                        <span className="text-xs text-slate-400">{notif.date}</span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400">{notif.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'favorites' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fadeIn">
                {favorites.length > 0 ? (
                  favorites.map(course => (
                    <CourseCard 
                      key={course.id} 
                      content={course} 
                      isFavorite={true}
                      onToggleFavorite={onToggleFavorite}
                    />
                  ))
                ) : (
                  <div className="col-span-full text-center py-20">
                    <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 text-slate-200 dark:text-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="fa-solid fa-heart text-4xl"></i>
                    </div>
                    <p className="text-slate-400">Vous n'avez pas encore de favoris.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="max-w-md space-y-8 animate-fadeIn">
                <div className="space-y-4">
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Langue de l'interface</label>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setLanguage('fr')}
                      className={`flex-1 p-3 rounded-xl border font-semibold transition-all ${language === 'fr' ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}
                    >
                      Français (FR)
                    </button>
                    <button 
                      onClick={() => setLanguage('en')}
                      className={`flex-1 p-3 rounded-xl border font-semibold transition-all ${language === 'en' ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}
                    >
                      English (EN)
                    </button>
                  </div>
                </div>
                <div className="space-y-4">
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Thème de l'application</label>
                  <div className="flex gap-4">
                    <button 
                      onClick={() => setTheme('light')}
                      className={`flex-1 p-4 border-2 rounded-2xl flex flex-col items-center transition-all ${theme === 'light' ? 'border-indigo-600 bg-indigo-50/10' : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800'}`}
                    >
                      <i className={`fa-solid fa-sun mb-2 text-2xl ${theme === 'light' ? 'text-amber-500' : 'text-slate-400'}`}></i>
                      <span className="font-bold">Clair</span>
                    </button>
                    <button 
                      onClick={() => setTheme('dark')}
                      className={`flex-1 p-4 border-2 rounded-2xl flex flex-col items-center transition-all ${theme === 'dark' ? 'border-indigo-600 bg-indigo-900/10' : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800'}`}
                    >
                      <i className={`fa-solid fa-moon mb-2 text-2xl ${theme === 'dark' ? 'text-indigo-400' : 'text-slate-400'}`}></i>
                      <span className="font-bold">Sombre</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
