import React from 'react';

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
}

const SuccessModal: React.FC<SuccessModalProps> = ({ isOpen, onClose, title, message }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      {/* Overlay avec flou */}
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fadeIn" onClick={onClose}></div>
      
      {/* Modal */}
      <div className="relative bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl border border-slate-100 dark:border-slate-800 animate-scaleIn text-center">
        {/* Icône de succès animée */}
        <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto mb-6 text-3xl shadow-lg shadow-emerald-100 dark:shadow-none">
          <i className="fa-solid fa-check-double"></i>
        </div>

        <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">
          {title}
        </h3>
        <p className="text-slate-500 dark:text-slate-400 mb-8 font-medium">
          {message}
        </p>

        <button 
          onClick={onClose}
          className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 hover:-translate-y-1 active:scale-95 transition-all"
        >
          C'est super !
        </button>
      </div>
    </div>
  );
};

export default SuccessModal;