/**
 * Theme Store Module
 * Manages light/dark mode theme state
 */

const state = {
  // Default to dark mode
  isDarkMode: true,
  themes: {
    light: {
      name: 'light',
      displayName: 'Light Mode',
      icon: 'fas fa-sun',
    },
    dark: {
      name: 'dark',
      displayName: 'Dark Mode',
      icon: 'fas fa-moon',
    },
  },
};

const getters = {
  /**
   * Get current theme mode
   */
  isDarkMode: (state) => state.isDarkMode,

  /**
   * Get current theme name
   */
  currentTheme: (state) => (state.isDarkMode ? 'dark' : 'light'),

  /**
   * Get current theme object
   */
  currentThemeObject: (state, getters) => state.themes[getters.currentTheme],

  /**
   * Get theme toggle icon
   */
  themeToggleIcon: (state) => (state.isDarkMode ? 'fas fa-sun' : 'fas fa-moon'),

  /**
   * Get theme toggle text
   */
  themeToggleText: (state) => (state.isDarkMode ? 'Light Mode' : 'Dark Mode'),
};

const mutations = {
  /**
   * Set theme mode
   */
  SET_THEME_MODE(state, isDarkMode) {
    state.isDarkMode = isDarkMode;
  },

  /**
   * Toggle theme mode
   */
  TOGGLE_THEME(state) {
    state.isDarkMode = !state.isDarkMode;
  },
};

const actions = {
  /**
   * Initialize theme from localStorage or default
   */
  initializeTheme({ commit }) {
    try {
      const savedTheme = localStorage.getItem('energy-dashboard-theme');
      if (savedTheme !== null) {
        const isDarkMode = savedTheme === 'dark';
        commit('SET_THEME_MODE', isDarkMode);
      }
      // If no saved theme, keep default (dark mode)
    } catch (error) {
      console.warn('Failed to load theme from localStorage:', error);
      // Keep default theme (dark mode)
    }
  },

  /**
   * Set theme mode and persist to localStorage
   */
  setTheme({ commit }, isDarkMode) {
    commit('SET_THEME_MODE', isDarkMode);

    try {
      const themeName = isDarkMode ? 'dark' : 'light';
      localStorage.setItem('energy-dashboard-theme', themeName);

      // Apply theme to document
      document.documentElement.setAttribute('data-theme', themeName);

      console.log(`Theme changed to: ${themeName}`);
    } catch (error) {
      console.warn('Failed to save theme to localStorage:', error);
    }
  },

  /**
   * Toggle between light and dark mode
   */
  toggleTheme({ dispatch, state }) {
    const newTheme = !state.isDarkMode;
    dispatch('setTheme', newTheme);
  },
};

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions,
};
