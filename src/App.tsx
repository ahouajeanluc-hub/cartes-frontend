import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Inventaire from "./pages/Inventaire";
import ImportExport from "./pages/ImportExport";
import Journal from "./pages/Journal";
import Profil from "./pages/Profil";

// ✅ Composant pour protéger les routes selon le rôle
interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

// ✅ FONCTION DE COMPARAISON NORMALISÉE DES RÔLES
const hasRequiredRole = (userRole: string, allowedRoles?: string[]): boolean => {
  if (!allowedRoles) return true;
  
  const normalizedUserRole = userRole.toLowerCase().trim();
  return allowedRoles.some(role => 
    role.toLowerCase().trim() === normalizedUserRole
  );
};

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  allowedRoles 
}) => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role") || "";

  // ✅ Vérification renforcée du token
  if (!token || token === "undefined" || token === "null") {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    return <Navigate to="/" replace />;
  }

  // ✅ UTILISATION DE LA COMPARAISON NORMALISÉE
  if (allowedRoles && !hasRequiredRole(role, allowedRoles)) {
    return (
      <div className="p-6 text-center text-red-600">
        Accès refusé : vous n'avez pas les droits pour accéder à cette page.
      </div>
    );
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Page de connexion */}
        <Route path="/" element={<Login />} />

        {/* Dashboard accessible à tous les connectés */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Inventaire accessible à tous */}
        <Route
          path="/inventaire"
          element={
            <ProtectedRoute>
              <Inventaire />
            </ProtectedRoute>
          }
        />

        {/* Import/Export : pas pour Opérateurs */}
        <Route
          path="/import-export"
          element={
            <ProtectedRoute allowedRoles={["Administrateur", "Superviseur", "Chef d'équipe"]}>
              <ImportExport />
            </ProtectedRoute>
          }
        />

        {/* Journal : seulement Administrateur */}
        <Route
          path="/journal"
          element={
            <ProtectedRoute allowedRoles={["Administrateur"]}>
              <Journal />
            </ProtectedRoute>
          }
        />

        {/* Profil : accessible à tous */}
        <Route
          path="/profil"
          element={
            <ProtectedRoute>
              <Profil />
            </ProtectedRoute>
          }
        />

        {/* Redirection par défaut */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;