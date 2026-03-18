
export type Role = 'STUDENT' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  interests: string[];
  avatar: string;
  active: boolean;
  favorites: string[];
  createdAt: string;
}

export type ContentType = 'COURSE' | 'VIDEO' | 'EXERCISE' | 'PDF';

export interface Content {
  id: string;
  title: string;
  description: string;
  type: ContentType;
  category: string;
  author: string;
  thumbnail: string;
  url: string;
  stats?: {
    views: number;
    downloads: number;
    shares: number;
  };
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
}

// Interface pour la réponse IA (utile pour apiService)
export interface AIRecommendationResponse {
  ai_message: string;
  recommendations: Content[];
}
export type Language = 'fr' | 'en';
export type Theme = 'light' | 'dark';
