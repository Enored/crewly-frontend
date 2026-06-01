import { PropsWithChildren, useEffect, useState } from 'react';
import { SupabaseAdapter } from '@/auth/adapters/supabase-adapter';
import { AuthContext } from '@/auth/context/auth-context';
import { loginWithBackendApi, logoutWithBackendApi } from '@/auth/lib/api-auth';
import * as authHelper from '@/auth/lib/helpers';
import { AuthModel, UserModel } from '@/auth/lib/models';

// Define the Supabase Auth Provider
function useInitialUserFromStorage(): UserModel | undefined {
  const token = authHelper.getAuth()?.access_token;
  const apiBase = import.meta.env.VITE_API_BASE_URL as string | undefined;
  if (token && apiBase?.trim()) {
    return authHelper.getStoredUser();
  }
  return undefined;
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [loading, setLoading] = useState(true);
  const [auth, setAuth] = useState<AuthModel | undefined>(authHelper.getAuth());
  const [currentUser, setCurrentUser] = useState<UserModel | undefined>(
    useInitialUserFromStorage,
  );
  const [isAdmin, setIsAdmin] = useState(false);

  // Check if user is admin
  useEffect(() => {
    setIsAdmin(currentUser?.is_admin === true);
  }, [currentUser]);

  const verify = async () => {
    const apiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
    if (apiBase) {
      const storedAuth = authHelper.getAuth();
      if (storedAuth?.access_token) {
        setAuth(storedAuth);
        const storedUser = authHelper.getStoredUser();
        setCurrentUser(storedUser ?? undefined);
      } else {
        saveAuth(undefined);
        setCurrentUser(undefined);
      }
      return;
    }

    console.log('AuthProvider: BYPASSING VERIFICATION - Setting mock user');

    const mockAuth: AuthModel = {
      access_token: 'mock_access_token_' + Date.now(),
      refresh_token: 'mock_refresh_token_' + Date.now(),
    };

    const mockUser: UserModel = {
      username: 'demo_user',
      email: 'demo@kt.com',
      first_name: 'Demo',
      last_name: 'User',
      fullname: 'Demo User',
      email_verified: true,
      occupation: 'Developer',
      company_name: 'KT Company',
      phone: '+1234567890',
      roles: [1],
      pic: '',
      language: 'en',
      is_admin: true,
    };

    saveAuth(mockAuth);
    setCurrentUser(mockUser);
  };

  const saveAuth = (next: AuthModel | undefined) => {
    setAuth(next);
    if (next) {
      authHelper.setAuth(next);
    } else {
      authHelper.removeAuth();
      authHelper.removeStoredUser();
    }
  };

  const login = async (username: string, password: string) => {
    const apiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
    if (apiBase) {
      const response = await loginWithBackendApi(username, password);
      saveAuth({
        access_token: response.access_token,
      });
      const user: UserModel = {
        username: response.user.username,
        email: response.user.email,
        first_name: response.user.username,
        last_name: '',
        email_verified: true,
        pic: '',
        language: 'en',
        is_admin: false,
      };
      authHelper.setStoredUser(user);
      setCurrentUser(user);
      return;
    }

    console.log('AuthProvider: BYPASSING LOGIN - Auto-authenticating user');

    const mockAuth: AuthModel = {
      access_token: 'mock_access_token_' + Date.now(),
      refresh_token: 'mock_refresh_token_' + Date.now(),
    };

    const mockUser: UserModel = {
      username: 'demo_user',
      email: username,
      first_name: 'Demo',
      last_name: 'User',
      fullname: 'Demo User',
      email_verified: true,
      occupation: 'Developer',
      company_name: 'KT Company',
      phone: '+1234567890',
      roles: [1],
      pic: '',
      language: 'en',
      is_admin: true,
    };

    saveAuth(mockAuth);
    setCurrentUser(mockUser);
  };

  const register = async (
    email: string,
    password: string,
    password_confirmation: string,
    firstName?: string,
    lastName?: string,
  ) => {
    try {
      const auth = await SupabaseAdapter.register(
        email,
        password,
        password_confirmation,
        firstName,
        lastName,
      );
      saveAuth(auth);
      const user = await getUser();
      setCurrentUser(user || undefined);
    } catch (error) {
      saveAuth(undefined);
      throw error;
    }
  };

  const requestPasswordReset = async (email: string) => {
    await SupabaseAdapter.requestPasswordReset(email);
  };

  const resetPassword = async (
    password: string,
    password_confirmation: string,
  ) => {
    await SupabaseAdapter.resetPassword(password, password_confirmation);
  };

  const resendVerificationEmail = async (email: string) => {
    await SupabaseAdapter.resendVerificationEmail(email);
  };

  const getUser = async () => {
    return await SupabaseAdapter.getCurrentUser();
  };

  const updateProfile = async (userData: Partial<UserModel>) => {
    return await SupabaseAdapter.updateUserProfile(userData);
  };

  const logout = async () => {
    const apiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
    const token = auth?.access_token ?? authHelper.getAuth()?.access_token;

    if (apiBase && token) {
      try {
        await logoutWithBackendApi(token);
      } catch {
        // Still clear local session if the API is unreachable
      }
    }

    try {
      await SupabaseAdapter.logout();
    } catch {
      // signOut can throw when there is no Supabase session or the client is mocked
    }

    saveAuth(undefined);
    setCurrentUser(undefined);
  };

  return (
    <AuthContext.Provider
      value={{
        loading,
        setLoading,
        auth,
        saveAuth,
        user: currentUser,
        setUser: setCurrentUser,
        login,
        register,
        requestPasswordReset,
        resetPassword,
        resendVerificationEmail,
        getUser,
        updateProfile,
        logout,
        verify,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
