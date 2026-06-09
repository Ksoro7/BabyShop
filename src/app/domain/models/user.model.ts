export interface User {
  id: string;
  email: string;
  nom: string;
  role: 'ADMIN' | 'USER';
  avatarUrl?: string;
}
