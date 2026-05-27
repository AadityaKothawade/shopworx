<template>
  <div>
    <div class="subtitle-2 font-weight-medium text-uppercase mb-3">Theme</div>
    <v-radio-group v-model="themeInput" class="mt-0">
      <v-radio label="Light" value="Light"></v-radio>
      <v-radio label="Dark" value="Dark"></v-radio>
    </v-radio-group>
  </div>
</template>

<script>
import { mapState, mapMutations } from 'vuex';

export default {
  name: 'Theme',
  computed: {
    ...mapState('cellwiseProductionDashboard', ['theme']),
    themeInput: {
      get() {
        return this.theme && this.theme.isDark ? 'Dark' : 'Light';
      },
      set(val) {
        const isDark = val === 'Dark';
        this.$vuetify.theme.dark = isDark;
        const updatedTheme = { ...this.theme, isDark };
        this.setTheme(updatedTheme);
      },
    },
  },
  methods: {
    ...mapMutations('cellwiseProductionDashboard', ['setTheme']),
  },
};
</script>
