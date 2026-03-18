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
  downloads: number;
  shares: number;
  views: number;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
}

export type Language = 'fr' | 'en';
export type Theme = 'light' | 'dark';
