<template>
  <div class="dashboard-body">
    <portal to="dashboard-title">
      Machine Status
    </portal>
    <portal to="dashboard-actions">
      <v-btn
        class="text-none mr-2"
        color="primary"
        exact
        small
        :to="{ name: 'multisiteDashboard' }"
        outlined
        v-if="showBackButton"
      >
        <v-icon left>mdi-arrow-left</v-icon>
        Back
      </v-btn>
    </portal>
    <v-container
      grid-list-lg
      fluid
      ref="container"
      :class="theme.isDark ? '' : 'grey lighten-5'"
      class="py-0"
      v-resize="onResize"
    >
      <v-responsive :max-height="cHeight" :min-height="cHeight">
        <v-window
          v-model="window"
          v-if="screens"
          style="height: 100%"
        >
          <v-window-item
            v-for="(screenData, screen) in screens"
            :key="screen"
            style="height: 100%"
          >
            <v-row>
              <v-col
                :cols="12 / screenData.cols"
                :key="n"
                v-for="(machine, n) in screenData.machines"
              >
                <machine-card :machine="machine" :siteId="siteId"/>
              </v-col>
            </v-row>
          </v-window-item>
        </v-window>
      </v-responsive>
      <v-footer padless fixed v-if="!isTV && !isFullscreen">
        <v-col cols="4" class="text-left py-1">
        </v-col>
        <v-col
          class="text-center py-1"
          cols="4"
        >
          <div v-if="screens">
            <v-btn
              icon
              small
              class="d-inline-block mr-4"
              @click="prev"
            >
              <v-icon>mdi-chevron-left</v-icon>
            </v-btn>
            <v-item-group
              v-model="window"
              class="text-center d-inline-block"
              mandatory
              v-if="$vuetify.breakpoint.smAndUp"
            >
              <v-item
                v-for="n in totalScreens"
                :key="`btn-${n}`"
                #default="{ active }"
              >
                <v-btn
                  :input-value="active"
                  icon
                  small
                  @click="toggle(n)"
                >
                  <v-icon small>mdi-record</v-icon>
                </v-btn>
              </v-item>
            </v-item-group>
            <v-btn
              icon
              small
              class="d-inline-block ml-4"
              @click="next"
            >
              <v-icon>mdi-chevron-right</v-icon>
            </v-btn>
          </div>
        </v-col>
        <v-col cols="4" class="text-right py-1">
          <span v-if="showFooter" v-html="footer.text"></span>
        </v-col>
      </v-footer>
    </v-container>
    <v-app-bar
      flat
      v-if="isTV || isFullscreen"
      :color="$vuetify.theme.dark ? '#121212' : 'grey lighten-5'"
    >
      <img
        :src="`/assets/logo/${logoName}.png`"
        contain
        :alt="altText"
        :height="logoSize"
      />
      <v-toolbar-title
        :class="$vuetify.breakpoint.mdAndUp
          ? 'headline font-weight-medium ml-4'
          : 'title pl-0'"
      >
        <portal-target name="dashboard-title"></portal-target>
      </v-toolbar-title>
      <v-spacer></v-spacer>
      <span class="headline font-weight-medium">
        {{ now }}
      </span>
    </v-app-bar>
  </div>
</template>

<script>
import {
  mapState,
  mapActions,
  mapGetters,
  mapMutations,
} from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';
import MachineCard from '../components/MachineCard.vue';

export default {
  name: 'DashboardView',
  inject: ['theme'],
  data() {
    return {
      window: 3,
      screens: null,
      cHeight: window.innerHeight,
      cWidth: window.innerWidth,
      substations: [],
      lastDate: [],
      month: [],
      week: [],
      sseClient: null,
      showBackButton: false,
      now: null,
      intervalTime: null,
    };
  },
  components: {
    MachineCard,
  },
  async created() {
    const self = this;
    this.interval = setInterval(() => {
      if (self.isFullscreen || self.isTV) {
        self.next();
      }
    }, 10000);
    await this.getServerTime();
    if (this.currentTime) {
      this.now = formatDate(this.currentTime, 'HH:mm');
    }
  },
  async mounted() {
    if (this.$route.query.site) {
      this.setShowHomeButton(false);
      this.showBackButton = true;
    } else {
      this.setShowHomeButton(true);
      this.showBackButton = false;
    }
    this.getMe();
    this.setLoading(true);
    await this.fetchReports();
    this.sseInit();
    this.mapDataStatus();
    this.onResize();
    this.setLoading(false);
    this.intervalTime = setInterval(() => {
      this.getServerTime();
    }, 60000);
  },
  beforeDestroy() {
  },
  computed: {
    ...mapGetters('helper', ['primaryLogo', 'primaryText', 'isTV', 'footer']),
    ...mapState('helper', ['isFullscreen']),
    ...mapState('user', ['activeSite']),
    ...mapState('machineStatusDashboard', ['currentTime']),
    totalScreens() {
      return this.screens ? Object.keys(this.screens).length : 0;
    },
    logoName() {
      return this.$vuetify.theme.dark
        ? `${this.primaryLogo.name}-dark`
        : `${this.primaryLogo.name}-light`;
    },
    logoSize() {
      return this.primaryLogo.size;
    },
    altText() {
      return `${this.primaryLogo.name} logo`;
    },
    showFooter() {
      return this.footer?.display;
    },
    siteId() {
      if (this.$route.query.site) {
        return parseInt(this.$route.query.site, 10);
      }
      return this.activeSite;
    },
  },
  watch: {
    currentTime(val) {
      this.now = formatDate(val, 'HH:mm');
    },
  },
  methods: {
    ...mapMutations('helper', ['setShowHomeButton']),
    ...mapActions('machineStatusDashboard', ['setLoading', 'getSubstationAlerts', 'getSubstations', 'getServerTime']),
    ...mapActions('user', ['getMe']),
    onResize() {
      if (this.isTV || this.isFullscreen) {
        this.cHeight = window.innerHeight - 66;
      } else if (this.$vuetify.breakpoint.xsOnly) {
        this.cHeight = window.innerHeight;
      } else {
        this.cHeight = window.innerHeight - 66;
      }
      this.cWidth = window.innerWidth;
      const rows = Math.floor(this.cHeight / 230);
      const cols = Math.floor(this.cWidth / 400);
      this.cardPerScreen = rows * cols;
      this.setMachines(rows, cols);
    },
    setMachines(rows, cols) {
      const subStations = this.substations;
      const cardsPerScreen = rows * cols;
      const nonce = Math.ceil(subStations.length / cardsPerScreen);
      const screenArray = [];
      for (let i = 0; i < nonce; i += 1) {
        screenArray.push(i);
      }
      const screens = screenArray
        .reduce((result, current) => {
          // eslint-disable-next-line
          result[current] = {
            title: '',
            rows,
            cols,
            machines: subStations.filter((_, index) => (
              index >= cardsPerScreen * current
              && index < (cardsPerScreen * (current + 1))
            )),
          };
          return result;
        }, {});
      this.screens = screens;
    },
    async fetchData() {
      const substations = await this.getSubstations();
      this.substations = substations;
    },
    async fetchReports() {
      await this.fetchData();
      this.lastDate = await this.getSubstationAlerts({
        siteid: this.siteId,
        start: this.dateFormat(1),
        end: this.dateFormat(1),
      });
      this.week = await this.getSubstationAlerts({
        siteid: this.siteId,
        start: this.dateFormat(7),
        end: this.dateFormat(1),
      });
      this.month = await this.getSubstationAlerts({
        siteid: this.siteId,
        start: this.dateFormat(30),
        end: this.dateFormat(1),
      });
    },
    mapDataStatus() {
      const d = this.substations.map((s) => ({
        id: s.id,
        name: s.name,
        status: {
          lastDay: this.lastDate.substations.length ? 'red' : 'green',
          week: this.week.substations.length ? 'red' : 'green',
          month: this.month.substations.length ? 'red' : 'green',
        },
        parameter: {
          ph: 0,
          concentration: 0,
          connected: true,
        },
      }));
      this.substations = d;
    },
    next() {
      if (this.window + 1 === this.totalScreens) {
        this.window = 0;
      } else {
        this.window += 1;
      }
    },
    prev() {
      if (this.window - 1 < 0) {
        this.window = this.totalScreens - 1;
      } else {
        this.window -= 1;
      }
    },
    toggle(val) {
      this.window = val - 1;
    },
    dateFormat(days) {
      const date = new Date();
      date.setDate(date.getDate() - days);
      const day = new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date);
      const year = new Intl.DateTimeFormat('en', { year: 'numeric' }).format(date);
      const month = new Intl.DateTimeFormat('en', { month: '2-digit' }).format(date);

      return parseInt(`${year}${month}${day}`, 10);
    },
    sseInit() {
      this.sseClient = new EventSource('/sse/site-process');
      // this.sseClient = new EventSource('http://localhost:3000/sse/process');
      this.readyState = this.sseClient.readyState;
      this.sseClient.onopen = () => {
        if (this.timeout != null) {
          clearTimeout(this.timeout);
        }
      };
      this.sseClient.addEventListener(`${this.siteId}`, (e) => {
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
    setEventData(data) {
      const substations = [...this.substations];
      substations.forEach((s, i) => {
        if (s.id === data.substationid) {
          const machine = this.screens['0'].machines[i].parameter;
          const { connected } = machine;
          this.$set(machine, 'connected', !connected);
          if (data.parametername === 'concentration') {
            this.$set(machine, 'concentration', data.currentdata.value);
          }
          if (data.parametername === 'ph') {
            this.$set(machine, 'ph', data.currentdata.value);
          }
        }
      });
    },
  },
};
</script>
<style scoped lang="scss">
.dashboard-body{
  background-color: #13253C;
  height: 100%;
  color: #fff;
  .dashboard-top{
    width: 100%;
    height: 30%;
    >div{
      background: #283B52;
      border-radius: 18px;
      overflow: hidden;
    }
    >div:nth-child(1){
      width: 33%;
    }
    >div:nth-child(2){
      width: 66.5%;
    }
  }
  .dashboard-bottom{
    width: 100%;
    height: 68%;
  }
}
</style>
