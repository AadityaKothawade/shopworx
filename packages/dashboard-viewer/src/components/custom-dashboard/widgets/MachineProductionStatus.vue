<template>
  <div style="position: relative">
    <h1 :style="`font-size: calc(${scale} * 1rem);`">
      {{ data.title }}
    </h1>

    <widget-loading :scale="scale" v-if="loading" />

    <div :style="`height: 100%; font-size: calc(${scale} * 0.9rem);`" v-else>
      <div
        :style="`
          border: 1px solid #ccc;
          padding: calc(${scale} * 0.5rem);
          margin-bottom: calc(${scale} * 0.4rem);
        `"
        class="rounded"
      >
        <div
          class="d-flex justify-space-between"
          :style="`margin-bottom: calc(${scale} * 0.4rem)`"
        >
          <div
            :class="{
              'green white--text': machinestatus === 'UP',
              'red white--text': machinestatus === 'DOWN',
            }"
            class="d-flex rounded lighten-1 text-center align-center"
            :style="`
              font-size: calc(${scale} * 0.8rem);
              padding: 0 calc(${scale} * 0.8rem);
              border: 1px solid #ccc;`"
            >
              {{ data.config.machine.name }}
            </div>
          <div
            class="font-weight-bold"
            :style="`font-size: calc(${scale} * 0.9rem);`"
          >
            {{ currentPlanInfo.planid }}
          </div>
        </div>
        <div
          class="d-flex justify-space-between"
          style="border-bottom: 1px solid #ccc;"
          :style="`
            font-size: calc(${scale} * 0.9rem);
            margin-bottom: calc(${scale} * ${
            currentPlan.length == 1 ? 0.925 : 0.3
          }rem);
            padding-bottom: calc(${scale}* ${
            currentPlan.length == 1 ? 0.625 : 0.1
          }rem);
            `"
          v-if="currentPlan.length"
        >
          <div class="d-flex">
            <div class="mr-2 blue-grey--text darken-4">Start:</div>
            <div style="font-weight: 600">{{ currentPlanInfo.start }}</div>
          </div>
          <div class="d-flex">
            <div class="mr-2 blue-grey--text darken-4">End:</div>
            <div style="font-weight: 600">{{ currentPlanInfo.end }}</div>
          </div>
        </div>
        <v-window v-model="currentActive" v-if="currentPlan.length">
          <v-window-item v-for="plan in currentPlan" :key="plan.id">
            <div class="d-flex align-center">
              <div>
                <div
                  class="text-truncate"
                  :style="`
                    font-size: calc(${scale} * 0.9rem);
                    margin-bottom: calc(${scale} * 0.4rem);`"
                  style="font-weight: 600"
                >
                  {{ plan.partname }}
                </div>
                <div :style="`font-size: calc(${scale} * 2.4rem);`">
                  {{ plan.actualquantity }}/{{ plan.plannedquantity }}
                </div>
              </div>
              <div class="" style="margin-left: auto">
                <v-progress-circular
                  :value="(plan.actualquantity/plan.plannedquantity) * 100"
                  :rotate="-90"
                  color="indigo"
                  :size="scale * 90"
                  :width="scale * 12"
                >
                  <span :style="`font-size: calc(${scale} * 1rem);`">
                    {{ Math.round((plan.actualquantity/plan.plannedquantity) * 100) }}%
                  </span>
                </v-progress-circular>
                <div
                  class="text-center"
                  :style="`font-size: calc(${scale} * 0.9rem);`"
                >
                  Completion %
                </div>
              </div>
            </div>
          </v-window-item>
        </v-window>
        <div
          class="text-center grey--text"
          :style="`font-size: calc( ${scale} * 1.5rem); padding: calc(${scale} * 4rem) 0;`"
          v-else
        >
          No in progress production plan
        </div>
        <v-item-group
          v-model="currentActive"
          class="text-center"
          style="width: 100%; height: 20px"
          v-if="currentPlan.length > 1"
        >
          <v-item
            v-for="n in currentPlan.length"
            :key="`btn-${n}`"
            v-slot="{ active, toggle }"
          >
            <v-btn
              icon
              @click="toggle"
              :input-value="active"
              :style="`width: calc(${scale} * 1.5rem); height: calc(${scale} * 1.5rem);`"
            >
              <v-icon x-small>mdi-record</v-icon>
            </v-btn>
          </v-item>
        </v-item-group>
      </div>
      <div
        style="border: 1px solid #ccc"
        :style="`padding: calc(${scale}* ${nextPlan.length == 1 ? 1.3 : 0.5}rem) 0.5rem;`"
        class="rounded"
      >
        <div
          class="d-flex justify-space-between font-weight-bold"
          :style="`
            font-size: calc(${scale} * 0.9rem);
            margin-bottom: calc(${scale} * 0.4rem)
          `"
        >
          <div>Next Plan</div>
          <div>{{ nextPlanInfo.planid }}</div>
        </div>
        <div
          v-if="nextPlan.length"
          :style="`font-size: calc(${scale} * 0.9rem);`"
        >
          <div class="d-flex justify-space-between">
            <div
              class="d-flex"
              :style="`margin-bottom: calc(${scale} * 0.4rem)`"
            >
              <div class="mr-2 blue-grey--text darken-4">Start:</div>
              <div style="font-weight: 600">{{ nextPlanInfo.start }}</div>
            </div>
            <div
              class="d-flex"
              :style="`margin-bottom: calc(${scale} * 0.4rem)`"
            >
              <div class="mr-2 blue-grey--text darken-4">End:</div>
              <div style="font-weight: 600">{{ nextPlanInfo.end }}</div>
            </div>
          </div>
          <div>
            <v-window v-model="nextActive">
              <v-window-item v-for="plan in nextPlan" :key="plan.id">
                <div
                  class="d-flex justify-space-between"
                  style="width: 100%; font-weight: 600"
                >
                  <div class="text-truncate">
                    {{ plan.partname }}
                  </div>
                  <div>{{ plan.plannedquantity }}</div>
                </div>
              </v-window-item>
            </v-window>
          </div>
          <div
            class="text-center"
            style="width: 100%; height: 20px"
            :style="`margin-top: calc(${scale} * 0.4rem)`"
            v-if="nextPlan.length > 1"
          >
            <v-item-group v-model="nextActive" class="text-center">
              <v-item
                v-for="n in nextPlan.length"
                :key="`btn-${n}`"
                v-slot="{ active, toggle }"
              >
                <v-btn
                  icon
                  @click="toggle"
                  :input-value="active"
                  :style="`width: calc(${scale} * 1.5rem); height: calc(${scale} * 1.5rem);`"
                >
                  <v-icon x-small>mdi-record</v-icon>
                </v-btn>
              </v-item>
            </v-item-group>
          </div>
        </div>
        <div
          class="text-center grey--text"
          :style="`
            font-size: calc( ${scale} * 1.5rem);
            padding: calc(${scale} * 1rem) 0;
          `"
          v-else
        >
          No production plan in queue.
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex';
import WidgetLoading from '@/components/custom-dashboard/other/WidgetLoading.vue';

/* eslint-disable */
export default {
  name: 'machine-production-widget',
  props: ['data', 'scale', 'render'],
  components: {
    WidgetLoading,
  },
  data() {
    return {
      uuid: null,
      nextPlan: [],
      nextActive: 0,
      loading: false,
      interval: null,
      currentPlan: [],
      machinestatus: '',
      currentActive: 0,
      currentPlanInfo: {
        planid: '',
        start: '',
        end: '',
      },
      nextPlanInfo: {
        planid: '',
        start: '',
        end: '',
      },
      sseClient: null,
      timeout: null,
    };
  },
  watch: {
    render() {
      if (this.render && this.checkData !== JSON.stringify(this.data)) {
        this.createUUID();
      }
    },
    isMobile() {
      this.createUUID();
    },
  },
  computed: {
    ...mapState('helper', ['isDark']),
    ...mapState('user', ['activeSite']),
    isMobile() {
      return this.$vuetify.breakpoint.smAndDown;
    },
  },
  created() {
    this.fetchData();
    const self = this;
    this.interval = setInterval(() => {
      self.cpnext();
      self.npnext();
    }, 10000);
  },
  beforeMount() {
    this.sseInit();
  },
  mounted() {
    this.checkData = JSON.stringify({ ...this.data });
  },
  beforeDestroy() {
    if (this.sseClient) {
      this.sseClient.close();
    }
    clearInterval(this.interval);
    clearTimeout(this.timeout);
  },
  methods: {
    ...mapActions('element', ['getRecords']),
    ...mapActions('report', ['executeReport']),
    ...mapActions('helper', ['getScheduledEnd']),

    async fetchData() {
      this.loading = true;
      await this.fetchCurrentPlan();
      await this.fetchNextPlan();
      this.loading = false;
    },

    async fetchCurrentPlan() {
      const elementName = 'planning';
      const query = `?query=machinename=="${this.data.config.machine.name}"%26%26status=="inProgress"`;
      const res = await this.getRecords({ elementName, query });
      this.currentPlan = res;
      if (res.length) {
        this.currentPlanInfo.planid = res[0].planid;
        this.currentPlanInfo.start = this.dateFormat(res[0].actualstart);
        this.currentPlanInfo.end = this.dateFormat(res[0].scheduledend);
        let payload = {
          siteid: this.activeSite,
          planFilter: `{${res[0].planid}}`,
        };
        const plansummary = await this.executeReport({ reportName: 'plansummary', payload });
        this.currentPlan = res.map((r) => {
          const found = JSON.parse(plansummary).find((o) => o.partname === r.partname);
          return { actualquantity: found ? found.actualquantity : 0, ...r };
        });
      }
    },

    async fetchNextPlan() {
      const elementName = 'planning';
      const query = `?query=machinename=="${this.data.config.machine.name}"%26%26status=="notStarted"&sortquery=sortorder==1&pagenumber=1&pagesize=1`;
      const res = await this.getRecords({ elementName, query });
      this.nextPlan = res;
      if (res.length) {
        this.nextPlanInfo.planid = res[0].planid;
        this.nextPlanInfo.start = this.dateFormat(res[0].scheduledstart);
        this.nextPlanInfo.end = this.dateFormat(res[0].scheduledend);
      }
    },

    sseInit() {
      this.sseClient = new EventSource('/sse/asm');
      this.readyState = this.sseClient.readyState;
      this.sseClient.onopen = () => {
        if (this.timeout != null) {
          clearTimeout(this.timeout);
        }
      };

      this.sseClient.addEventListener('plan', (e) => {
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
        sseOK = this.sseClient.readyState !== EventSource.CLOSED;
      }
      this.readyState = this.sseClient.readyState;
      if (!sseOK) {
        this.sseInit();
      }
    },
    async setEventData(data) {
      for (let i = 0; i < this.currentPlan.length; i += 1) {
        if (data.elementName === 'cycletime') {
          this.machinestatus = 'UP';
        }
        if (data.elementName === 'downtime') {
          this.machinestatus = 'DOWN';
        }
        if (this.currentPlan[i].planid === data.planid && this.currentPlan[i].partname === data.partname) {
          this.currentPlan[i].actualquantity = data.qty || 0;
          let endTime = await this.getScheduledEnd({
            start: new Date().getTime(),
            duration: data.remainingDuration
          });
          this.currentPlanInfo.end = this.dateFormat(endTime);
        }
      }
    },
    dateFormat(time) {
      const date = new Date(time);
      // const year = new Intl.DateTimeFormat('en', { year: 'numeric' }).format(date);
      const month = new Intl.DateTimeFormat('en', { month: 'short' }).format(date);
      const day = new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date);
      const hour = new Intl.DateTimeFormat('en', { hour: 'numeric', minute: 'numeric' }).format(
        date,
      );
      return `${month} ${day}, ${hour}`;
    },
    createUUID() {
      var dt = new Date().getTime();
      var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        var r = (dt + Math.random() * 16) % 16 | 0;
        dt = Math.floor(dt / 16);
        return (c == 'x' ? r : (r & 0x3) | 0x8).toString(16);
      });
      this.uuid = uuid;
      this.checkData = JSON.stringify({ ...this.data });
    },
    cpnext() {
      this.currentActive = this.currentActive + 1 === this.length ? 0 : this.currentActive + 1;
    },
    cpprev() {
      this.currentActive = this.currentActive - 1 < 0 ? this.length - 1 : this.currentActive - 1;
    },
    npnext() {
      this.nextActive = this.nextActive + 1 === this.length ? 0 : this.nextActive + 1;
    },
    npprev() {
      this.nextActive = this.nextActive - 1 < 0 ? this.length - 1 : this.nextActive - 1;
    },
  },
};
</script>
