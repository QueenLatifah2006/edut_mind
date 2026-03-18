
import axios from 'axios';
import { User, Content, Notification } from '../types';

const API_URL = 'http://localhost:5000/api';

// Helper pour transformer _id en id (standard MongoDB vers standard Frontend)
const mapId = (data: any): any => {
  if (!data) return data;
  
  if (Array.isArray(data)) {
    return data.map(item => mapId(item));
  }
  
  if (typeof data === 'object') {
    const newObj = { ...data };
    if (newObj._id) {
      newObj.id = newObj._id;
    }
    // Si l'objet contient des propriétés qui sont des tableaux (ex: recommendations)
    for (const key in newObj) {
      if (Array.isArray(newObj[key])) {
        newObj[key] = mapId(newObj[key]);
      }
    }
    return newObj;
  }
  return data;
};


// Interface pour la réponse de l'IA
export interface AIRecommendationResponse {
  ai_message: string;
  recommendations: Content[];
}

export const apiService = {
  // Auth
  login: async (email: string) => {
    const res = await axios.post(`${API_URL}/auth/login`, { email });
    return mapId(res.data) as User;
  },
  signup: async (userData: Partial<User>) => {
    const res = await axios.post(`${API_URL}/auth/signup`, userData);
    return mapId(res.data) as User;
  },

  // Users
  getUsers: async () => {
    const res = await axios.get(`${API_URL}/users`);
    return mapId(res.data) as User[];
  },
  updateUser: async (id: string, data: Partial<User>) => {
    const res = await axios.put(`${API_URL}/users/${id}`, data);
    return mapId(res.data) as User;
  },
  updateStats: async (courseId: string, action: 'views' | 'downloads' | 'shares') => {
  const res = await axios.patch(`${API_URL}/courses/${courseId}/stats`, { action });
  return res.data;
},

  // Courses
  getCourses: async (search?: string) => {
    const res = await axios.get(`${API_URL}/courses`, { params: { search } });
    return mapId(res.data) as Content[];
  },
   // Pour charger un cours spécifique (utilisé dans CourseView)
  getCourseById: async (id: string) => {
    const res = await axios.get(`${API_URL}/courses/${id}`);
    return mapId(res.data) as Content;
  },

  // Pour l'apprentissage IA du temps passé (utilisé dans CourseView)
  trackInterest: async (userId: string, category: string, timeSpent: number) => {
    const res = await axios.post(`${API_URL}/users/track-interest`, { 
      userId, 
      category, 
      timeSpent 
    });
    return res.data;
  },

  deleteCourse: async (id: string) => {
    const res = await axios.delete(`${API_URL}/courses/${id}`);
    return res.data;
  },

  
  toggleFavorite: async (userId: string, courseId: string) => {
    const res = await axios.post(`${API_URL}/courses/${courseId}/favorite`, { userId });
    return mapId(res.data) as User;
  },
  deleteUser: async (id: string) => {
    return await axios.delete(`${API_URL}/users/${id}`);
  },

  // Ajout Cours (Important: FormData pour le fichier)
  addCourse: async (formData: FormData) => {
    const res = await axios.post(`${API_URL}/courses`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return mapId(res.data);
  },

  // Dans src/services/apiService.ts
updateCourse: async (id: string, formData: FormData) => {
  const res = await axios.put(`${API_URL}/courses/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return mapId(res.data) as Content;
},

  // Création d'étudiant par l'admin
  createStudent: async (userData: any) => {
    const res = await axios.post(`${API_URL}/auth/signup`, userData);
    return mapId(res.data);
  },

  // IA Recommendations
  getRecommendations: async (userId: string) => {
    const res = await axios.get(`${API_URL}/recommendations/${userId}`);
    return mapId(res.data) as AIRecommendationResponse;
  },

  // Notifications
  getNotifications: async (userId: string) => {
    const res = await axios.get(`${API_URL}/notifications/${userId}`);
    return mapId(res.data) as Notification[];
  },

  // Admin Stats
  getStats: async () => {
    const res = await axios.get(`${API_URL}/admin/stats`);
    return res.data; // Pas de mapping ID nécessaire pour les stats
  }
};
