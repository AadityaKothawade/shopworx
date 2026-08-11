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
import {
  getDummyAsmEvent,
  isDummyDataEnabled,
} from '../service/dummy-data.service';

const getRouteMachine = (machine) => {
  if (Array.isArray(machine)) {
    return machine[0] || null;
  }

  return machine || null;
};

export default {
  name: 'Index',
  components: {
    ConfigDrawer,
  },
  data() {
    return {
      sseClient: null,
      sseReconnectTimer: null,
      asmDummyTimer: null,
      readyState: 0,
    };
  },
  async created() {
    this.setShowHeaderButtons(true);
    this.setShowHomeButton(true);

    await this.GET_CONFIG();

    const machineName = getRouteMachine(this.$route.query.machine);

    await this.GET_MACHINE_MASTER_DATA();

    if (machineName) {
      this.SET_SELECTED_MACHINE(machineName);
    }

    this.SET_DEFAULT_SELECTION(machineName);
    await this.GET_DASHBOARD_DATA();
  },
  computed: {
    ...mapState('singleMachineDashboard', [
      'loading',
      'config',
      'machineName',
      'machinedata',
      'currentShift',
      'currentDate',
    ]),
    ...mapState('singleMachineDashboard/productionStatus', ['productionstatus']),
    dummyDataEnabled() {
      return isDummyDataEnabled(this.config);
    },
  },
  watch: {
    machineName(machineName) {
      this.syncMachineQuery(machineName);
    },
    '$route.query.machine': async function routeMachineWatcher(machine) {
      const machineName = getRouteMachine(machine);

      if (!machineName || machineName === this.machineName) {
        return;
      }

      this.SET_SELECTED_MACHINE(machineName);
      await this.REFRESH_SELECTED_MACHINE_DATA();
    },
    dummyDataEnabled() {
      this.initAsmSse();
    },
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
    ...mapMutations('singleMachineDashboard', ['SET_SELECTED_MACHINE']),
    ...mapActions('singleMachineDashboard', [
      'GET_CONFIG',
      'GET_DASHBOARD_DATA',
      'GET_MACHINE_MASTER_DATA',
      'REFRESH_SELECTED_MACHINE_DATA',
      'SET_DEFAULT_SELECTION',
      'HANDLE_ASM_EVENT',
    ]),

    syncMachineQuery(machineName) {
      const routeMachine = getRouteMachine(this.$route.query.machine);

      if (machineName === routeMachine) {
        return;
      }

      const query = {
        ...this.$route.query,
      };

      if (machineName) {
        query.machine = machineName;
      } else {
        delete query.machine;
      }

      this.$router.replace({ query }).catch(() => {});
    },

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

      if (this.dummyDataEnabled) {
        this.initDummyAsm();
        return;
      }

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

    initDummyAsm() {
      this.asmDummyTimer = setInterval(async () => {
        await this.HANDLE_ASM_EVENT(getDummyAsmEvent({
          machinedata: this.machinedata,
          machineName: this.machineName,
          currentShift: this.currentShift,
          currentDate: this.currentDate,
          productionStatus: {
            productionstatus: this.productionstatus,
          },
        }));
      }, 15000);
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
      }, 50000);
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

      if (this.asmDummyTimer) {
        clearInterval(this.asmDummyTimer);
        this.asmDummyTimer = null;
      }
    },
  },
};
</script>
