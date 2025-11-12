import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFileSelect: (file: File) => void;
  isImporting?: boolean;
}

const ImportModal: React.FC<ImportModalProps> = ({ 
  isOpen, 
  onClose, 
  onFileSelect, 
  isImporting = false 
}) => {
  // ✅ CONSTANTE API_URL CORRIGÉE POUR LA PRODUCTION
  const API_URL = import.meta.env.VITE_API_URL || 'https://cartes-backend.onrender.com/api';
  
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [templateLoading, setTemplateLoading] = useState(false);

  // ✅ FONCTION DE VÉRIFICATION DU TOKEN
  const checkToken = (): boolean => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Session expirée. Veuillez vous reconnecter.');
      window.location.href = '/login';
      return false;
    }
    return true;
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files?.[0]) {
      setSelectedFile(event.target.files[0]);
    }
  };

  const handleSubmit = () => {
    if (selectedFile) {
      onFileSelect(selectedFile);
      if (dontShowAgain) localStorage.setItem('hideImportInstructions', 'true');
      onClose();
    }
  };

  const downloadTemplate = async () => {
    if (!checkToken()) return;
    
    try {
      setTemplateLoading(true);
      const token = localStorage.getItem('token');
      
      // ✅ CORRECTION URL : /import/template au lieu de /import-export/template
      const response = await fetch(`${API_URL}/import/template`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.status === 403 || response.status === 401) {
        alert('Session expirée. Veuillez vous reconnecter.');
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        window.location.href = '/login';
        return;
      }

      if (!response.ok) throw new Error('Erreur lors du téléchargement du template');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `template-import-cartes-${new Date().toISOString().split('T')[0]}.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error('Erreur téléchargement template:', error);
      alert('❌ Erreur lors du téléchargement du template');
    } finally {
      setTemplateLoading(false);
    }
  };

  const LoadingSpinner = () => (
    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md border border-gray-100"
          >
            {/* En-tête */}
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-800">Importation Excel</h2>
                <p className="text-sm text-gray-500">Gestion des cartes - Format standardisé</p>
              </div>
              <button 
                onClick={onClose}
                className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-500 transition-colors"
                disabled={isImporting}
              >
                ×
              </button>
            </div>

            {/* Instructions */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 mb-6 border border-blue-100">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-600 text-sm">📥</span>
                </div>
                <div className="text-sm">
                  <p className="font-semibold text-gray-800 mb-2">Processus d'importation</p>
                  <ol className="text-gray-600 space-y-1.5">
                    <li className="flex items-center gap-2">
                      <span className="w-5 h-5 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center">1</span>
                      Téléchargez le modèle Excel
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-5 h-5 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center">2</span>
                      Remplissez avec vos données
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-5 h-5 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center">3</span>
                      Importez le fichier complété
                    </li>
                  </ol>
                </div>
              </div>
            </div>

            {/* Téléchargement du template */}
            <motion.button
              onClick={downloadTemplate}
              disabled={templateLoading}
              whileHover={{ scale: templateLoading ? 1 : 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full px-4 py-3 bg-gradient-to-r from-[#0077B6] to-[#2E8B57] text-white rounded-xl font-semibold mb-4 flex items-center justify-center gap-3 hover:from-[#0056b3] hover:to-[#1e6b3e] disabled:opacity-50 transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              {templateLoading ? (
                <LoadingSpinner />
              ) : (
                <span className="text-lg">📋</span>
              )}
              {templateLoading ? "Téléchargement..." : "Télécharger le modèle Excel"}
            </motion.button>

            {/* Zone d'upload */}
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center mb-6 bg-gray-50/50 hover:bg-gray-50 transition-colors">
              <input
                type="file"
                id="fileInput"
                accept=".xlsx,.xls"
                onChange={handleFileChange}
                className="hidden"
                disabled={isImporting}
              />
              <label
                htmlFor="fileInput"
                className={`px-6 py-3 bg-gradient-to-r from-[#F77F00] to-[#FF9E40] text-white rounded-xl font-semibold inline-flex items-center gap-3 cursor-pointer hover:from-[#e46f00] hover:to-[#FF8C00] transition-all duration-300 shadow-lg hover:shadow-xl ${
                  isImporting ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {isImporting ? <LoadingSpinner /> : <span className="text-lg">📁</span>}
                {isImporting ? "Import en cours..." : "Choisir un fichier Excel"}
              </label>
              
              <p className="text-xs text-gray-500 mt-3">
                Formats acceptés: .xlsx, .xls
              </p>
              
              {selectedFile && (
                <motion.div 
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-green-600 text-sm">✅</span>
                    </div>
                    <div className="text-left">
                      <p className="text-green-800 font-medium text-sm">{selectedFile.name}</p>
                      <p className="text-green-600 text-xs">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Option "Ne plus afficher" */}
            <div className="flex items-center mb-6 p-3 bg-gray-50 rounded-lg">
              <input
                type="checkbox"
                id="dontShowAgain"
                checked={dontShowAgain}
                onChange={(e) => setDontShowAgain(e.target.checked)}
                className="w-4 h-4 text-[#F77F00] rounded focus:ring-[#F77F00] border-gray-300"
                disabled={isImporting}
              />
              <label htmlFor="dontShowAgain" className="ml-3 text-sm text-gray-600">
                Ne plus afficher ces instructions
              </label>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <motion.button
                onClick={onClose}
                disabled={isImporting}
                whileHover={{ scale: isImporting ? 1 : 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 disabled:opacity-50 transition-all duration-300"
              >
                Annuler
              </motion.button>
              <motion.button
                onClick={handleSubmit}
                disabled={!selectedFile || isImporting}
                whileHover={{ scale: (!selectedFile || isImporting) ? 1 : 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-[#F77F00] to-[#FF9E40] text-white rounded-xl font-semibold hover:from-[#e46f00] hover:to-[#FF8C00] disabled:opacity-50 transition-all duration-300 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl"
              >
                {isImporting ? (
                  <LoadingSpinner />
                ) : (
                  <span className="text-lg">🚀</span>
                )}
                {isImporting ? "Importation..." : "Importer"}
              </motion.button>
            </div>

            {/* Informations supplémentaires */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-500 text-center">
                💡 Assurez-vous que le fichier respecte le format du modèle
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ImportModal;