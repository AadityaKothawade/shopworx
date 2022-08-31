<template>
  <div class="dashboard-body">
    <portal to="dashboard-title">
      Machine Status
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
                <machine-card :machine="machine" />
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
      22:00
    </v-app-bar>
  </div>
</template>

<script>
import { mapState, mapActions, mapGetters } from 'vuex';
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
    };
  },
  components: {
    MachineCard,
  },
  created() {
    const self = this;
    this.interval = setInterval(() => {
      if (self.isFullscreen || self.isTV) {
        self.next();
      }
    }, 10000);
  },
  beforeDestroy() {
  },
  computed: {
    ...mapGetters('helper', ['primaryLogo', 'primaryText', 'isTV', 'footer']),
    ...mapState('helper', ['isFullscreen']),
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
  },
  async mounted() {
    await this.fetchData();
    await this.fetchReports();
    this.mapDataStatus();
    this.onResize();
  },
  methods: {
    ...mapActions('machineStatusDashboard', ['getSubstationAlerts', 'getSubstations']),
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
      console.log('rows', rows);
      console.log('cols', cols);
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
      console.log('screens', screens);
    },
    async fetchData() {
      const substations = await this.getSubstations();
      console.log(substations);
      this.substations = substations;
    },
    async fetchReports() {
      this.lastDate = await this.getSubstationAlerts({
        siteid: 18490,
        start: 20220831,
        end: 20220831,
      });
      this.week = await this.getSubstationAlerts({
        siteid: 18490,
        start: 20220825,
        end: 20220831,
      });
      this.month = await this.getSubstationAlerts({
        siteid: 18490,
        start: 20220802,
        end: 20220831,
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
      }));
      this.substations = d;
      console.log('asdfsdf', d);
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
    dateFormat(time) {
      const date = new Date(time);
      const day = new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date);
      const year = new Intl.DateTimeFormat('en', { year: 'numeric' }).format(date);
      const month = new Intl.DateTimeFormat('en', { month: '2-digit' }).format(date);

      return `${year}-${month}-${day}`;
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
