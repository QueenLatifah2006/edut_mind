import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, Theme } from '../types';

interface SettingsContextType {
  language: Language;
  theme: Theme;
  setLanguage: (lang: Language) => void;
  setTheme: (theme: Theme) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  fr: {
    home: "Accueil",
    favorites: "Favoris",
    profile: "Profil",
    stats: "Statistiques",
    manageCourses: "Gestion Cours",
    manageUsers: "Gestion Utilisateurs",
    logout: "Déconnexion",
    search: "Rechercher...",
    welcome: "Bonjour",
    ready: "Prêt pour votre prochaine leçon ?",
    recommended: "Recommandations pour vous",
    explore: "Explorer les contenus",
    newCourse: "Nouveau Cours",
    newUser: "Nouvel Utilisateur",
    deleteConfirm: "Voulez-vous vraiment supprimer cet élément ?",
    logoutConfirmTitle: "Déconnexion",
    logoutConfirmMessage: "Êtes-vous sûr de vouloir vous déconnecter de votre session ?",
    save: "Enregistrer",
    cancel: "Annuler",
    confirm: "Confirmer",
    delete: "Supprimer",
    edit: "Modifier"
  },
  en: {
    home: "Home",
    favorites: "Favorites",
    profile: "Profile",
    stats: "Statistics",
    manageCourses: "Course Management",
    manageUsers: "User Management",
    logout: "Logout",
    search: "Search...",
    welcome: "Hello",
    ready: "Ready for your next lesson?",
    recommended: "Recommended for you",
    explore: "Explore content",
    newCourse: "New Course",
    newUser: "New User",
    deleteConfirm: "Are you sure you want to delete this item?",
    logoutConfirmTitle: "Log Out",
    logoutConfirmMessage: "Are you sure you want to log out of your session?",
    save: "Save",
    cancel: "Cancel",
    confirm: "Confirm",
    delete: "Delete",
    edit: "Edit"
  }
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => (localStorage.getItem('lang') as Language) || 'fr');
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('theme') as Theme) || 'light');

  useEffect(() => {
    localStorage.setItem('lang', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const t = (key: string) => translations[language][key] || key;

  return (
    <SettingsContext.Provider value={{ language, theme, setLanguage, setTheme, t }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within SettingsProvider');
  return context;
};
