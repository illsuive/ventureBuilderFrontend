import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { authApi } from '../api/services';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isHydrating: true, // Flag to block route checking during app load

      setAuth: (user, token) => {
        if (token) {
          localStorage.setItem('token', token);
        }
        set({
          user,
          token,
          isAuthenticated: Boolean(token),
          isHydrating: false,
        });
      },

      // Re-verify token on page reload using getMe()
      initAuth: async () => {
        const token = localStorage.getItem('token') || get().token;
        
        if (!token) {
          set({ user: null, token: null, isAuthenticated: false, isHydrating: false });
          return;
        }

        try {
          // Hit backend /auth/me to fetch fresh user data
          const res = await authApi.getMe();
          const user = res.data?.user || res.data?.data || res.data;

          set({
            user,
            token,
            isAuthenticated: true,
            isHydrating: false,
          });
        } catch (err) {
          console.error('Session restoration failed:', err);
          // Token is invalid/expired -> clear state
          localStorage.removeItem('token');
          localStorage.removeItem('auth-storage');
          set({ user: null, token: null, isAuthenticated: false, isHydrating: false });
        }
      },

      logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('auth-storage');
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isHydrating: false,
        });
      },

      hasRole: (allowedRoles = []) => {
        const currentUser = get().user;
        if (!currentUser || !currentUser.role) return false;
        if (allowedRoles.length === 0) return true;
        return allowedRoles.includes(currentUser.role);
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);