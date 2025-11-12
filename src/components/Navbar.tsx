import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

interface NavbarProps {
  role?: string;
}

const Navbar: React.FC<NavbarProps> = ({ role }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  const userRole = role || localStorage.getItem("role") || "user";

  const handleAccueilClick = (e: React.MouseEvent) => {
    if (location.pathname === "/dashboard") {
      e.preventDefault();
      window.location.reload();
    }
  };

  const handleLogoutClick = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("NomUtilisateur");
    setShowLogoutConfirm(false);
    navigate("/");
  };

  const cancelLogout = () => {
    setShowLogoutConfirm(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const isActiveLink = (path: string) => {
    return location.pathname === path;
  };

  return (
    <>
      <nav className="bg-white/90 backdrop-blur-lg shadow-xl border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            {/* Logo et titre */}
            <div className="flex items-center">
              <div className="text-left">
                <span className="text-xl font-bold bg-gradient-to-r from-[#F77F00] to-[#0077B6] bg-clip-text text-transparent">
                  Gestion des Cartes ABIDJAN NORD-COCODY
                </span>
                <span className="block text-xs text-gray-500 mt-[-2px]">
                  by ÉliteMultiservices - 05 76 73 51 15
                </span>
              </div>
            </div>

            {/* Menu de navigation - Desktop */}
            <div className="hidden md:flex items-center space-x-6">
              {/* Accueil */}
              <Link
                to="/dashboard"
                onClick={handleAccueilClick}
                className={`relative px-4 py-2 rounded-xl transition-all duration-300 font-semibold ${
                  isActiveLink("/dashboard")
                    ? "text-white bg-gradient-to-r from-[#F77F00] to-[#FF9E40] shadow-lg"
                    : "text-gray-700 hover:text-[#F77F00] hover:bg-orange-50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span>🏠</span>
                  <span>Accueil</span>
                </span>
              </Link>

              {/* Recherche / Inventaire */}
              <Link
                to="/inventaire"
                className={`relative px-4 py-2 rounded-xl transition-all duration-300 font-semibold ${
                  isActiveLink("/inventaire")
                    ? "text-white bg-gradient-to-r from-[#0077B6] to-[#2E8B57] shadow-lg"
                    : "text-gray-700 hover:text-[#0077B6] hover:bg-blue-50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span>🔍</span>
                  <span>Recherche</span>
                </span>
              </Link>

              {/* Journal (Administrateur seulement) */}
              {userRole === "Administrateur" && (
                <Link
                  to="/journal"
                  className={`relative px-4 py-2 rounded-xl transition-all duration-300 font-semibold ${
                    isActiveLink("/journal")
                      ? "text-white bg-gradient-to-r from-[#2E8B57] to-[#0077B6] shadow-lg"
                      : "text-gray-700 hover:text-[#2E8B57] hover:bg-green-50"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span>📖</span>
                    <span>Journal</span>
                  </span>
                </Link>
              )}

              {/* Profil */}
              <Link
                to="/profil"
                className={`relative px-4 py-2 rounded-xl transition-all duration-300 font-semibold ${
                  isActiveLink("/profil")
                    ? "text-white bg-gradient-to-r from-[#F77F00] to-[#0077B6] shadow-lg"
                    : "text-gray-700 hover:text-[#F77F00] hover:bg-orange-50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span>👤</span>
                  <span>Profil</span>
                </span>
              </Link>

              {/* Déconnexion */}
              <motion.button
                onClick={handleLogoutClick}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2 text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-300 font-semibold flex items-center gap-2"
              >
                <span>🚪</span>
                <span>Déconnexion</span>
              </motion.button>
            </div>

            {/* Menu Burger - Mobile */}
            <div className="md:hidden">
              <motion.button
                onClick={toggleMenu}
                whileTap={{ scale: 0.95 }}
                className="p-2 rounded-xl bg-gradient-to-r from-[#F77F00] to-[#FF9E40] text-white shadow-lg"
              >
                {isMenuOpen ? '✕' : '☰'}
              </motion.button>
            </div>
          </div>

          {/* Menu Mobile */}
          <AnimatePresence>
            {isMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="md:hidden bg-white/95 backdrop-blur-lg rounded-2xl shadow-xl border border-orange-100 mt-2 overflow-hidden"
              >
                <div className="py-4 space-y-2">
                  {/* Accueil Mobile */}
                  <Link
                    to="/dashboard"
                    onClick={(e) => {
                      handleAccueilClick(e);
                      setIsMenuOpen(false);
                    }}
                    className={`block px-4 py-3 mx-2 rounded-xl transition-all duration-300 font-semibold ${
                      isActiveLink("/dashboard")
                        ? "text-white bg-gradient-to-r from-[#F77F00] to-[#FF9E40] shadow-lg"
                        : "text-gray-700 hover:text-[#F77F00] hover:bg-orange-50"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span>🏠</span>
                      <span>Accueil</span>
                    </span>
                  </Link>

                  {/* Recherche Mobile */}
                  <Link
                    to="/inventaire"
                    onClick={() => setIsMenuOpen(false)}
                    className={`block px-4 py-3 mx-2 rounded-xl transition-all duration-300 font-semibold ${
                      isActiveLink("/inventaire")
                        ? "text-white bg-gradient-to-r from-[#0077B6] to-[#2E8B57] shadow-lg"
                        : "text-gray-700 hover:text-[#0077B6] hover:bg-blue-50"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span>🔍</span>
                      <span>Recherche</span>
                    </span>
                  </Link>

                  {/* Journal Mobile */}
                  {userRole === "Administrateur" && (
                    <Link
                      to="/journal"
                      onClick={() => setIsMenuOpen(false)}
                      className={`block px-4 py-3 mx-2 rounded-xl transition-all duration-300 font-semibold ${
                        isActiveLink("/journal")
                          ? "text-white bg-gradient-to-r from-[#2E8B57] to-[#0077B6] shadow-lg"
                          : "text-gray-700 hover:text-[#2E8B57] hover:bg-green-50"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span>📖</span>
                        <span>Journal</span>
                      </span>
                    </Link>
                  )}

                  {/* Profil Mobile */}
                  <Link
                    to="/profil"
                    onClick={() => setIsMenuOpen(false)}
                    className={`block px-4 py-3 mx-2 rounded-xl transition-all duration-300 font-semibold ${
                      isActiveLink("/profil")
                        ? "text-white bg-gradient-to-r from-[#F77F00] to-[#0077B6] shadow-lg"
                        : "text-gray-700 hover:text-[#F77F00] hover:bg-orange-50"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span>👤</span>
                      <span>Profil</span>
                    </span>
                  </Link>

                  {/* Déconnexion Mobile */}
                  <motion.button
                    onClick={handleLogoutClick}
                    whileTap={{ scale: 0.95 }}
                    className="block w-full text-left px-4 py-3 mx-2 text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-300 font-semibold"
                  >
                    <span className="flex items-center gap-3">
                      <span>🚪</span>
                      <span>Déconnexion</span>
                    </span>
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </nav>

      {/* Modal de confirmation de déconnexion */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full mx-auto border border-orange-100"
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-red-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-white text-2xl">🚪</span>
                </div>
                
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  Confirmer la déconnexion
                </h3>
                
                <p className="text-gray-600 mb-6">
                  Êtes-vous sûr de vouloir vous déconnecter ?
                </p>

                <div className="flex gap-3 justify-center">
                  <motion.button
                    onClick={cancelLogout}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-6 py-3 text-gray-600 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-300 font-semibold"
                  >
                    Annuler
                  </motion.button>
                  <motion.button
                    onClick={confirmLogout}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-300 font-semibold shadow-lg"
                  >
                    Se déconnecter
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;