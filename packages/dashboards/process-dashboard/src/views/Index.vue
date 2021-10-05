<template>
  <div style="height:100%">
    <process-dashboard-loading v-if="loading" />
    <template v-else>
      <config-dialog @on-apply="refreshData" />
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
    this.setQueryParams();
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
    configured: {
      immediate: true,
      async handler(val) {
        if (val) {
          this.refreshData();
        }
      },
    },
  },
  methods: {
    ...mapMutations('processDashboard', [
      'setLine1Data',
      'setLine2Data',
      'setLine3Data',
      'setGauge',
      'setConfigured',
      'setSelectedSubstation',
      'setLine1Param',
      'setLine2Param',
      'setLine3Param',
      'setGaugeParam',
    ]),
    ...mapMutations('helper', ['setConfigDrawer']),
    ...mapActions('processDashboard', ['getSubstations', 'getServerTime', 'getInitialData']),
    async refreshData() {
      if (this.sseClient) {
        this.sseClient.close();
      }
      await this.getInitialData();
      this.sseInit();
    },
    setQueryParams() {
      this.setConfigured(false);
      const { query } = this.$route;
      if (query && Object.keys(query).length) {
        const { substation, gauge, lines } = query;
        const allLines = lines.split(',');
        this.$router.replace({ query }).catch(() => {});
        this.setSelectedSubstation(substation);
        this.setGaugeParam(gauge);
        this.setLine1Param(allLines[0]);
        this.setLine2Param(allLines[1]);
        this.setLine3Param(allLines[2]);
        if (substation && gauge && allLines.length === 3) {
          this.setConfigured(true);
        } else {
          this.setConfigured(false);
          this.setConfigDrawer(true);
        }
      } else {
        this.setSelectedSubstation('');
        this.setGaugeParam('');
        this.setLine1Param('');
        this.setLine2Param('');
        this.setLine3Param('');
        this.setConfigDrawer(true);
      }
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
