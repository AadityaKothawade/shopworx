<template>
  <div>
    <div>
      THEME
    </div>
    <v-radio-group
      dense
      hide-details
      class="ma-0 pa-0"
      v-model="currentTheme"
    >
      <v-radio
        v-for="(theme, n) in themes"
        :key="n"
        :label="$t(`cylinderblockdashboard.${theme}`)"
        :value="theme"
      ></v-radio>
    </v-radio-group>
  </div>
</template>

<script>
import { mapState, mapMutations } from 'vuex';

export default {
  name: 'Theme',
  computed: {
    ...mapState('cylinderblockdashboard', ['selectedTheme', 'themes']),
    queries() {
      return this.$route.query;
    },
    currentTheme: {
      get() {
        return this.selectedTheme;
      },
      set(theme) {
        this.setTheme(theme);
      },
    },
  },
  methods: {
    ...mapMutations('cylinderblockdashboard', ['setSelectedTheme']),
    setTheme(theme) {
      if (theme === 'dark') {
        localStorage.setItem('dark', true);
      } else {
        localStorage.setItem('dark', false);
      }
      const query = {
        ...this.queries,
        theme,
      };
      this.$router.replace({ query }).catch(() => {});
      this.setSelectedTheme(theme);
    },
  },
};
</script>
