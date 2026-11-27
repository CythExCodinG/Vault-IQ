import React, { createContext, useContext, useEffect, useState } from "react";
import { fetchApi } from "../lib/api";

export type User = {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  currency?: string;
};

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  isGoogleLinked: boolean | null;
  login: () => void;
  loginWithCredentials: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  linkGoogle: () => void;
  updateCurrency: (currency: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGoogleLinked, setIsGoogleLinked] = useState<boolean | null>(null);

  useEffect(() => {
    async function checkSession() {
      try {

        const session = await fetchApi("/auth/session");
        if (session && session.user) {

          try {
            const profile = await fetchApi("/user/profile");
            setUser({ ...session.user, currency: profile.currency || "INR" });
          } catch(e) {
            setUser(session.user);
          }
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Failed to fetch session:", error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    checkSession();
  }, []);

  useEffect(() => {
    async function checkGoogleLink() {
      if (!user) {
        setIsGoogleLinked(null);
        return;
      }
      try {
        const data = await fetchApi("/account/google-linked");
        setIsGoogleLinked(data.linked);
      } catch (error) {
        console.error("Failed to check Google link status:", error);
        setIsGoogleLinked(null);
      }
    }

    checkGoogleLink();
  }, [user]);

  const login = async () => {
    const apiUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";

    try {
      const res = await fetch(`${apiUrl}/auth/csrf`, { credentials: "include" });
      const { csrfToken } = await res.json();
      
      const form = document.createElement("form");
      form.method = "POST";
      form.action = `${apiUrl}/auth/signin/google`;
      
      const csrfInput = document.createElement("input");
      csrfInput.type = "hidden";
      csrfInput.name = "csrfToken";
      csrfInput.value = csrfToken;
      form.appendChild(csrfInput);
      
      const callbackInput = document.createElement("input");
      callbackInput.type = "hidden";
      callbackInput.name = "callbackUrl";
      callbackInput.value = window.location.origin + "/dashboard";
      form.appendChild(callbackInput);
      
      document.body.appendChild(form);
      form.submit();
    } catch (error) {
      console.error("Failed to initiate login:", error);
    }
  };

  const linkGoogle = login;

  const loginWithCredentials = async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
    const apiUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";

    try {

      const csrfRes = await fetch(`${apiUrl}/auth/csrf`, { credentials: "include" });
      const { csrfToken } = await csrfRes.json();

      const res = await fetch(`${apiUrl}/auth/callback/credentials`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        credentials: "include",
        body: new URLSearchParams({
          csrfToken,
          email,
          password,
          redirect: "false",
          json: "true",
          callbackUrl: window.location.origin + "/dashboard",
        }),
        redirect: "manual",
      });

      const session = await fetchApi("/auth/session");
      if (session && session.user) {
        try {
          const profile = await fetchApi("/user/profile");
          setUser({ ...session.user, currency: profile.currency || "INR" });
        } catch(e) {
          setUser(session.user);
        }
        return { ok: true };
      }
      return { ok: false, error: "Invalid email or password" };
    } catch (error: any) {
      console.error("Credentials login error:", error);
      return { ok: false, error: error.message || "Login failed" };
    }
  };

  const register = async (name: string, email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
    try {
      await fetchApi("/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });

      const loginResult = await loginWithCredentials(email, password);
      return loginResult;
    } catch (error: any) {
      console.error("Registration error:", error);
      return { ok: false, error: error.message || "Registration failed" };
    }
  };

  const logout = async () => {
    const apiUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";

    try {
      const res = await fetch(`${apiUrl}/auth/csrf`, { credentials: "include" });
      const { csrfToken } = await res.json();
      
      const form = document.createElement("form");
      form.method = "POST";
      form.action = `${apiUrl}/auth/signout`;
      
      const csrfInput = document.createElement("input");
      csrfInput.type = "hidden";
      csrfInput.name = "csrfToken";
      csrfInput.value = csrfToken;
      form.appendChild(csrfInput);
      
      const callbackInput = document.createElement("input");
      callbackInput.type = "hidden";
      callbackInput.name = "callbackUrl";
      callbackInput.value = window.location.origin;
      form.appendChild(callbackInput);
      
      document.body.appendChild(form);
      form.submit();
    } catch (error) {
      console.error("Failed to initiate logout:", error);
    }
  };

  const updateCurrency = async (currency: string) => {
    try {
      await fetchApi("/user/currency", {
        method: "PUT",
        body: JSON.stringify({ currency }),
      });
      if (user) {
        setUser({ ...user, currency });
      }
    } catch (error) {
      console.error("Failed to update currency:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, isGoogleLinked, login, loginWithCredentials, register, logout, linkGoogle, updateCurrency }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
