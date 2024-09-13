<template>
  <div class="dashboard-body">
    <portal to="dashboard-title">
      SOP Dashboard
    </portal>
    <v-container
      fluid
      class="py-0"
      grid-list-lg
      ref="container"
      v-resize="onResize"
      :class="theme.isDark ? '' : 'grey lighten-5'"
    >
      <template v-if="station">
        <v-responsive
          :width="width"
          height="100%"
          style="margin: 0 auto"
        >
          <StationInfo
            :scale="scale"
            :height="height"
            :station="station"
            :planedQty="planedQty"
            :producedQty="producedQty"
            :style="`${isTV || isFullscreen ? 'margin-top: 10px' : ''}`"
          />
          <SOPSlider
            :height="height"
            :window="window"
            :station="station"
            :key="uuid"
            @click="uuid = 'sdfsdfslfjslkdjfsldfslkdjflsdkjdfs'"
          />
        </v-responsive>
        <v-footer padless fixed v-if="!isTV && !isFullscreen">
          <v-col cols="4" class="text-left py-1">
          </v-col>
          <v-col
            cols="4"
            class="text-center py-1"
          >
            <div>
              <v-btn
                icon
                small
                @click="prev"
                class="d-inline-block mr-4"
              >
                <v-icon>mdi-chevron-left</v-icon>
              </v-btn>
              <v-item-group
                mandatory
                v-model="window"
                class="text-center d-inline-block"
                v-if="$vuetify.breakpoint.smAndUp"
              >
                <v-item
                  :key="`btn-${n}`"
                  #default="{ active }"
                  v-for="n in station.sops.length"
                >
                  <v-btn
                    icon
                    small
                    @click="toggle(n)"
                    :input-value="active"
                  >
                    <v-icon small>mdi-record</v-icon>
                  </v-btn>
                </v-item>
              </v-item-group>
              <v-btn
                icon
                small
                @click="next"
                class="d-inline-block ml-4"
              >
                <v-icon>mdi-chevron-right</v-icon>
              </v-btn>
            </div>
          </v-col>
          <v-col cols="4" class="text-right py-1">
            <span v-if="showFooter" v-html="footer.text" />
          </v-col>
        </v-footer>
      </template>
    </v-container>
    <v-app-bar
      flat
      v-if="isTV || isFullscreen"
      :color="$vuetify.theme.dark ? '#121212' : 'grey lighten-5'"
    >
      <img
        contain
        :alt="altText"
        :height="logoSize"
        :src="`/assets/logo/${logoName}.png`"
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
        {{ now }} | {{ currentShift }}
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
// import json from './reportdata.json';
import StationInfo from '../components/StationInfo.vue';
import SOPSlider from '../components/SOPSlider.vue';

export default {
  name: 'SOPDashboard',
  inject: ['theme'],
  data() {
    return {
      availablelink: [],
      now: null,
      week: [],
      month: [],
      window: 0,
      lastDate: [],
      screens: null,
      sseClient: null,
      readyState: null,
      scale: 1,
      width: window.innerWidth,
      height: window.innerHeight,
      ratio: 1.87,
      timeInterval: null,
      station: {
        machinename: '',
        partName: '',
        planid: '',
        sops: [],
      },
      planedQty: null,
      producedQty: '-',
      imageurl: '',
      timeout: null,
      uuid: 'sdlfkjsdlfj',
    };
  },
  components: {
    StationInfo,
    SOPSlider,
  },
  watch: {
    isFullscreen() {
      this.onResize();
    },
    serverTime(val) {
      this.now = formatDate(val, 'HH:mm');
    },
    currentStation() {
      this.fetchData(true);
    },
    intervalTime() {
      this.slideInterval();
    },
  },
  created() {
    this.slideInterval();
    if (this.serverTime) {
      this.now = formatDate(this.serverTime, 'HH:mm');
    }
  },
  computed: {
    ...mapGetters('helper', ['primaryLogo', 'isTV', 'footer']),
    ...mapState('helper', ['isFullscreen', 'currentShift', 'serverTime']),
    ...mapState('sopDashboard', ['selectedStation', 'selectedLine', 'stations', 'intervalTime']),
    queries() {
      const locationurl = window.location.href;
      // eslint-disable-next-line
      const [hash, query] = locationurl.split('#')[1].split('?');
      const obj = Object.fromEntries(new URLSearchParams(query));
      if (obj.line) {
        this.setSelectedLine(obj.line);
      }
      if (obj.station) {
        this.setSelectedStation(obj.station);
      }
      if (obj.slideinterval) {
        this.setIntervalTime(parseInt(obj.slideinterval, 10));
      }
      return obj;
    },
    currentStation() {
      return this.selectedStation;
    },
    totalScreens() {
      if (this.station) {
        return this.station.sops.length;
      }
      return 0;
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
    this.setLoading(true);
    await this.getMe();
    this.onResize();
    if (this.isTV) {
      await this.fetchData(true);
    }
    setInterval(() => {
      this.fetchData(false);
    }, 30000);
  },
  methods: {
    ...mapActions('user', ['getMe']),
    ...mapActions('sopDashboard', [
      'setLoading', 'getBusinessTime', 'getPlan',
      'getSOPs', 'getReportData', 'getImage',
    ]),
    ...mapMutations('helper', ['setConfigDrawer']),
    ...mapMutations('sopDashboard', [
      'setSelectedStation', 'setSelectedLine',
      'setIntervalTime',
    ]),
    slideInterval() {
      clearInterval(this.timeInterval);
      this.timeInterval = setInterval(() => {
        if (this.isFullscreen || this.isTV) {
          this.next();
        }
      }, this.intervalTime * 1000);
    },
    async fetchData(fetchSOP) {
      this.setConfigDrawer(false);
      let partname = null;
      const sops = [];
      let downloadLinks = [];
      let planid = '';
      const records = await this.getPlan();
      if (records && records.length) {
        partname = records[0].partname;
        planid = records[0].planid;
        this.planedQty = records[0].plannedquantity;
        const station = this.selectedStation ? this.selectedStation : this.queries.station;
        const query = `?query=machinename=="${encodeURIComponent(station)}"%26%26partname=="${encodeURIComponent(partname)}"&sortquery=createdTimestamp==1`;
        // this.producedQty = '-';
        downloadLinks = await this.getSOPs(query);
      }
      let difference = fetchSOP;
      if (!fetchSOP) {
        difference = this.comparearray(downloadLinks);
        this.availablelink = downloadLinks;
      }
      if (difference) {
        await Promise.all(downloadLinks.map(async (d, index) => {
          const result = await this.getImage(d.downloadlink);
          const obj = {
            url: result,
            extension: d.extension,
            index,
          };
          sops.push(obj);
        }));
        this.station.sops = [];
        this.station.sops = sops.sort((a, b) => a.index - b.index);
      }
      this.station.machinename = this.selectedStation ? this.selectedStation : this.queries.station;
      this.station.partName = partname;
      this.station.planid = planid;
      if (this.station.planid && this.selectedStation) {
        await this.fetchReport();
      }
      this.setLoading(false);
    },
    async fetchReport() {
      const payload = {
        planVal: this.station.planid,
        machineVal: this.selectedStation,
      };
      const result = await this.getReportData(payload);
      const data = JSON.parse(result);
      if (data) {
        this.producedQty = data.plandata.qty;
      }
    },
    comparearray(links) {
      const comparelink = links.map((l) => l.downloadlink);
      const comparelinkto = this.availablelink.map((a) => a.downloadlink);
      return JSON.stringify(comparelink) !== JSON.stringify(comparelinkto);
    },
    onResize() {
      const winHeight = window.innerHeight;
      const winWidth = window.innerWidth;
      const value = this.isTV || this.isFullscreen;
      if (winWidth / this.ratio < winHeight - 40) {
        const height = winWidth / this.ratio - (value ? 100 : 40);
        const width = height * this.ratio;
        this.width = width;
        this.height = height;
      } else {
        const width = winHeight * this.ratio - (value ? 110 : 164);
        const height = width / this.ratio;
        this.width = width;
        this.height = height;
      }

      this.$nextTick(() => {
        this.scale = this.width / 1100;
      });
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
    // setEventData(data) {
    //   if (this.station.planid === data.planid && data.type === 'assemblyplan') {
    //     this.producedQty = data.quantity_sum;
    //   }
    // },
  },
  beforeDestroy() {
    if (this.sseClient) {
      this.sseClient.close();
    }
    clearTimeout(this.timeout);
  },
};
</script>
<style>
.machineinfo {
  color: #fff; width: 100%;
  background: #354493;
  border-radius: 6px;
  padding: 0 1% 0 1%;
  margin-bottom: 2px;
}
.sopimg {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 2%;
  overflow: hidden;
}
</style>
