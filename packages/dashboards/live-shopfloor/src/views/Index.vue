<template>
  <div style="height: 100%">
    <shopfloor-loading v-if="loading" />
    <template v-else>
      <config-drawer />
      <v-fade-transition mode="out-in">
        <router-view />
      </v-fade-transition>
    </template>
  </div>
</template>

<script>
import { mapActions, mapMutations, mapState } from 'vuex';
import ConfigDrawer from '../components/ConfigDrawer.vue';
import ShopfloorLoading from '../components/ShopfloorLoading.vue';
import { shouldFetchNextPlan } from '../utils/mold-change';

const SSE_CHANNELS = {
  hour: 'hourly',
  shift: 'shift',
};

export default {
  name: 'Index',
  components: {
    ConfigDrawer,
    ShopfloorLoading,
  },
  data() {
    return {
      loading: false,
      sseClient: null,
      timeout: null,
      deviceInterval: null,
      timeInterval: null,
      readyState: 0,
      serverTime: null,
      workingTime: null,
      states: [
        { text: 'Connecting', color: 'warning' },
        { text: 'Open', color: 'success' },
        { text: 'Closed', color: 'error' },
      ],
    };
  },
  async created() {
    this.setLoading(true);
    this.setShowHeaderButtons(true);
    const { query: { config: c } } = this.$route;
    const config = localStorage.getItem(this.storageLocation.shopfloorDashboard);
    if (c) {
      this.setConfig(JSON.parse(c));
    } else if (config) {
      this.setConfig(JSON.parse(config));
      const payload = {
        config,
      };
      this.$router.replace({ query: payload }).catch(() => {});
    } else {
      this.resetConfig();
    }
    const self = this;
    await this.getShifts();
    await this.getBusinessTime();
    this.serverTime = this.currentTime;
    this.timeInterval = setInterval(async () => {
      await self.getBusinessTime();
    }, 60000);
    this.deviceInterval = setInterval(async () => {
      await self.getDevices();
      await self.getMachineStatus();
    }, 30000);
    this.workingTime = await this.getAvailableTime();
    this.setQueryParams();
    const dark = localStorage.getItem('dark');
    this.$vuetify.theme.dark = (dark === 'true');
  },
  beforeMount() {
    this.sseInit();
  },
  beforeDestroy() {
    this.setSelectedView('');
    if (this.sseClient) {
      this.sseClient.close();
    }
    clearTimeout(this.timeout);
    clearInterval(this.timeInterval);
    clearTimeout(this.deviceInterval);
  },
  watch: {
    config: {
      deep: true,
      handler(val) {
        localStorage.setItem(this.storageLocation.shopfloorDashboard, JSON.stringify(val));
        const { query } = this.$route;
        const payload = {
          ...query,
          config: JSON.stringify(val),
        };
        this.$router.replace({ query: payload }).catch(() => {});
      },
    },
    // eslint-disable-next-line
    '$route'() {
      this.setQueryParams();
    },
    async selectedView() {
      this.setLoading(true);
      await this.getBusinessTime();
      await this.getMachines();
      await this.getDevices();
      await this.getMachineStatus();
      if (this.sseClient) {
        this.sseClient.close();
      }
      this.sseInit();
      this.setLoading(false);
    },
    selectedTheme(val) {
      this.$vuetify.theme.dark = (val === 'dark');
    },
  },
  computed: {
    ...mapState('webApp', ['config', 'storageLocation']),
    ...mapState('shopfloor', [
      // 'loading',
      'selectedView',
      'selectedTheme',
      'machines',
      'currentDate',
      'currentShift',
      'currentHour',
      'currentTime',
      'themes',
      'views',
      'selectedFields',
      'machineStatus',
    ]),
  },
  methods: {
    ...mapMutations('webApp', ['setConfig', 'resetConfig']),
    ...mapMutations('shopfloor', [
      'setLoading',
      'setMachine',
      'setSelectedView',
      'setSelectedTheme',
    ]),
    ...mapMutations('helper', [
      'setShowHeaderButtons',
    ]),
    ...mapActions('shopfloor', [
      'getBusinessTime',
      'getMachines',
      'getShifts',
      'getAvailableTime',
      'getDevices',
      'getMachineStatus',
      'getNextPlanForMachine',
    ]),
    setQueryParams() {
      const { query } = this.$route;
      let {
        theme,
        view,
        config,
      } = query;
      const isValidTheme = theme && this.themes.includes(theme);
      const isValidView = view && this.views.includes(view);
      if (!isValidTheme) {
        [theme] = this.themes;
      }
      if (!isValidView) {
        [view] = this.views;
      }
      if (!config) {
        config = JSON.stringify(this.config);
      }
      theme = localStorage.getItem('dark') === 'true' ? 'dark' : 'light';
      view = localStorage.getItem('live-shopfloor-view') !== null || '' ? localStorage.getItem('live-shopfloor-view') : view;
      const payload = {
        ...query,
        config,
        theme,
        view,
      };
      this.$router.replace({ query: payload }).catch(() => {});
      this.setConfig(JSON.parse(config));
      this.setSelectedTheme(theme);
      this.setSelectedView(view);
    },
    sseInit() {
      this.sseClient = new EventSource('/sse/asm');
      this.readyState = this.sseClient.readyState;
      this.sseClient.onopen = () => {
        if (this.timeout != null) {
          clearTimeout(this.timeout);
        }
      };
      this.sseClient.addEventListener(SSE_CHANNELS[this.selectedView], (e) => {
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
      const {
        elementName,
        shift,
        shiftName,
        date,
        hour,
      } = data;
      let canSetData = false;
      if (this.selectedView === 'shift') {
        canSetData = (this.currentShift === shift || this.currentShift === shiftName)
        && this.currentDate === date;
      } else if (this.selectedView === 'hour') {
        canSetData = this.currentHour === hour && this.currentDate === date;
      }
      if (canSetData) {
        if (this.currentTime > this.serverTime) {
          this.serverTime = this.currentTime;
          this.workingTime = await this.getAvailableTime();
        }
        const payload = {
          ...data,
          workingTime: this.workingTime,
        };
        if (elementName === 'cycletime') {
          this.setProduction(payload);
        } else if (elementName === 'downtime') {
          this.setDowntime(payload);
        } else if (elementName === 'rejection') {
          this.setRejection(payload);
        }
      }
    },
    computeMachineStats(machine) {
      const {
        runtime,
        workingTime,
        performance: p,
        quality: q,
        netWeight,
        qty: producedqty,
        rqty: rejectedqty,
      } = machine;
      const availability = ((runtime / workingTime) * 100 >= 100 ? 100
        : (runtime / workingTime) * 100) || 0;
      const performance = p || 0;
      const quality = q || 0;
      const oee = (availability * performance * quality) / 10000 || 0;
      const runtimeHour = runtime === 0 ? 1 : runtime / 3600000;
      const weightperhour = ((netWeight / runtimeHour) / 1000) > 0
        ? ((netWeight / runtimeHour) / 1000) : 0 || 0;
      const weightinkgs = ((netWeight) / 1000) > 0
        ? ((netWeight) / 1000) : 0 || 0;
      const acceptqty = producedqty - rejectedqty;
      const acceptedweightinkgs = (((netWeight / producedqty) * acceptqty) / 1000) > 0
        ? (((netWeight / producedqty) * acceptqty) / 1000) : 0 || 0;
      return {
        ...machine,
        availability,
        performance,
        quality,
        oee,
        weightperhour,
        weightinkgs,
        acceptedweightinkgs,
      };
    },
    setProduction(data) {
      const {
        machinename,
        planid,
        partname,
        qty,
        rqty,
        plannedquantity,
        activecavity,
        updatedAtTimestamp: updatedAt,
        runtime,
        shiftAvailableTime,
        hourlyAvailableTime,
        workingTime,
        sctm,
        performance,
        quality,
        anetwt_sum: netWeight,
        targetQty,
      } = data;
      this.machines.forEach((m, index) => {
        if (m.machinename === machinename) {
          const stats = this.computeMachineStats({
            runtime,
            workingTime,
            performance,
            quality,
            netWeight,
            qty,
            rqty,
          });
          let payload;
          if (this.machineStatus && this.machineStatus.length) {
            const findMachine = this.machineStatus.find((obj) => obj.machinename === m.machinename);
            if (findMachine) {
              if (findMachine.status === 'noPlan') {
                payload = {
                  ...m,
                  machinestatus: 'NOPLAN',
                  updatedAt,
                };
              } else {
                payload = {
                  ...m,
                  machinestatus: 'UP',
                  updatedAt,
                  ...stats,
                };
              }
            } else {
              payload = {
                ...m,
                machinestatus: 'UP',
                updatedAt,
                ...stats,
              };
            }
          } else {
            payload = {
              ...m,
              machinestatus: 'UP',
              updatedAt,
              ...stats,
            };
          }
          const resolvedPlannedQuantity = plannedquantity
            || m.plannedquantity
            || (m.production && m.production[0] && m.production[0].plannedquantity)
            || null;
          payload.qty = qty;
          payload.rqty = rqty;
          payload.plannedquantity = resolvedPlannedQuantity;
          const parsedTargetQty = Number(targetQty);
          const hasTargetQty = targetQty !== null
            && targetQty !== undefined
            && targetQty !== ''
            && Number.isFinite(parsedTargetQty);
          let timeTarget = 0;
          if (hasTargetQty) {
            timeTarget = Math.floor(parsedTargetQty);
          } else if (this.selectedView === 'shift') {
            timeTarget = Math.floor((shiftAvailableTime / sctm) * activecavity);
          } else if (this.selectedView === 'hour') {
            timeTarget = Math.floor((hourlyAvailableTime / sctm) * activecavity);
          }
          if (planid === m.planid) {
            let productions = [...m.production];
            const partIndex = m.production.findIndex((prod) => prod.partname === partname);
            if (partIndex > -1) {
              productions[partIndex].produced = qty;
              productions[partIndex].plannedquantity = resolvedPlannedQuantity
                || productions[partIndex].plannedquantity;
              productions[partIndex].timeTarget = timeTarget;
            } else {
              productions = [...productions, {
                partname,
                planid,
                produced: qty,
                plannedquantity: resolvedPlannedQuantity,
                timeTarget,
              }];
            }
            payload.production = productions;
          } else {
            payload.planid = planid;
            payload.production = [{
              partname,
              planid,
              produced: qty,
              plannedquantity: resolvedPlannedQuantity,
              timeTarget,
            }];
          }
          this.setMachine({ index, payload });
          if (shouldFetchNextPlan(payload)) {
            this.getNextPlanForMachine(machinename);
          }
        }
      });
    },
    setDowntime(data) {
      const {
        machinename,
        actualdowntimestart,
        downtimeend,
        downtimestart,
        reasonname,
        status,
      } = data;
      for (let i = 0; i < this.machines.length; i += 1) {
        if (this.machines[i].machinename === machinename) {
          let payload = {};
          if (status === 'inProgress') {
            payload = {
              ...this.machines[i],
              machinestatus: 'DOWN',
              updatedAt: this.currentTime,
              downsince: actualdowntimestart,
              downtimestart,
              downreason: reasonname || '',
            };
          } else if (status === 'complete' && downtimeend > this.machines[i].downtimestart) {
            payload = {
              ...this.machines[i],
              machinestatus: 'UP',
              updatedAt: this.currentTime,
            };
          } else {
            payload = {
              ...this.machines[i],
              machinestatus: 'DOWN',
            };
          }
          this.setMachine({ index: i, payload });
        }
      }
    },
    setRejection(data) {
      const {
        machinename,
        quality,
      } = data;
      for (let i = 0; i < this.machines.length; i += 1) {
        if (this.machines[i].machinename === machinename) {
          const stats = this.computeMachineStats({
            runtime: this.machines[i].runtime,
            workingTime: this.machines[i].workingTime,
            performance: this.machines[i].performance,
            quality,
          });
          const payload = {
            ...this.machines[i],
            updatedAt: this.currentTime,
            ...stats,
          };
          this.setMachine({ index: i, payload });
        }
      }
    },
  },
};
</script>
