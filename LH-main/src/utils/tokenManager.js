const TOKEN_KEY = "auth_token";
const ROLE_KEY = "user_role";
const PERMISSIONS_KEY = "user_permissions";
const USER_KEY = "user";

export const TokenManager = {
  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },

  setToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
  },

  getRole() {
    return localStorage.getItem(ROLE_KEY);
  },

  setRole(role) {
    localStorage.setItem(ROLE_KEY, role);
  },

  getPermissions() {
    const permissions = localStorage.getItem(PERMISSIONS_KEY);
    return permissions ? JSON.parse(permissions) : [];
  },

  setPermissions(permissions) {
    localStorage.setItem(PERMISSIONS_KEY, JSON.stringify(permissions));
  },

  getUser() {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  },

  setUser(user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  clearToken() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ROLE_KEY);
    localStorage.removeItem(PERMISSIONS_KEY);
    localStorage.removeItem(USER_KEY);
  },

  isLoggedIn() {
    return !!this.getToken();
  },

  hasPermission(permission) {
    const user = this.getUser();
    return user ? !!user[permission] : false;
  }
};
