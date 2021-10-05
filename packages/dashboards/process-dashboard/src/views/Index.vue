<template>
  <div style="height:100%">
    <process-dashboard-loading v-if="loading" />
    <template v-else>
      <config-dialog />
      <v-fade-transition mode="out-in">
        <router-view />
      </v-fade-transition>
    </template>
  </div>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';
import ProcessDashboardLoading from './ProcessDashboardLoading.vue';
import ConfigDialog from '../components/ConfigDialog.vue';

export default {
  name: 'ProcessDashboardIndex',
  components: {
    ProcessDashboardLoading,
    ConfigDialog,
  },
  data() {
    return {
      loading: false,
      sseClient: null,
    };
  },
  computed: {
    ...mapState('processDashboard', [
      'selectedTime',
      'substations',
      'selectedSubstation',
      'line1Param',
      'line2Param',
      'line3Param',
      'gaugeParam',
      'configured',
    ]),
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
    if (!this.selectedSubstation) {
      this.setConfigured(false);
      this.setConfigDrawer(true);
    } else {
      this.setConfigured(true);
    }
    // this.setQueryParams();
    this.loading = false;
  },
  beforeDestroy() {
    if (this.sseClient) {
      this.sseClient.close();
    }
  },
  watch: {
    // eslint-disable-next-line
    '$route'() {
      this.setQueryParams();
    },
    async configured(val) {
      if (val) {
        this.loading = true;
        if (this.sseClient) {
          this.sseClient.close();
        }
        this.sseInit();
        this.loading = false;
      }
    },
  },
  methods: {
    ...mapMutations('processDashboard', [
      'setLine1Data',
      'setLine2Data',
      'setLine3Data',
      'setGauge',
      'setConfigured',
    ]),
    ...mapMutations('helper', ['setConfigDrawer']),
    ...mapActions('processDashboard', ['getSubstations', 'getServerTime']),
    setQueryParams() {
      const { query } = this.$route;
      const { substation } = query;
      this.$router.replace({ query }).catch(() => {});
      this.setSelectedSubstation(substation);
    },
    sseInit() {
      this.sseClient = new EventSource('/sse/process');
      this.readyState = this.sseClient.readyState;
      this.sseClient.onopen = () => {
        if (this.timeout != null) {
          clearTimeout(this.timeout);
        }
      };
      const channel = this.selectedSubstation.split('_')[1];
      this.sseClient.addEventListener(channel, (e) => {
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
      const line1Data = [];
      const line2Data = [];
      const line3Data = [];
      const gauge = +data[[this.gaugeParam]];
      const time = data.createdTimestamp.substring(11, 19);
      line1Data.push({
        time,
        value: +data[this.line1Param],
      });
      line2Data.push({
        time,
        value: +data[this.line2Param],
      });
      line3Data.push({
        time,
        value: +data[this.line3Param],
      });
      this.setLine1Data(line1Data);
      this.setLine2Data(line2Data);
      this.setLine3Data(line3Data);
      this.setGauge(gauge);
    },
  },
};
</script>
