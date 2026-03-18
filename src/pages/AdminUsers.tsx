
import React, { useState } from 'react';
import { User, Role } from '../types';
import { useSettings } from '../context/SettingsContext';
import SuccessModal from '../components/SuccessModal';

interface AdminUsersProps {
  users: User[];
  onAddUser: (user: User) => void;
  onUpdateUser: (user: User) => void;
  onDeleteUser: (id: string) => void;
}

const AdminUsers: React.FC<AdminUsersProps> = ({ users, onAddUser, onUpdateUser, onDeleteUser }) => {
  const { t } = useSettings();
  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);
  const [userToEdit, setUserToEdit] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successText, setSuccessText] = useState({ title: '', msg: '' });
  const [newInterest, setNewInterest] = useState('');

  const initialForm: Partial<User> = {
    name: '',
    email: '',
    role: 'STUDENT',
    active: true,
    interests: [],
    avatar: 'https://picsum.photos/seed/user/200/200'
  };

  const [formData, setFormData] = useState<Partial<User>>(initialForm);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (modalMode === 'add') {
      const newUser: User = {
        ...formData as User,
        id: Math.random().toString(36).substr(2, 9),
        favorites: [],
        createdAt: new Date().toISOString()
      };
      onAddUser(newUser);
      setSuccessText({ title: 'Bienvenue !', msg: 'L\'étudiant a été ajouté à la communauté EduSmart.' });
    } else if (modalMode === 'edit' && userToEdit) {
      onUpdateUser({ ...formData, id: userToEdit } as User);
      setSuccessText({ title: 'Profil modifié', msg: 'Les informations de l\'utilisateur ont été mises à jour.' });
    }
    setShowSuccess(true);
    setModalMode(null);
    setModalMode(null);
    setFormData(initialForm);
  };
 const confirmDelete = () => {
  if (userToDelete) {
    onDeleteUser(userToDelete); // On supprime
    setUserToDelete(null); // On ferme la modale rouge
    // On prépare et on affiche la modale verte
    setSuccessText({ 
      title: 'Utilisateur supprimé !', 
      msg: 'L\'accès de cet étudiant a été révoqué avec succès.' 
    });
    setShowSuccess(true);
  }
};

  const handleOpenEdit = (user: User) => {
    setFormData({ ...user });
    setUserToEdit(user.id);
    setModalMode('edit');
  };

  const addInterest = () => {
    if (newInterest.trim() && !formData.interests?.includes(newInterest.trim())) {
      setFormData({
        ...formData,
        interests: [...(formData.interests || []), newInterest.trim()]
      });
      setNewInterest('');
    }
  };

  const removeInterest = (interest: string) => {
    setFormData({
      ...formData,
      interests: formData.interests?.filter(i => i !== interest)
    });
  };

  return (
    <div className="space-y-8 animate-fadeIn text-slate-900 dark:text-slate-100">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{t('manageUsers')}</h1>
          <p className="text-slate-500 mt-1">Supervisez les membres de la communauté EduSmart.</p>
        </div>
        <button 
          onClick={() => { setFormData(initialForm); setModalMode('add'); }}
          className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center space-x-2"
        >
          <i className="fa-solid fa-user-plus"></i>
          <span>{t('newUser')}</span>
        </button>
      </header>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Utilisateur</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Rôle</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Statut</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Intérêts</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-4">
                      <img src={user.avatar} alt="" className="w-10 h-10 rounded-full object-cover" />
                      <div>
                        <div className="font-bold">{user.name}</div>
                        <div className="text-xs text-slate-400">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${user.role === 'ADMIN' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${user.active ? 'bg-emerald-500' : 'bg-slate-300'}`}></div>
                      <span className="text-sm">{user.active ? 'Actif' : 'Inactif'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1 max-w-[200px]">
                      {user.interests.slice(0, 3).map(i => (
                        <span key={i} className="text-[10px] px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded">{i}</span>
                      ))}
                      {user.interests.length > 3 && <span className="text-[10px] text-slate-400">+{user.interests.length - 3}</span>}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center space-x-2">
                      <button onClick={() => handleOpenEdit(user)} className="p-2 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors"><i className="fa-solid fa-pen-to-square"></i></button>
                      <button onClick={() => setUserToDelete(user.id)}
    className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg transition-colors"><i className="fa-solid fa-trash-can"></i></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Modal */}
      {userToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setUserToDelete(null)}></div>
          <div className="relative bg-white dark:bg-slate-900 rounded-3xl p-8 max-w-sm w-full shadow-2xl animate-scaleIn text-center border border-slate-100 dark:border-slate-800">
            <div className="w-16 h-16 bg-rose-100 dark:bg-rose-900/30 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-6 text-2xl">
              <i className="fa-solid fa-user-xmark"></i>
            </div>
            <h3 className="text-xl font-bold mb-2">Supprimer l'utilisateur ?</h3>
            <p className="text-slate-500 mb-8">L'accès de cet utilisateur sera définitivement révoqué.</p>
            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => setUserToDelete(null)} className="px-6 py-3 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold">{t('cancel')}</button>
              <button onClick={confirmDelete}  className="px-6 py-3 bg-rose-600 text-white rounded-xl font-bold shadow-lg shadow-rose-100">{t('delete')}</button>
            </div>
          </div>
        </div>
      )}

      {modalMode && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setModalMode(null)}></div>
          <div className="relative bg-white dark:bg-slate-900 rounded-3xl p-8 max-w-md w-full shadow-2xl animate-scaleIn border border-slate-100 dark:border-slate-800">
            <h3 className="text-2xl font-bold mb-6">{modalMode === 'add' ? t('newUser') : t('edit')}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm font-bold">Nom Complet</label>
                <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-bold">Email Académique</label>
                <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-bold">Rôle</label>
                  <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value as Role})} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none">
                    <option value="STUDENT">Étudiant</option>
                    <option value="ADMIN">Administrateur</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-bold">Statut</label>
                  <select value={formData.active ? '1' : '0'} onChange={e => setFormData({...formData, active: e.target.value === '1'})} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none">
                    <option value="1">Actif</option>
                    <option value="0">Inactif</option>
                  </select>
                </div>
              </div>

              {/* Interest Management in Admin Modal */}
              <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4">
                <label className="text-sm font-bold">Gérer les centres d'intérêt</label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {formData.interests?.map(i => (
                    <span key={i} className="px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded-lg text-xs font-bold flex items-center">
                      {i}
                      <button type="button" onClick={() => removeInterest(i)} className="ml-1.5 hover:text-rose-500">
                        <i className="fa-solid fa-xmark"></i>
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Ajouter (ex: Algorithmes)" 
                    value={newInterest}
                    onChange={(e) => setNewInterest(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addInterest())}
                    className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 text-sm rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                  <button 
                    type="button" 
                    onClick={addInterest}
                    className="px-4 bg-indigo-600 text-white rounded-xl text-sm font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setModalMode(null)} className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold hover:bg-slate-200 transition-all">{t('cancel')}</button>
                <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100">{t('save')}</button>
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

export default AdminUsers;
