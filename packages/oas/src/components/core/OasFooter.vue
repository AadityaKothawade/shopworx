<template>
  <v-footer
    app
    dark
  >
    <v-card-text class="pa-0">
      <v-chip :color="color" label class="font-weight-medium">
        <v-icon left small style="margin-bottom:2px;">
          {{ icon }}
        </v-icon>
        {{ text }}
      </v-chip>
    </v-card-text>
  </v-footer>
</template>

<script>
import { mapState, mapActions, mapMutations } from 'vuex';

export default {
  name: 'OasFooter',
  data() {
    return {
      icon: 'mdi-cloud-off-outline',
      text: 'Disconnected',
      color: 'error',
      timeout: null,
    };
  },
  computed: {
    ...mapState('helper', ['isConnected', 'isSessionValid']),
  },
  watch: {
    isSessionValid(val) {
      if (!val) {
        clearTimeout(this.timeout);
      }
    },
  },
  methods: {
    ...mapMutations('helper', ['setIsConnected']),
    ...mapActions('helper', ['getServerTime']),
    async getConnectionStatus() {
      clearTimeout(this.timeout);
      await this.getServerTime();
      if (this.isConnected) {
        this.icon = 'mdi-cloud-outline';
        this.text = 'Connected';
        this.color = 'success';
      } else {
        this.icon = 'mdi-cloud-off-outline';
        this.text = 'Disconnected';
        this.color = 'error';
      }
      if (navigator.onLine) {
        this.timeout = setTimeout(() => {
          this.getConnectionStatus();
        }, 60 * 1000);
      }
    },
  },
  created() {
    this.getConnectionStatus();
  },
  mounted() {
    window.addEventListener('offline', () => this.getConnectionStatus());
    window.addEventListener('online', () => this.getConnectionStatus());
  },
  beforeDestroy() {
    clearTimeout(this.timeout);
  },
};
</script>
