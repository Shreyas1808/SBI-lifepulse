import React, { createContext, useContext, useState } from 'react';
import { useAuth } from './AuthContext';

export interface UserPersona {
  id: string;
  name: string;
  email: string;
  avatar: string;
  tag: string;
}

export const USER_PERSONAS: UserPersona[] = [
  {
    id: 'aarav_101',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@example.com',
    avatar: 'AS',
    tag: 'Tech Lead (Travel Focus & Salary Hike)',
  },
  {
    id: 'neha_202',
    name: 'Neha Patel',
    email: 'neha.patel@example.com',
    avatar: 'NP',
    tag: 'Newly Wed (Jewellery & Wedding Planner)',
  },
  {
    id: 'rajesh_303',
    name: 'Rajesh Kumar',
    email: 'rajesh.kumar@example.com',
    avatar: 'RK',
    tag: 'Family Man (School Fees & Medical)',
  },
  {
    id: 'amit_404',
    name: 'Amit Sen',
    email: 'amit.sen@example.com',
    avatar: 'AS',
    tag: 'Senior Planner (Retirement & Pharmacy)',
  },
];

interface UserContextType {
  currentUser: UserPersona;
  setCurrentUser: (user: UserPersona) => void;
  personas: UserPersona[];
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [currentPersona, setCurrentPersona] = useState<UserPersona>(USER_PERSONAS[0]);

  // Sync to auth user if logged in, otherwise use current simulated persona context
  const currentUser: UserPersona = user ? {
    id: user.uid,
    name: user.name,
    email: user.email,
    avatar: user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2),
    tag: user.email === 'aarav.sharma@example.com' ? 'Tech Lead (Travel Focus & Salary Hike)' :
         user.email === 'neha.patel@example.com' ? 'Newly Wed (Jewellery & Wedding Planner)' :
         user.email === 'rajesh.kumar@example.com' ? 'Family Man (School Fees & Medical)' :
         user.email === 'amit.sen@example.com' ? 'Senior Planner (Retirement & Pharmacy)' :
         'Custom User Profile'
  } : currentPersona;

  return (
    <UserContext.Provider value={{ currentUser, setCurrentUser: setCurrentPersona, personas: USER_PERSONAS }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
