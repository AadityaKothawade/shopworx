<template>
  <div style="height:100%">
    <rst-process-dashboard-loading v-if="loading" />
    <template v-else>
      <v-fade-transition mode="out-in">
        <router-view />
      </v-fade-transition>
    </template>
  </div>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';
import rstProcessDashboardLoading from './ProcessDashboardLoading.vue';

export default {
  name: 'rstProcessDashboardIndex',
  components: {
    rstProcessDashboardLoading,
  },
  data() {
    return {
      isFullScreen: false,
      loading: false,
      sseClient: null,
    };
  },
  computed: {
    ...mapState('rstProcessDashboard', ['selectedTime', 'selectedSSESubstation']),
    id() {
      return this.$route.params.id;
    },
  },
  async created() {
    this.loading = true;
    setInterval(async () => {
      await this.getServerTime();
    }, 60000);
    await this.getServerTime();
    await this.getSubstations();
    this.loading = false;
  },
  beforeMount() {
    this.sseInit();
  },
  beforeDestroy() {
    this.setSelectedSSESubstation('');
    if (this.sseClient) {
      this.sseClient.close();
    }
  },
  watch: {
    async selectedSSESubstation() {
      this.loading = true;
      if (this.sseClient) {
        this.sseClient.close();
      }
      this.sseInit();
      this.loading = false;
    },
  },
  methods: {
    ...mapMutations('rstProcessDashboard', [
      'setNewTemperatureData',
      'setNewPressureData',
      'setNewSpeedData',
      'setRotation',
    ]),
    ...mapActions('rstProcessDashboard', ['getSubstations', 'getServerTime']),
    sseInit() {
      this.sseClient = new EventSource('/sse/process');
      this.readyState = this.sseClient.readyState;
      this.sseClient.onopen = () => {
        if (this.timeout != null) {
          clearTimeout(this.timeout);
        }
      };
      // this.sseClient.addEventListener('substation-258', (e) => {
      this.sseClient.addEventListener(this.selectedSSESubstation, (e) => {
        this.readyState = e.target.readyState;
        const eventData = JSON.parse(JSON.parse(e.data));
        this.setEventData(eventData);
      });
      this.sseClient.onerror = (event) => {
        this.readyState = event.target.readyState;
        this.sseClient.close();
        this.reconnectSse();
      };
    },
    reconnectSse() {
      let sseOK = false;
      if (this.sseClient === null) {
        sseOK = false;
      } else {
        sseOK = (this.sseClient.readyState !== EventSource.CLOSED);
      }
      this.readyState = this.sseClient.readyState;
      if (!sseOK) {
        this.sseInit();
      }
    },
    async setEventData(data) {
      const newTemperatureData = [];
      const newPressureData = [];
      const newSpeedData = [];
      const rotation = +data.trigop105workstage;
      const time = data.createdTimestamp.substring(11, 19);
      newTemperatureData.push({
        time,
        value: +data.trigop105tankmatch,
      });
      newPressureData.push({
        time,
        value: +data.trigop105tankheat,
      });
      newSpeedData.push({
        time,
        value: +data.trigop105tankretract,
      });
      this.setNewTemperatureData(newTemperatureData);
      this.setNewPressureData(newPressureData);
      this.setNewSpeedData(newSpeedData);
      this.setRotation(rotation);
    },
    preview() {
      const doc = window.document;
      const docEl = doc.querySelector('#rst-process-dashboard');

      const requestFullScreen = docEl.requestFullscreen
        || docEl.mozRequestFullScreen
        || docEl.webkitRequestFullScreen
        || docEl.msRequestFullscreen;
      const cancelFullScreen = doc.exitFullscreen
        || doc.mozCancelFullScreen
        || doc.webkitExitFullscreen
        || doc.msExitFullscreen;

      if (!doc.fullscreenElement
        && !doc.mozFullScreenElement
        && !doc.webkitFullscreenElement
        && !doc.msFullscreenElement) {
        requestFullScreen.call(docEl);
      } else {
        cancelFullScreen.call(doc);
      }
    },
  },
};
</script>
