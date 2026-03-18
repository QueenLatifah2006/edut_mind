
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import AdminDashboard from './pages/AdminDashboard';
import AdminCourses from './pages/AdminCourses';
import AdminUsers from './pages/AdminUsers';
import Profile from './pages/Profile';
import CourseView from './components/CourseView';
import CourseCard from './components/CourseCard';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { User, Content, Notification } from './types';
import { apiService } from './services/apiService';

const AppContent: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [courses, setCourses] = useState<Content[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useSettings();

  const [authStep, setAuthStep] = useState<'login' | 'signup' | 'app'>('login');
  const [loginEmail, setLoginEmail] = useState('admin@edusmart.ai');
  const [signupName, setSignupName] = useState('');
  const [signupPhoto, setSignupPhoto] = useState<string>('https://picsum.photos/id/64/200/200');
  const [isSyncing, setIsSyncing] = useState(false);

  // Initialize Auth
  useEffect(() => {
    const initialize = async () => {
      setLoading(true);
      const savedUser = localStorage.getItem('user');

      if (savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser);
          const freshUser = await apiService.login(parsedUser.email);
          setUser(freshUser);
          setAuthStep('app');
          loadAppData(freshUser.id);
        } catch (e) {
          localStorage.removeItem('user');
          setAuthStep('login');
        }
      }
      setLoading(false);
    };
    initialize();
  }, []);

  const loadAppData = async (userId: string) => {
    try {
      const [coursesData, usersData, notifsData] = await Promise.all([
        apiService.getCourses(),
        apiService.getUsers(),
        apiService.getNotifications(userId)
      ]);
      setCourses(coursesData);
      setAllUsers(usersData);
      setNotifications(notifsData);
    } catch (e) {
      console.error("Erreur de synchronisation des données", e);
    }
  };
  const deleteCourse = async (id: string) => {
  try {
    await apiService.deleteCourse(id);
    // On met à jour l'interface immédiatement en filtrant la liste
    setCourses(prev => prev.filter(c => c.id !== id));
    alert("Cours supprimé !");
  } catch (err) {
    console.error("Erreur suppression", err);
  }
};

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSyncing(true);
    try {
      const loggedUser = await apiService.login(loginEmail);
      setUser(loggedUser);
      setAuthStep('app');
      localStorage.setItem('user', JSON.stringify(loggedUser));
      await loadAppData(loggedUser.id);
    } catch (e) {
      alert("Erreur de connexion : Vérifiez votre email ou si le serveur est lancé.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSyncing(true);
    try {
      const newUser = await apiService.signup({
        name: signupName,
        email: loginEmail,
        role: 'STUDENT',
        avatar: signupPhoto,
        interests: ['Général']
      });
      setUser(newUser);
      setAuthStep('app');
      localStorage.setItem('user', JSON.stringify(newUser));
      await loadAppData(newUser.id);
    } catch (e) {
      alert("Erreur lors de l'inscription.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setAuthStep('login');
    localStorage.removeItem('user');
  };

  const toggleFavorite = async (courseId: string) => {
    if (!user) return;
    try {
      const updatedUser = await apiService.toggleFavorite(user.id, courseId);
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (e) {
      console.error("Erreur favoris", e);
    }
  };

  const deleteUser = async (id: string) => {
  try {
    await apiService.deleteUser(id);
    setAllUsers(prev => prev.filter(u => u.id !== id)); // Mise à jour UI
    alert("Utilisateur supprimé");
  } catch (e) {
    alert("Erreur lors de la suppression");
  }
};
const handleUpdateCourse = async (id: string, formData: FormData) => {
  try {
    const updated = await apiService.updateCourse(id, formData);
    // On remplace l'ancien cours par le nouveau dans la liste
    setCourses(prev => prev.map(c => c.id === id ? updated : c));
    alert("Cours mis à jour avec succès !");
  } catch (e) {
    alert("Erreur lors de la modification");
  }
};

// 2. Ajouter un cours (Reçoit un FormData)
const addCourse = async (formData: FormData) => {
  try {
    const newCourse = await apiService.addCourse(formData);
    setCourses(prev => [newCourse, ...prev]); // Ajoute en haut de liste
  } catch (e) {
    alert("Erreur ajout cours");
  }
};

// 3. Ajouter un étudiant (Admin)
const addStudent = async (studentData: any) => {
  try {
    const newStudent = await apiService.createStudent(studentData);
    setAllUsers(prev => [...prev, newStudent]);
    alert("Étudiant ajouté");
  } catch (e) {
    alert("Erreur ajout étudiant");
  }
};

 

  const updateUser = async (u: User) => {
    const updated = await apiService.updateUser(u.id, u);
    setAllUsers(prev => prev.map(usr => usr.id === updated.id ? updated : usr));
    if (user && user.id === updated.id) {
      setUser(updated);
      localStorage.setItem('user', JSON.stringify(updated));
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold animate-pulse text-center">Connexion EduSmart...</p>
        </div>
      </div>
    );
  }

  if (authStep !== 'app') {
    return (
      <div className="min-h-screen flex bg-white dark:bg-slate-950 font-sans overflow-hidden transition-colors">
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
          <div className="w-full max-w-md space-y-8 animate-fadeIn">
            <div className="flex items-center space-x-3 mb-10">
              <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-200">
                <i className="fa-solid fa-brain text-2xl"></i>
              </div>
              <span className="font-black text-3xl tracking-tighter text-slate-900 dark:text-white">EduSmart <span className="text-indigo-600">AI</span></span>
            </div>

            <div className="space-y-2">
              <h2 className="text-4xl font-black text-slate-900 dark:text-white">
                {authStep === 'login' ? 'Authentification' : 'Rejoindre'}
              </h2>
              <p className="text-slate-500 font-medium">Connectez-vous pour synchroniser votre profil.</p>
            </div>

            <form className="space-y-5" onSubmit={authStep === 'login' ? handleLogin : handleSignup}>
              {authStep === 'signup' && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Nom Complet</label>
                    <input
                      type="text"
                      required
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      className="w-full dark:text-white bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      placeholder="Jean Dupont"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">
                      Photo de profil
                    </label>

                    {/* Input caché */}
                    <input
                      type="file"
                      accept="image/*"
                      id="avatar-upload"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          const reader = new FileReader();
                          reader.onload = (re) =>
                            setSignupPhoto(re.target?.result as string);
                          reader.readAsDataURL(e.target.files[0]);
                        }
                      }}
                    />

                    {/* Bouton custom */}
                    <label
                      htmlFor="avatar-upload"
                      className="flex items-center justify-center gap-3 px-4 py-3
               border-2 border-dashed border-slate-300 dark:border-slate-700
               rounded-2xl cursor-pointer
               hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-slate-800
               transition text-sm text-slate-600 dark:text-slate-300"
                    >
                      📷 Choisir une photo
                    </label>

                    {/* Aperçu */}
                    {signupPhoto && (
                      <div className="flex justify-center">
                        <img
                          src={signupPhoto}
                          alt="Avatar preview"
                          className="w-24 h-24 rounded-full object-cover border shadow-md"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Email</label>
                <input
                  type="email"
                  required 
                  className="w-full dark:text-white bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="votre@email.com"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Mot de passe</label>
                <input type="password" required className="w-full dark:text-white bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" defaultValue="password123" placeholder="••••••••" />
              </div>

              <button
                type="submit"
                disabled={isSyncing}
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-2xl shadow-indigo-200 dark:shadow-none hover:bg-indigo-700 hover:-translate-y-1 active:scale-95 transition-all flex items-center justify-center"
              >
                {isSyncing ? <i className="fa-solid fa-spinner fa-spin mr-2"></i> : null}
                {authStep === 'login' ? 'Accéder à mon espace' : "Créer mon compte"}
              </button>
            </form>

            <div className="text-center">
              <button onClick={() => setAuthStep(authStep === 'login' ? 'signup' : 'login')} className="text-indigo-600 font-bold hover:underline transition-all">
                {authStep === 'login' ? "Nouveau ici ? Créer un compte" : "Déjà inscrit ? Se connecter"}
              </button>
            </div>
          </div>
        </div>
        <div className="hidden lg:flex w-1/2 bg-indigo-600 relative overflow-hidden p-16 flex-col justify-center items-start">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-400 opacity-20 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl"></div>

          <div className="relative z-10 space-y-8 max-w-lg">
            <div className="w-20 h-1 bg-white rounded-full"></div>
            <h1 className="text-white text-6xl font-black leading-tight tracking-tighter">L'IA qui propulse votre avenir.</h1>
            <p className="text-indigo-100 text-xl font-medium leading-relaxed">
              Apprentissage personnalisé, recommandations intelligentes et gestion de carrière académique. Le tout, propulsé par les derniers modèles Gemini et Llama.
            </p>
            <div className="flex space-x-4">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map(i => <img key={i} alt={`Étudiant ${i}`} src={`https://picsum.photos/seed/${i + 10}/40/40`} className="w-10 h-10 rounded-full border-2 border-indigo-600" />)}
              </div>
              <div className="text-indigo-200 text-sm font-bold flex items-center">
                +1200 étudiants nous font confiance
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
        <Sidebar user={user!} onLogout={handleLogout} />
        <main className="pl-64 min-h-screen">
          <div className="p-8 max-w-7xl mx-auto">
            <Routes>
              <Route path="/" element={<Home user={user!} courses={courses} onToggleFavorite={toggleFavorite} />} />
              <Route path="/course/:id" element={<CourseView user={user!} />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/courses" element={<AdminCourses courses={courses} onAddCourse={addCourse} onDeleteCourse={deleteCourse} onUpdateCourse={handleUpdateCourse} />} />
              <Route path="/admin/users" element={<AdminUsers users={allUsers} onAddUser={addStudent} onUpdateUser={updateUser} onDeleteUser={deleteUser} />} />
              <Route path="/profile" element={
                <Profile
                  user={user!}
                  notifications={notifications}
                  favorites={courses.filter(c => user?.favorites.includes(c.id))}
                  onToggleFavorite={toggleFavorite}
                  onUpdateProfile={updateUser}
                />
              } />
              <Route path="/favorites" element={
                <div className="space-y-8 animate-fadeIn">
                  <header>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">{t('favorites')}</h1>
                  </header>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {courses.filter(c => user?.favorites.includes(c.id)).map(course => (
                      <CourseCard key={course.id} content={course} isFavorite={true} onToggleFavorite={toggleFavorite} />
                    ))}
                    {courses.filter(c => user?.favorites.includes(c.id)).length === 0 && (
                      <div className="col-span-full py-20 text-center text-slate-400 font-bold">Aucun favori pour le moment.</div>
                    )}
                  </div>
                </div>
              } />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
};

const App: React.FC = () => (
  <SettingsProvider>
    <AppContent />
  </SettingsProvider>
);

export default App;
