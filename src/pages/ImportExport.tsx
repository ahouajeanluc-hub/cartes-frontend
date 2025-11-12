import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";

const ImportExport: React.FC = () => {
  // ✅ CONSTANTE API_URL CORRIGÉE POUR LA PRODUCTION
  const API_URL = import.meta.env.VITE_API_URL || 'https://cartes-backend.onrender.com/api';
  
  const [importLoading, setImportLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [exportRechercheLoading, setExportRechercheLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const role = localStorage.getItem("role") || "";
  const token = localStorage.getItem("token") || "";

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

  // 📤 IMPORT EXCEL CORRIGÉ
  const handleImportExcel = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!checkToken()) return;
    
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      setErrorMessage('❌ Veuillez sélectionner un fichier Excel (.xlsx ou .xls)');
      return;
    }

    setImportLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const formData = new FormData();
      formData.append('file', file);

      // ✅ URL CORRIGÉE : remplacement de l'URL localhost
      const response = await fetch(`${API_URL}/import-export/import`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.status === 403 || response.status === 401) {
        setErrorMessage('Session expirée. Veuillez vous reconnecter.');
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        window.location.href = '/login';
        return;
      }

      const result = await response.json();

      if (response.ok) {
        const { imported, duplicates, errors, totalProcessed } = result.stats;
        
        let message = '';
        let emoji = '✅';
        
        if (errors === 0 && duplicates === 0) {
          message = `Import réussi !\n\n📥 Lignes ajoutées: ${imported}\n📊 Total traité: ${totalProcessed}`;
        } else if (errors === 0) {
          message = `Import réussi avec doublons ignorés\n\n📥 Lignes ajoutées: ${imported}\n🔄 Doublons ignorés: ${duplicates}\n📊 Total traité: ${totalProcessed}`;
          emoji = '⚠️';
        } else {
          message = `Import partiellement réussi\n\n📥 Lignes ajoutées: ${imported}\n🔄 Doublons ignorés: ${duplicates}\n❌ Erreurs: ${errors}\n📊 Total traité: ${totalProcessed}`;
          emoji = '❌';
        }
        
        setSuccessMessage(`${emoji} ${message}`);
        
        // 📢 NOTIFIER LE DASHBOARD DU CHANGEMENT
        notifyDashboardRefresh();
        
      } else {
        setErrorMessage(`❌ Erreur lors de l'import: ${result.error}`);
      }
    } catch (error: any) {
      console.error('Erreur import:', error);
      setErrorMessage('❌ Erreur lors de l\'import');
    } finally {
      setImportLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // 📥 EXPORT EXCEL DE TOUTES LES CARTES - CORRIGÉ
  const handleExportAllExcel = async () => {
    if (!checkToken()) return;
    
    setExportLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      // ✅ URL CORRIGÉE : remplacement de l'URL localhost
      const response = await fetch(`${API_URL}/import-export/export`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.status === 403 || response.status === 401) {
        setErrorMessage('Session expirée. Veuillez vous reconnecter.');
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        window.location.href = '/login';
        return;
      }

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `toutes-les-cartes-${new Date().toISOString().split('T')[0]}.xlsx`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        setSuccessMessage('📊 Export de TOUTES les cartes réussi !');
      } else {
        setErrorMessage('❌ Erreur lors de l\'export Excel');
      }
    } catch (error: any) {
      console.error('Erreur export Excel:', error);
      setErrorMessage('❌ Erreur lors de l\'export Excel');
    } finally {
      setExportLoading(false);
    }
  };

  // 📥 EXPORT RÉSULTATS RECHERCHE - FONCTION AJOUTÉE
  const handleExportRechercheExcel = async () => {
    if (!checkToken()) return;
    
    setExportRechercheLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      // ✅ URL CORRIGÉE : export des résultats de recherche
      const response = await fetch(`${API_URL}/import-export/export-resultats`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.status === 403 || response.status === 401) {
        setErrorMessage('Session expirée. Veuillez vous reconnecter.');
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        window.location.href = '/login';
        return;
      }

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `resultats-recherche-${new Date().toISOString().split('T')[0]}.xlsx`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        setSuccessMessage('🔍 Export des résultats de recherche réussi !');
      } else {
        const errorText = await response.text();
        console.error('❌ Erreur export résultats:', errorText);
        setErrorMessage('❌ Erreur lors de l\'export des résultats de recherche');
      }
    } catch (error: any) {
      console.error('Erreur export résultats Excel:', error);
      setErrorMessage('❌ Erreur lors de l\'export des résultats de recherche');
    } finally {
      setExportRechercheLoading(false);
    }
  };

  // 📥 EXPORT TEMPLATE EXCEL - CORRIGÉ
  const handleExportTemplate = async () => {
    if (!checkToken()) return;
    
    setExportLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      // ✅ URL CORRIGÉE : remplacement de l'URL localhost
      const response = await fetch(`${API_URL}/import-export/template`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.status === 403 || response.status === 401) {
        setErrorMessage('Session expirée. Veuillez vous reconnecter.');
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        window.location.href = '/login';
        return;
      }

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `template-import-cartes-${new Date().toISOString().split('T')[0]}.xlsx`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        setSuccessMessage('📋 Template Excel téléchargé avec succès !');
      } else {
        setErrorMessage('❌ Erreur lors du téléchargement du template');
      }
    } catch (error: any) {
      console.error('Erreur export template:', error);
      setErrorMessage('❌ Erreur lors du téléchargement du template');
    } finally {
      setExportLoading(false);
    }
  };

  // 📢 FONCTION DE NOTIFICATION DU DASHBOARD
  const notifyDashboardRefresh = () => {
    console.log('📢 Notification du Dashboard...');
    
    // Événement personnalisé (même onglet)
    const refreshEvent = new CustomEvent('dashboardRefreshNeeded', {
      detail: { 
        force: true, 
        timestamp: Date.now(),
        source: 'import-export'
      }
    });
    window.dispatchEvent(refreshEvent);
    
    // localStorage (entre onglets)
    localStorage.setItem('lastDataUpdate', Date.now().toString());
    localStorage.setItem('forceStatsRefresh', 'true');
    
    // BroadcastChannel (entre onglets moderne)
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const channel = new BroadcastChannel('dashboard_updates');
        channel.postMessage({ 
          type: 'data_updated', 
          timestamp: Date.now(),
          forceRefresh: true,
          source: 'import-export'
        });
        setTimeout(() => channel.close(), 1000);
      } catch (e) {
        console.log('BroadcastChannel non supporté');
      }
    }
  };

  // 📤 GESTION DU CLIC SUR "IMPORTER EXCEL"
  const handleImportClick = () => {
    if (!checkToken()) return;
    fileInputRef.current?.click();
  };

  if (role === "Opérateur") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        <Navbar role={role} />
        <div className="flex items-center justify-center min-h-[60vh]">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-xl border border-orange-100 p-8 text-center max-w-md mx-4"
          >
            <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl text-red-600">🚫</span>
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              Accès Refusé
            </h2>
            <p className="text-red-600 font-medium">
              Vous n'avez pas les droits nécessaires pour accéder à cette page.
            </p>
            <p className="text-gray-600 text-sm mt-3">
              Contactez votre administrateur pour obtenir les autorisations.
            </p>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <Navbar role={role} />
      
      {/* Header avec style orange */}
      <div className="bg-gradient-to-r from-[#F77F00] to-[#FF9E40] text-white py-4 shadow-lg">
        <div className="container mx-auto px-6">
          <h1 className="text-2xl font-bold flex items-center gap-3">
            <span className="bg-white/20 p-2 rounded-xl">📤📥</span>
            Import / Export des Cartes
          </h1>
          <p className="text-white/90 mt-1 text-sm">
            Gestion des données - COORDINATION ABIDJAN NORD-COCODY
          </p>
        </div>
      </div>

      <div className="p-6 md:p-8">
        {/* Messages d'alerte */}
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl mb-6 flex items-center gap-3"
          >
            <span className="text-lg">⚠️</span>
            <span className="flex-1">{errorMessage}</span>
            <button 
              onClick={() => setErrorMessage("")}
              className="text-red-500 hover:text-red-700 text-lg font-bold"
            >
              ×
            </button>
          </motion.div>
        )}

        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-2xl mb-6 flex items-center gap-3"
          >
            <span className="text-lg">✅</span>
            <span className="flex-1 whitespace-pre-line">{successMessage}</span>
            <button 
              onClick={() => setSuccessMessage("")}
              className="text-green-500 hover:text-green-700 text-lg font-bold"
            >
              ×
            </button>
          </motion.div>
        )}

        {/* Section principale */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg border border-orange-100 p-6 md:p-8 mb-6"
        >
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-3">
            <span className="text-[#F77F00]">📊</span>
            Gestion des Données Cartes
          </h2>
          <p className="text-gray-700 text-lg leading-relaxed">
            Ici, vous pourrez <span className="text-[#F77F00] font-semibold">importer</span> des cartes depuis Excel 
            ou <span className="text-[#0077B6] font-semibold">exporter</span> les cartes de la base de données 
            pour analyse et sauvegarde.
          </p>
        </motion.div>

        {/* Cartes de fonctionnalités */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Carte Import */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg border border-blue-100 p-6 hover:shadow-xl transition-shadow duration-300"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-[#0077B6] to-[#2E8B57] rounded-xl flex items-center justify-center">
                <span className="text-white text-xl">📥</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800">Import depuis Excel</h3>
                <p className="text-sm text-gray-600">Ajoutez des cartes en masse</p>
              </div>
            </div>
            <ul className="text-sm text-gray-700 space-y-2 mb-4">
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#0077B6] rounded-full"></div>
                Format Excel (.xlsx, .xls)
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#0077B6] rounded-full"></div>
                Validation automatique des données
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#0077B6] rounded-full"></div>
                Rapport d'import détaillé
              </li>
            </ul>

            {/* Input fichier caché */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImportExcel}
              accept=".xlsx,.xls"
              className="hidden"
            />

            <motion.button
              onClick={handleImportClick}
              disabled={importLoading}
              whileHover={{ scale: importLoading ? 1 : 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-3 bg-gradient-to-r from-[#0077B6] to-[#2E8B57] text-white rounded-xl hover:from-[#0056b3] hover:to-[#1e6b3e] disabled:opacity-50 font-semibold transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
            >
              {importLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Import en cours...
                </>
              ) : (
                <>
                  <span>📁</span>
                  Choisir un fichier Excel
                </>
              )}
            </motion.button>
          </motion.div>

          {/* Carte Export */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg border border-orange-100 p-6 hover:shadow-xl transition-shadow duration-300"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-[#F77F00] to-[#FF9E40] rounded-xl flex items-center justify-center">
                <span className="text-white text-xl">📤</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800">Export vers Excel</h3>
                <p className="text-sm text-gray-600">Téléchargez les données</p>
              </div>
            </div>
            <ul className="text-sm text-gray-700 space-y-2 mb-4">
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#F77F00] rounded-full"></div>
                Données complètes ou filtrées
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#F77F00] rounded-full"></div>
                Format Excel optimisé
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#F77F00] rounded-full"></div>
                Statistiques incluses
              </li>
            </ul>

            <div className="space-y-3">
              <motion.button
                onClick={handleExportAllExcel}
                disabled={exportLoading}
                whileHover={{ scale: exportLoading ? 1 : 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-3 bg-gradient-to-r from-[#F77F00] to-[#FF9E40] text-white rounded-xl hover:from-[#e46f00] hover:to-[#FF8C00] disabled:opacity-50 font-semibold transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                {exportLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Export...
                  </>
                ) : (
                  <>
                    <span>💾</span>
                    Exporter toutes les cartes
                  </>
                )}
              </motion.button>

              {/* ✅ BOUTON EXPORT RECHERCHE AJOUTÉ */}
              <motion.button
                onClick={handleExportRechercheExcel}
                disabled={exportRechercheLoading}
                whileHover={{ scale: exportRechercheLoading ? 1 : 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-3 bg-gradient-to-r from-[#0077B6] to-[#2E8B57] text-white rounded-xl hover:from-[#0056b3] hover:to-[#1e6b3e] disabled:opacity-50 font-semibold transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                {exportRechercheLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Export...
                  </>
                ) : (
                  <>
                    <span>🔍</span>
                    Exporter résultats recherche
                  </>
                )}
              </motion.button>

              <motion.button
                onClick={handleExportTemplate}
                disabled={exportLoading}
                whileHover={{ scale: exportLoading ? 1 : 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-3 bg-gradient-to-r from-[#2E8B57] to-[#0077B6] text-white rounded-xl hover:from-[#1e6b3e] hover:to-[#0056b3] disabled:opacity-50 font-semibold transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                {exportLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Téléchargement...
                  </>
                ) : (
                  <>
                    <span>📋</span>
                    Télécharger le template
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* Section informations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-r from-orange-50 to-blue-50 rounded-2xl border border-orange-200 p-6"
        >
          <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
            <span className="text-[#F77F00]">💡</span>
            Informations Importantes
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-[#F77F00] rounded-full mt-2 flex-shrink-0"></div>
              <span>Vérifiez le format du fichier Excel avant import</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-[#F77F00] rounded-full mt-2 flex-shrink-0"></div>
              <span>L'export inclut toutes les données actuelles</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-[#0077B6] rounded-full mt-2 flex-shrink-0"></div>
              <span>Sauvegardez régulièrement vos données</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-[#0077B6] rounded-full mt-2 flex-shrink-0"></div>
              <span>Contactez le support en cas de problème</span>
            </div>
          </div>
        </motion.div>

        {/* Section format attendu */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-lg border border-green-100 p-6 mt-6"
        >
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="text-[#2E8B57]">📝</span>
            Format de Fichier Attendu
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-gray-700 border-collapse">
              <thead>
                <tr className="bg-green-50">
                  <th className="px-4 py-2 text-left font-semibold border border-green-200">Colonne</th>
                  <th className="px-4 py-2 text-left font-semibold border border-green-200">Description</th>
                  <th className="px-4 py-2 text-left font-semibold border border-green-200">Obligatoire</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="px-4 py-2 border border-green-200 font-medium">NOM</td>
                  <td className="px-4 py-2 border border-green-200">Nom de la personne</td>
                  <td className="px-4 py-2 border border-green-200 text-green-600 font-medium">✅ Oui</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="px-4 py-2 border border-green-200 font-medium">PRENOMS</td>
                  <td className="px-4 py-2 border border-green-200">Prénoms de la personne</td>
                  <td className="px-4 py-2 border border-green-200 text-green-600 font-medium">✅ Oui</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 border border-green-200 font-medium">DATE DE NAISSANCE</td>
                  <td className="px-4 py-2 border border-green-200">Date de naissance (JJ/MM/AAAA)</td>
                  <td className="px-4 py-2 border border-green-200 text-orange-600 font-medium">⚠️ Optionnel</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="px-4 py-2 border border-green-200 font-medium">LIEU NAISSANCE</td>
                  <td className="px-4 py-2 border border-green-200">Lieu de naissance</td>
                  <td className="px-4 py-2 border border-green-200 text-orange-600 font-medium">⚠️ Optionnel</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 border border-green-200 font-medium">CONTACT</td>
                  <td className="px-4 py-2 border border-green-200">Numéro de téléphone</td>
                  <td className="px-4 py-2 border border-green-200 text-orange-600 font-medium">⚠️ Optionnel</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="px-4 py-2 border border-green-200 font-medium">SITE DE RETRAIT</td>
                  <td className="px-4 py-2 border border-green-200">Site de retrait de la carte</td>
                  <td className="px-4 py-2 border border-green-200 text-orange-600 font-medium">⚠️ Optionnel</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm text-gray-600 mt-3">
            💡 <strong>Conseil :</strong> Utilisez le template fourni pour garantir le bon format.
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default ImportExport;