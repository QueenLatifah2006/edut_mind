
import React, { useState } from 'react';
import { Content, ContentType } from '../types';
//import axios from 'axios'; // <--- Ajoutez ceci avec les autres imports
import { useSettings } from '../context/SettingsContext';
import SuccessModal from '../components/SuccessModal';

interface AdminCoursesProps {
  courses: Content[];
  // On change (course: Content) => void par ce qui suit :
  onAddCourse: (formData: FormData) => Promise<void>; 
  onUpdateCourse: (id: string, formData: FormData) => Promise<void>;
  onDeleteCourse: (id: string) => void;
}

const AdminCourses: React.FC<AdminCoursesProps> = ({ courses, onAddCourse, onUpdateCourse, onDeleteCourse }) => {
  const { t } = useSettings();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successText, setSuccessText] = useState({ title: '', msg: '' });
  const [courseToDelete, setCourseToDelete] = useState<string | null>(null);
  const [courseToEdit, setCourseToEdit] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  
  const initialForm = {
    title: '',
    description: '',
    category: '',
    author: '',
    type: 'COURSE' as ContentType,
    thumbnail: 'https://picsum.photos/seed/new/400/250'
  };

  const [formData, setFormData] = useState<Partial<Content>>(initialForm);
  
const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  if (e.target.files && e.target.files[0]) {
    setSelectedFile(e.target.files[0]);
  }
};

  const handleOpenEdit = (course: Content) => {
    setFormData(course);
    setCourseToEdit(course.id);
    setModalMode('edit');
  };
   const confirmDelete = () => {
  if (courseToDelete) {
    onDeleteCourse(courseToDelete); // On supprime
    setCourseToDelete(null); // On ferme la modale rouge
    // On prépare et on affiche la modale verte
    setSuccessText({ 
      title: 'Cours supprimé !', 
      msg: 'Le cours a été supprimé avec succès.' 
    });
    setShowSuccess(true);
  }
};

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setIsSubmitting(true);

  // 1. On prépare le FormData (le fichier + le texte)
  const data = new FormData();
  data.append('title', formData.title || '');
  data.append('description', formData.description || '');
  data.append('category', formData.category || '');
  data.append('author', formData.author || '');
  data.append('type', formData.type || 'PDF');
  
  if (selectedFile) {
    data.append('file', selectedFile);
  }

  try {
    if (modalMode === 'add') {
      // On appelle la fonction du parent pour l'ajout
      await onAddCourse(data);
      setSuccessText({ 
        title: 'Cours Ajouté !', 
        msg: 'Le nouveau contenu a été indexé par l\'IA avec succès.' 
      });
    }else if (modalMode === 'edit' && courseToEdit) {
      // CORRECTIF : On envoie bien les DEUX arguments (ID et DATA)
      await onUpdateCourse(courseToEdit, data);
      setSuccessText({ 
        title: 'Mise à jour réussie', 
        msg: 'Les modifications du cours ont été enregistrées.' 
      });
    }
    setShowSuccess(true);

    // 2. On ferme la modal et on réinitialise
    setModalMode(null);
    setFormData(initialForm);
    setSelectedFile(null);
    
  } catch (err) {
    console.error("Erreur lors de l'enregistrement", err);
    alert("Une erreur est survenue.");
  } finally {
    setIsSubmitting(false);
  }
};

  return (
    <div className="space-y-8 animate-fadeIn text-slate-900 dark:text-slate-100">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{t('manageCourses')}</h1>
          <p className="text-slate-500 mt-1">Gérez le catalogue pédagogique intelligent.</p>
        </div>
        <button 
          onClick={() => { setFormData(initialForm); setModalMode('add'); }}
          className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center space-x-2"
        >
          <i className="fa-solid fa-plus"></i>
          <span>{t('newCourse')}</span>
        </button>
      </header>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Contenu</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Catégorie</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Auteur</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
              {courses.map((course) => (
                <tr key={course.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 rounded-lg flex items-center justify-center font-bold">
                      {course.type === 'VIDEO' ? <i className="fa-solid fa-play"></i> : <i className="fa-solid fa-file-pdf"></i>}
                    </div>
                      <div>
                        <div className="font-bold">{course.title}</div>
                        <div className="text-xs text-slate-400">{course.type}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{course.category}</td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{course.author}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center space-x-2">
                      <button 
                        onClick={() => handleOpenEdit(course)}
                        className="p-2 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors"
                      >
                        <i className="fa-solid fa-pen-to-square"></i>
                      </button>
                      <button 
                        onClick={() => setCourseToDelete(course.id)}
                        className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg transition-colors"
                      >
                        <i className="fa-solid fa-trash-can"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {courseToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setCourseToDelete(null)}></div>
          <div className="relative bg-white dark:bg-slate-900 rounded-3xl p-8 max-w-sm w-full shadow-2xl animate-scaleIn">
            <div className="w-16 h-16 bg-rose-100 dark:bg-rose-900/30 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-6 text-2xl">
              <i className="fa-solid fa-triangle-exclamation"></i>
            </div>
            <h3 className="text-xl font-bold text-center mb-2">{t('deleteConfirm')}</h3>
            <p className="text-slate-500 text-center mb-8">Cette action supprimera définitivement le cours du catalogue.</p>
            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => setCourseToDelete(null)} className="px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-200 transition-all">{t('cancel')}</button>
              <button onClick={confirmDelete} className="px-6 py-3 bg-rose-600 text-white rounded-xl font-bold shadow-lg shadow-rose-100 hover:bg-rose-700 transition-all">{t('delete')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => !isSubmitting && setModalMode(null)}></div>
          <div className="relative bg-white dark:bg-slate-900 rounded-3xl p-8 max-w-lg w-full shadow-2xl animate-scaleIn my-8">
            <h3 className="text-2xl font-bold mb-6">{modalMode === 'add' ? t('newCourse') : t('edit')}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Titre de la matière</label>
                <input 
                  type="text" required value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-1">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Catégorie (programmation)</label>
                  <input type="text" required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Auteur</label>
                  <input type="text" required value={formData.author} onChange={e => setFormData({...formData, author: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Type de contenu</label>
                  <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as ContentType})} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none">
                    <option value="COURSE">Cours Interactif</option>
                    <option value="PDF">Document PDF</option>
                    <option value="VIDEO">Vidéo pédagogique</option>
                    <option value="EXERCISE">Exercice d'application</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Description</label>
                <textarea rows={3} required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"></textarea>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Upload du cours (Fichier)</label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-200 dark:border-slate-700 border-dashed rounded-xl hover:border-indigo-500 transition-colors">
                  <div className="space-y-1 text-center">
                    <i className="fa-solid fa-cloud-arrow-up text-3xl text-slate-400 mb-2"></i>
                    <div className="flex text-sm text-slate-600 dark:text-slate-400">
                      <label className="relative cursor-pointer bg-white dark:bg-slate-800 rounded-md font-medium text-indigo-600 hover:text-indigo-500">
                        <span>Sélectionner un fichier</span>
                        <input type="file" className="sr-only" onChange={handleFileChange} />
                      </label>
                    </div>
                    <p className="text-xs text-slate-500">PDF, MP4, PPT jusqu'à 50MB</p>
                  </div>
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" disabled={isSubmitting} onClick={() => setModalMode(null)} className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-200 transition-all">Annuler</button>
                <button type="submit" disabled={isSubmitting} className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all">
                  {isSubmitting? <><i className="fa-solid fa-spinner animate-spin"></i><span>Indexation IA...</span></> : <span>Enregistrer</span>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <SuccessModal 
  isOpen={showSuccess} 
  onClose={() => setShowSuccess(false)}
  title={successText.title}
  message={successText.msg}
/>
    </div>
  );
};

export default AdminCourses;
