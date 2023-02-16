<template>
  <div>
    <div>
      DASHBOARD SCREEN
    </div>
    <v-radio-group
      dense
      hide-details
      class="ma-0 pa-0"
      v-model="screen"
    >
      <v-radio
        v-for="(screen, n) in screens"
        :key="n"
        :label="screen.label"
        :value="screen"
      ></v-radio>
    </v-radio-group>
  </div>
</template>

<script>
import { mapState, mapMutations } from 'vuex';

export default {
  name: 'SelectScreen',
  data() {
    return {
      screens: [{
        label: 'First Screen',
        value: 'first',
      }, {
        label: 'Second Screen',
        value: 'second',
      }],
    };
  },
  created() {
    if (this.queries && this.queries.screen) {
      this.setScreenFromQuery(this.queries.screen);
    } else if (!this.selectedScreen) {
      this.setScreen(this.screens[0]);
    }
  },
  computed: {
    ...mapState('managementTrendDashboard', ['selectedScreen']),
    queries() {
      return this.$route.query;
    },
    screen: {
      get() {
        return this.selectedScreen;
      },
      set(screen) {
        this.setScreen(screen);
      },
    },
  },
  methods: {
    ...mapMutations('managementTrendDashboard', ['setSelectedScreen']),
    setScreenFromQuery(value) {
      const screen = this.screens.find((v) => v.value === value);
      if (screen) {
        this.setSelectedScreen(screen);
      } else {
        this.setScreen(this.screens[0]);
      }
    },
    setScreen(screen) {
      const query = {
        ...this.queries,
        screen: screen.value,
      };
      this.$router.replace({ query });
      this.setSelectedScreen(screen);
    },
  },
};
</script>
