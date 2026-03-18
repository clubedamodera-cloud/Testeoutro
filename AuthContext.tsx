import React, { createContext, useState, useEffect, ReactNode, useContext } from 'react';
import { User } from '../types';

interface AuthContextType {
  currentUser: User | null;
  users: User[];
  login: (identifier: string, password: string) => Promise<void>;
  logout: () => void;
  register: (userData: Omit<User, 'id'>) => Promise<void>;
  resetPassword: (cpf: string, dob: string, newPassword: string) => Promise<void>;
  updateUserData: (userId: string, data: { name?: string; email?: string }) => Promise<User>;
  changePassword: (userId: string, oldPassword: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 1. ZERANDO O BANCO DE DADOS LOCAL
const getUsersFromStorage = (): User[] => {
  try {
    const usersJSON = localStorage.getItem('users');
    if (usersJSON) {
      const users = JSON.parse(usersJSON);
      if (Array.isArray(users)) {
        return users;
      }
    }
    return []; // Retorna vazio em vez de criar um "Cliente Teste"
  } catch (e) {
    return []; // Fallback seguro
  }
};

const saveUsersToStorage = (users: User[]) => {
  localStorage.setItem('users', JSON.stringify(users));
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const user = sessionStorage.getItem('currentUser');
      return user ? JSON.parse(user) : null;
    } catch (e) {
      return null;
    }
  });

  const [users, setUsers] = useState<User[]>(getUsersFromStorage());

  useEffect(() => {
    saveUsersToStorage(users);
  }, [users]);

  const login = (identifier: string, password: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const userFound = users.find(
          u => u.email === identifier || u.cpf === identifier.replace(/\D/g, '')
        );

        if (!userFound) {
          return reject(new Error('USER_NOT_FOUND'));
        }

        if (userFound.password === password) {
          const userToSave = { ...userFound };
          delete userToSave.password;
          setCurrentUser(userToSave);
          sessionStorage.setItem('currentUser', JSON.stringify(userToSave));
          resolve();
        } else {
          reject(new Error('INVALID_CREDENTIALS'));
        }
      }, 500);
    });
  };
  
  const register = (userData: Omit<User, 'id' | 'password'> & { password?: string }): Promise<void> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (users.some(u => u.cpf === userData.cpf)) {
          return reject(new Error('Um usuário com este CPF já existe.'));
        }
        if (users.some(u => u.email === userData.email)) {
          return reject(new Error('Um usuário com este email já existe.'));
        }

        const newUser: User = {
          ...userData,
          id: Date.now().toString(),
          cpf: userData.cpf.replace(/\D/g, ''),
        } as User;

        setUsers(prevUsers => [...prevUsers, newUser]);
        
        const userToSave = { ...newUser };
        delete userToSave.password;
        setCurrentUser(userToSave);
        sessionStorage.setItem('currentUser', JSON.stringify(userToSave));
        resolve();
      }, 500);
    });
  };

  const logout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem('currentUser');
  };

  const resetPassword = (cpf: string, dob: string, newPassword: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const cleanCpf = cpf.replace(/\D/g, '');
        const userIndex = users.findIndex(u => u.cpf === cleanCpf && u.dob === dob);
        if (userIndex === -1) {
          return reject(new Error('CPF e/ou data de nascimento incorretos.'));
        }
        const updatedUsers = [...users];
        updatedUsers[userIndex].password = newPassword;
        setUsers(updatedUsers);
        resolve();
      }, 500);
    });
  };

  const updateUserData = (userId: string, data: { name?: string; email?: string }): Promise<User> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const userIndex = users.findIndex(u => u.id === userId);
        if (userIndex === -1) return reject(new Error('Usuário não encontrado.'));

        const updatedUsers = [...users];
        const updatedUser = { ...updatedUsers[userIndex], ...data };
        updatedUsers[userIndex] = updatedUser;
        setUsers(updatedUsers);

        const userToSave = { ...updatedUser };
        delete userToSave.password;
        setCurrentUser(userToSave);
        sessionStorage.setItem('currentUser', JSON.stringify(userToSave));
        resolve(userToSave);
      }, 500);
    });
  };

  const changePassword = (userId: string, oldPassword: string, newPassword: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const userIndex = users.findIndex(u => u.id === userId);
        if (userIndex === -1) return reject(new Error('Usuário não encontrado.'));

        const user = users[userIndex];
        if (user.password !== oldPassword) {
          return reject(new Error('Senha atual incorreta.'));
        }

        const updatedUsers = [...users];
        updatedUsers[userIndex].password = newPassword;
        setUsers(updatedUsers);
        resolve();
      }, 500);
    });
  };

  return (
    <AuthContext.Provider value={{ currentUser, users, login, logout, register, resetPassword, updateUserData, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};