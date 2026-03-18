
import { Content, User, Notification } from './types';

// On laisse les tableaux vides pour que l'application démarre sans données fictives
export const MOCK_COURSES: Content[] = [];

export const MOCK_USER: User = {
  id: '',
  name: '',
  email: '',
  role: 'STUDENT',
  interests: [],
  avatar: 'https://picsum.photos/id/64/200/200',
  active: true,
  favorites: [],
  createdAt: ''
};

export const MOCK_ADMIN: User = {
  id: '',
  name: 'Admin Global',
  email: 'admin@edusmart.ai',
  role: 'ADMIN',
  interests: [],
  avatar: 'https://picsum.photos/id/91/200/200',
  active: true,
  favorites: [],
  createdAt: ''
};

export const MOCK_NOTIFICATIONS: Notification[] = [];
