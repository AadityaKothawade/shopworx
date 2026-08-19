<template>
  <div>
    <div class="caption font-weight-medium" style="letter-spacing:0.8px;text-transform:uppercase;">
      THEME
    </div>
    <v-radio-group
      dense
      hide-details
      class="ma-0 pa-0 mt-1"
      v-model="currentTheme"
    >
      <v-radio label="Light" value="light" />
      <v-radio label="Dark" value="dark" />
    </v-radio-group>
  </div>
</template>

<script>
import { mapMutations } from 'vuex';

export default {
  name: 'Theme',
  computed: {
    currentTheme: {
      get() {
        return this.$vuetify.theme.dark ? 'dark' : 'light';
      },
      set(theme) {
        this.setTheme(theme);
      },
    },
  },
  methods: {
    ...mapMutations('helper', ['setIsDark']),
    setTheme(theme) {
      const isDark = theme === 'dark';
      localStorage.setItem('dark', isDark);
      this.setIsDark(isDark);
      const query = { ...this.$route.query, theme };
      this.$router.replace({ query }).catch(() => {});
    },
  },
};
</script>
