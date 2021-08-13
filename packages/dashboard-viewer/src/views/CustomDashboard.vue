<template>
  <div>
    <router-view />
  </div>
</template>

<script>
import { mapActions, mapState } from 'vuex';

export default {
  name: 'CustomDashboard',
  data() {
    return {};
  },
  computed: {
    ...mapState('user', ['me']),
    ...mapState('dashboard', ['machines']),
  },
  async created() {
    if (!this.me) {
      await this.getMe();
    }
    if (!this.machines.length) {
      await this.fetchMachines();
    }
  },
  methods: {
    ...mapActions('user', ['getMe']),
    ...mapActions('dashboard', ['fetchMachines']),
  },
};
</script>
