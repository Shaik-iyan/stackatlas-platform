import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  loginUser,
  signupUser,
  logoutUser,
  refreshAccessToken,
  getCurrentUser,
} from "../services/authServices";

import { clearAccessToken } from "../services/token";

type User = {
  id: string;
  name: string;
  email: string;
};

type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (
    name: string,
    email: string,
    password: string,
    organizationName?: string
  ) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

let authInitializationPromise: Promise<User | null> | null = null;

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const handleAuthExpired = () => {
      clearAccessToken();
      setUser(null);
      authInitializationPromise = Promise.resolve(null);
    };

    window.addEventListener("auth:expired", handleAuthExpired);

    if (!authInitializationPromise) {
      authInitializationPromise = (async () => {
        try {
          await refreshAccessToken();
          return await getCurrentUser();
        } catch {
          clearAccessToken();
          return null;
        }
      })();
    }

    const initializeAuth = async () => {
      try {
        const currentUser = await authInitializationPromise!;
        setUser(currentUser);
      } finally {
        setIsLoading(false);
      }
    };

    void initializeAuth();

    return () => {
      window.removeEventListener("auth:expired", handleAuthExpired);
    };
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const loggedInUser = await loginUser(email, password);
      setUser(loggedInUser);
      authInitializationPromise = Promise.resolve(loggedInUser);
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (
    name: string,
    email: string,
    password: string,
    organizationName?: string
  ) => {
    await signupUser(name, email, password, organizationName);
  };

  const logout = async () => {
    try {
      await logoutUser();
    } catch {
      // The server may be unreachable; logoutUser clears the local token in finally.
      // Keep the user signed out locally even when the logout request fails.
    } finally {
      setUser(null);
      authInitializationPromise = Promise.resolve(null);
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: user !== null,
    isLoading,
    login,
    signup,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
};
