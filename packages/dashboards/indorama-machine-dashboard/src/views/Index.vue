<template>
  <div style="height: 100%">
    <v-progress-circular
      v-if="loading"
      :size="100"
      :width="7"
      color="primary"
      indeterminate
      style="position: absolute; top: 50%; left: 50%; z-index: 1"
    >Loading...</v-progress-circular>
    <template v-else>
      <config-drawer />
      <router-view />
    </template>
  </div>
</template>

<script>
import { mapActions, mapMutations, mapState } from 'vuex';
import ConfigDrawer from '../components/ConfigDrawer.vue';

export default {
  name: 'Index',
  components: {
    ConfigDrawer,
  },
  data() {
    return {
      sseClient: null,
      sseReconnectTimer: null,
      readyState: 0,
    };
  },
  async created() {
    this.setShowHeaderButtons(true);
    this.setShowHomeButton(true);

    await this.GET_CONFIG();

    const machineName = this.$route.query.machine || null;

    await this.GET_MACHINE_MASTER_DATA();

    if (machineName) {
      this.SET_SELECTED_MACHINE(machineName);
    }

    this.SET_DEFAULT_SELECTION(machineName);
    await this.GET_DASHBOARD_DATA();
  },
  computed: {
    ...mapState('indoramaMachineDashboard', ['loading', 'config']),
  },

  beforeMount() {
    this.initAsmSse();
  },

  beforeDestroy() {
    this.setShowHeaderButtons(true);
    this.setShowHomeButton(false);
    this.closeAsmSse();
  },
  methods: {
    ...mapMutations('helper', ['setShowHeaderButtons', 'setShowHomeButton']),
    ...mapMutations('indoramaMachineDashboard', ['SET_SELECTED_MACHINE']),
    ...mapActions('indoramaMachineDashboard', [
      'GET_CONFIG',
      'GET_DASHBOARD_DATA',
      'GET_MACHINE_MASTER_DATA',
      'SET_DEFAULT_SELECTION',
      'HANDLE_ASM_EVENT',
    ]),

    parseAsmPayload(rawData) {
      try {
        const parsed = JSON.parse(rawData);
        return typeof parsed === 'string' ? JSON.parse(parsed) : parsed;
      } catch {
        return null;
      }
    },

    initAsmSse() {
      this.closeAsmSse(false);
      this.sseClient = new EventSource('/sse/asm');
      this.readyState = this.sseClient.readyState;

      this.sseClient.onopen = (event) => {
        this.readyState = event.target.readyState;
        if (this.sseReconnectTimer) {
          clearTimeout(this.sseReconnectTimer);
          this.sseReconnectTimer = null;
        }
      };

      this.sseClient.onerror = (event) => {
        this.readyState = event.target.readyState;
        this.closeAsmSse(false);
        this.scheduleAsmSseReconnect();
      };

      ['shift', 'hourly', 'plan'].forEach((eventName) => {
        this.sseClient.addEventListener(eventName, async (event) => {
          await this.handleAsmSseEvent(event);
        });
      });
    },

    async handleAsmSseEvent(event) {
      const eventData = this.parseAsmPayload(event.data);
      if (!eventData) {
        return;
      }

      await this.HANDLE_ASM_EVENT({
        ...eventData,
        asmEventType: event.type,
        type: event.type || eventData.type,
      });
    },

    scheduleAsmSseReconnect() {
      if (this.sseReconnectTimer) {
        return;
      }

      this.sseReconnectTimer = setTimeout(() => {
        this.sseReconnectTimer = null;
        this.initAsmSse();
      }, 5000);
    },

    closeAsmSse(clearReconnectTimer = true) {
      if (clearReconnectTimer && this.sseReconnectTimer) {
        clearTimeout(this.sseReconnectTimer);
        this.sseReconnectTimer = null;
      }

      if (this.sseClient) {
        this.sseClient.close();
        this.sseClient = null;
      }
    },
  },
};
</script>
