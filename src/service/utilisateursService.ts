// ===== services/utilisateursService.ts =====
export interface LoginData {
  NomUtilisateur: string;
  MotDePasse: string;
}

export interface Utilisateur {
  id: string; // ✅ MongoDB ObjectId
  NomComplet: string;
  NomUtilisateur: string;
  Email: string;
  Agence: string;
  Role: "Administrateur" | "Superviseur" | "Chef d'équipe" | "Opérateur"; // ✅ Rôles exacts
}

export interface LoginResponse {
  message: string;
  token: string;
  utilisateur: Utilisateur;
}

// ✅ URL CORRIGÉE pour la production
export const loginUser = async (data: LoginData): Promise<LoginResponse> => {
  try {
    const API_URL = import.meta.env.VITE_API_URL || 'https://cartes-backend.onrender.com/api';
    
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Erreur lors de la connexion");
    }

    const result: LoginResponse = await response.json();
    return result;
  } catch (error: any) {
    throw error;
  }
};