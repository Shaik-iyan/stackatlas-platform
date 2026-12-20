import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";

import type { User } from "../services/authService";
import { setAccessToken } from "../api/tokenStore";
import {
  login as loginService,
  signup as signupService,
  logout as logoutService,
  getCurrentUser,
  refreshToken,
} from "../services/authService";

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;

  login: (email: string, password: string) => Promise<void>;

  signup: (
    name: string,
    email: string,
    password: string,
    organizationName?: string
  ) => Promise<void>;

  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export const AuthProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore authentication when the application starts
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const refreshResponse = await refreshToken();

        setToken(refreshResponse.token);

        const userResponse = await getCurrentUser();

        setUser(userResponse.user);
      } catch {
        setUser(null);
        setToken(null);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Login
  const login = async (email: string, password: string) => {
    const response = await loginService({
      email,
      password,
    });

    setToken(response.token);
    setAccessToken(response.token); 
    setUser(response.user);
  };

  // Signup
  const signup = async (
    name: string,
    email: string,
    password: string,
    organizationName?: string
  ) => {
    await signupService({
      name,
      email,
      password,
      organizationName,
    });
  };

  // Logout
  const logout = async () => {
    try {
      await logoutService();
    } finally {
      setUser(null);
      setToken(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};