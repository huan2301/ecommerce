export interface User {
  _id: string;
  username: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  phone?: string;
  admin?: boolean;
  createdAt?: string;
  updatedAt?: string;
}
