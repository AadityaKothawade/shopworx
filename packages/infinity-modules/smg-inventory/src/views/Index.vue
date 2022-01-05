<template>
  <div style="height: 100%">
    <inventory-loading v-if="loading" />
    <template v-else>
      <v-fade-transition mode="out-in">
        <router-view />
      </v-fade-transition>
    </template>
  </div>
</template>

<script>
import { mapMutations, mapState, mapActions } from 'vuex';
import InventoryLoading from './InventoryLoading.vue';

export default {
  name: 'InventoryIndex',
  components: {
    InventoryLoading,
  },
  data() {
    return {
      loading: false,
    };
  },
  computed: {
    ...mapState('webApp', ['config', 'storageLocation']),
  },
  async created() {
    console.log('created called');
    this.loading = true;
    const config = localStorage.getItem(this.storageLocation.maintenanceTask);
    if (config) {
      this.setConfig(JSON.parse(config));
    } else {
      this.resetConfig();
    }
    await Promise.all([
      this.fetchAssets(),
    ]);
    this.loading = false;
  },
  methods: {
    ...mapMutations('webApp', ['setConfig', 'resetConfig']),
    ...mapActions('maintenanceTask', ['fetchAssets']),
  },
  watch: {
    config: {
      deep: true,
      handler(val) {
        localStorage.setItem(this.storageLocation.maintenanceTask, JSON.stringify(val));
      },
    },
  },
};
</script>
