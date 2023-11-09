<template>
  <div>
    <portal to="dashboard-title">
      {{ $t('lineDashboard.title') }}
    </portal>
    <v-container
      fluid
      grid-list-lg
      ref="container"
      :class="theme.isDark ? '' : 'grey lighten-5'"
      style="height: 100%;"
      :style="isFullscreen || isTV ? 'padding: 5px 0px' : 'padding: 0px'"
      v-resize="onResize"
    >
      <div :style="`height: ${height}px; width: ${width}px; margin: 0 auto;`">
        <v-row
          no-gutters
          style="margin: 0px -5px 10px;"
        >
          <v-col cols="12" style="padding: 0 5px;">
            <v-card
              flat
              dark
              outlined
              rounded="lg"
              height="100%"
              color="#283B52"
              class="flex text-uppercase"
            >
              <v-card-text style="height: 100%; padding: 0; line-heght: normal;">
                <div style="height: 64px">
                  <v-row style="padding: 0px 10px;">
                    <v-col cols="2">
                      <DateInput v-model="datefrom" label="From"/>
                    </v-col>
                    <v-col cols="2">
                      <DateInput v-model="dateto" label="To" :min="datefrom"/>
                    </v-col>
                    <v-col cols="2">
                      <ShiftSelection label="SHIFT"/>
                    </v-col>
                    <v-col cols="2">
                      <LineSelection label="LINE"/>
                    </v-col>
                    <v-col cols="2">
                      <MachineSelection label="AREA"/>
                    </v-col>
                    <v-col cols="2">
                      <v-btn
                        dense
                        depressed
                        color="secondary"
                        @click="onSubmit(true)"
                        :disabled="!apply || fetching"
                        :loading="fetching"
                      >
                        APPLY
                      </v-btn>
                    </v-col>
                  </v-row>
                </div>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
        <v-row
          no-gutters
          style="margin: 0px -5px 10px;"
          v-if="fetching"
        >
          <v-col cols="12" align="center">
            <v-progress-circular
              indeterminate
              color="primary"
              size="72"
              style="margin-top: 50px;"
            ></v-progress-circular>
          </v-col>
        </v-row>
        <v-row
          no-gutters
          style="margin: 0px -5px 10px;"
          v-if="result.length > 0 && !fetching"
        >
          <v-col cols="12" style="padding: 0 5px;">
            <v-card
              flat
              dark
              outlined
              rounded="lg"
              height="100%"
              color="#295692"
              class="flex text-uppercase"
            >
              <v-card-text
                style="height: 100%; padding: 0; line-heght: normal; color: #ffffff;"
              >
                <div style="border-bottom: 1px solid #fff;">
                  <v-row style="padding: 0px 10px;">
                    <v-col cols="1">
                      SHIFT
                    </v-col>
                    <v-col cols="1">
                      LINE
                    </v-col>
                    <v-col cols="2">
                      AREA
                    </v-col>
                    <v-col cols="1">
                      TARGET
                    </v-col>
                    <v-col cols="1" title="BATTERY PACK PASS">
                      PASS
                    </v-col>
                    <v-col cols="1" title="BATTERY PACK FAIL">
                      FAIL
                    </v-col>
                    <v-col cols="1">
                      TOTAL
                    </v-col>
                    <v-col cols="2">
                      THROUGH PUT TO POTAINTIAL (%)
                    </v-col>
                    <v-col cols="1">
                      FTT (%)
                    </v-col>
                    <v-col cols="1">
                      DELTA
                    </v-col>
                  </v-row>
                </div>
                <span v-for="(machine, i) in result" :key="`machine-${i}`">
                  <span v-for="(line, j) in machine" :key="`line-${j}`">
                    <span
                      v-for="(group, key, k) in line"
                      :key="`${i}${j}${k}`"
                    >
                      <div
                        v-for="res in group"
                        :key="res.id"
                        style="background: #283B52; border-bottom: 1px solid #fff;"
                      >
                         <v-row style="padding: 0px 10px;">
                          <v-col cols="1">
                            <!-- SHIFT -->
                            {{ res.shift }}
                          </v-col>
                          <v-col cols="1">
                            <!-- LINE -->
                            {{ res.line }}
                          </v-col>
                          <v-col cols="2">
                            <!-- AREA -->
                            {{ res.machine }}
                          </v-col>
                          <v-col cols="1">
                            <!-- TARGET  -->
                            {{ res.target }}
                          </v-col>
                          <v-col cols="1">
                            <!-- BATTERY PACK PASS  -->
                            {{ res.ok }}
                          </v-col>
                          <v-col cols="1">
                            <!-- BATTERY PACK FAIL -->
                            {{ res.notok }}
                          </v-col>
                          <v-col cols="1">
                            <!-- TOTAL -->
                            {{ res.ok + res.notok }}
                          </v-col>
                          <v-col cols="2">
                            <!--THROUGH PUT TO POTAINTIAL (%) -->
                            {{
                              res.target ?
                              (((res.ok + res.notok) / res.target) * 100).toFixed(2) :
                                0
                            }}
                          </v-col>
                          <v-col cols="1">
                            <!-- FTT (%) -->
                            {{ getFTT(res) }}
                          </v-col>
                          <v-col cols="1">
                            <!-- DELTA -->
                            {{ (res.ok + res.notok) - res.target}}
                          </v-col>
                        </v-row>
                      </div>
                      <div>
                        <v-row style="padding: 0px 10px;">
                          <v-col cols="4">
                            Total
                          </v-col>
                          <v-col cols="1">
                            <!-- TARGET  -->
                            {{ sumofkey(group, 'target') }}
                          </v-col>
                          <v-col cols="1">
                            <!-- BATTERY PACK PASS  -->
                            {{ sumofkey(group, 'ok') }}
                          </v-col>
                          <v-col cols="1">
                            <!-- BATTERY PACK FAIL -->
                            {{ sumofkey(group, 'notok') }}
                          </v-col>
                          <v-col cols="1">
                            <!-- TOTAL -->
                            {{ sumofkey(group, 'ok') + sumofkey(group, 'notok') }}
                          </v-col>
                          <v-col cols="2">
                            <!-- POTAINTIAL (%) -->
                            {{ sumofkey(group, 'target') ?
                              (((sumofkey(group, 'ok') + sumofkey(group, 'notok')
                                ) / sumofkey(group, 'target')) * 100).toFixed(2) : 0 }}
                          </v-col>
                          <v-col cols="1">
                            <!-- FTT (%) -->
                            {{
                              sumofkey(group, 'ok') ?
                              (
                                (sumofkey(group, 'ok') / (
                                  sumofkey(group, 'ok') + sumofkey(group, 'notok')
                                )
                              ) * 100).toFixed(2) : 0 }}
                          </v-col>
                          <v-col cols="1">
                            <!-- DELTA -->
                            {{
                              (sumofkey(group, 'ok')
                                + sumofkey(group, 'notok')) - sumofkey(group, 'target')
                            }}
                          </v-col>
                        </v-row>
                      </div>
                    </span>
                  </span>
                </span>
                <div v-if="totallines" style="border-top: 1px solid #fff;">
                  <v-row style="padding: 0px 10px; font-weight: bold">
                    <v-col cols="4">
                      Line Total
                    </v-col>
                    <v-col cols="1">
                      <!-- TARGET  -->
                      {{ totallines.target }}
                    </v-col>
                    <v-col cols="1">
                      <!-- BATTERY PACK PASS  -->
                      {{ totallines.ok }}
                    </v-col>
                    <v-col cols="1">
                      <!-- BATTERY PACK FAIL -->
                      {{ totallines.notok }}
                    </v-col>
                    <v-col cols="1">
                      <!-- TOTAL -->
                      {{ totallines.ok + totallines.notok }}
                    </v-col>
                    <v-col cols="2">
                      <!-- POTAINTIAL (%) -->
                      {{
                        totallines.target ?
                        (((totallines.ok + totallines.notok) / totallines.target)
                          * 100).toFixed(2) : 0
                      }}
                    </v-col>
                    <v-col cols="1">
                      <!-- FTT (%) -->
                      {{ getFTT(totallines) }}
                    </v-col>
                    <v-col cols="1">
                      <!-- DELTA -->
                      {{
                        (totallines.ok + totallines.notok) - totallines.target
                      }}
                    </v-col>
                  </v-row>
                </div>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
        <v-row
          no-gutters
          v-else
        >
          <v-col cols="12" align="center" style="margin-top 100px;">
            <div class="title">
              There is a no data for selected filter
            </div>
          </v-col>
        </v-row>
      </div>
    </v-container>
    <v-app-bar
      flat
      v-if="isTV || isFullscreen"
      :color="$vuetify.theme.dark ? '#121212' : 'grey lighten-5'"
      style="margin-top: 20px;"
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
import DateInput from '../components/filters/DateInput.vue';
import ShiftSelection from '../components/filters/ShiftSelection.vue';
import LineSelection from '../components/filters/LineSelection.vue';
import MachineSelection from '../components/filters/MachineSelection.vue';

export default {
  name: 'DashboardView',
  inject: ['theme'],
  data() {
    return {
      dateto: new Date().toISOString().substr(0, 10),
      datefrom: new Date().toISOString().substr(0, 10),
      now: null,
      width: 100,
      height: 100,
      ratio: 16 / 9,
      scale: 1,
      result: [],
      totallines: null,
      fetching: false,
      intervalTime: null,
    };
  },
  components: {
    DateInput,
    ShiftSelection,
    LineSelection,
    MachineSelection,
  },
  async created() {
    await this.getServerTime();
    if (this.currentTime) {
      this.now = formatDate(this.currentTime, 'dd MMM yyyy | hh:mm aaa');
    }
  },
  async mounted() {
    this.setLoading(true);
    await this.getMe();
    await this.getShifts();
    await this.getMachines();
    this.onResize();
    this.setLoading(false);
    setInterval(() => {
      this.getServerTime();
    }, 60000);
  },
  beforeDestroy() {
    clearInterval(this.intervalTime);
  },
  computed: {
    ...mapGetters('helper', ['primaryLogo', 'primaryText', 'isTV', 'footer']),
    ...mapGetters('lineDashboard', ['firstshift', 'lastshift', 'lineList']),
    ...mapState('helper', ['isFullscreen']),
    ...mapState('user', ['activeSite']),
    ...mapState('lineDashboard', [
      'selectedShift',
      'selectedMachine',
      'selectedLine',
      'currentTime',
    ]),
    apply() {
      return this.selectedShift && this.selectedMachine.length && this.selectedLine.length;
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
      this.now = formatDate(val, 'dd MMM yyyy | hh:mm aaa');
    },
    isFullscreen() {
      this.onResize();
    },
  },
  methods: {
    ...mapMutations('helper', ['setShowHomeButton']),
    ...mapActions('lineDashboard', [
      'setLoading',
      'getServerTime',
      'getShifts',
      'getMachines',
      'getPlans',
      'getReport',
    ]),
    ...mapActions('user', ['getMe']),
    async onSubmit(loading = true) {
      this.fetching = loading;
      const starttime = this.datatotimestamp(this.datefrom, 'starttime');
      const endtime = this.datatotimestamp(this.dateto, 'endtime');
      const start = this.dateFormat(this.datefrom);
      const end = this.dateFormat(this.dateto);
      const datediff = (end - start) + 1;
      const finalresult = [];
      await Promise.all(this.selectedShift.map(async (shift) => {
        await Promise.all(this.selectedLine.map(async (line) => {
          const machinewise = await Promise.all(this.selectedMachine.map(async (machine) => {
            const payload = {
              end,
              start,
              lineVal: line,
              machineVal: machine,
              siteid: this.siteId,
              shiftVal: shift,
            };
            const query = `?query=linename=="${line}"%26%26machinename=="${machine}"%26%26actualstart>=${starttime}%26%26actualstart<=${endtime}`;
            let reportName = '';
            if (machine === 'ALT Testing') {
              reportName = 'linedashboardalt';
            }
            if (machine === 'PDI') {
              reportName = 'linedashboardpdi';
            }
            if (machine === 'EOL') {
              reportName = 'linedashboardeol';
            }
            if (['Battery Pack Station 1', 'Battery Pack Station 2', 'Battery Pack Station 3'].includes(machine)) {
              reportName = 'linedashboardbatterypackassembly';
            }
            if (['Module Assembly 1', 'Module Assembly 2', 'Module Assembly 3', 'Module Assembly 4'].includes(machine)) {
              reportName = 'linedashboardmoduleassembly';
            }
            if (machine === 'Module Assembly Quality Gate') {
              reportName = 'linedashboardmoduleassemblyqualitygate';
            }
            if (machine === 'Battery Pack Quality Gate') {
              reportName = 'linedashboardbatterypackqualitygate';
            }
            if (machine === 'PLW Quality Gate') {
              reportName = 'linedashboardplwqualitygate';
            }
            if (machine === 'CLW Quality Gate') {
              reportName = 'linedashboardclwqualitygate';
            }
            if (machine === 'EOL Quality Gate') {
              reportName = 'linedashboardeolqualitygate';
            }
            const planningdata = await this.getPlans(query);
            const reportData = await this.getReport({ payload, reportName });
            const target = 16 * datediff; // hardcoded
            if (planningdata) {
              // planningdata.forEach((p) => { target += p.plannedquantity; });
              // target = 16;
            }
            const result = {
              line,
              target,
              machine,
              shift,
              ok: 0, // it will replace if found in report
              notok: 0, // it will replace if found in report
              ...reportData,
            };
            finalresult.push(result);
            return result;
          }));
          return machinewise;
        }));
      }));
      // eslint-disable-next-line
      const sortbymachine = finalresult.sort((a, b) => a.machine > b.machine ? 1 : -1);
      const groupbymachine = this.groupByKey(sortbymachine, 'machine');
      const machines = Object.keys(groupbymachine);
      const result = [];
      machines.forEach((machine, i) => {
        // eslint-disable-next-line
        const listbymachine = groupbymachine[machine].sort((a, b) => a.line > b.line ? 1 : -1);
        const groupbyline = this.groupByKey(listbymachine, 'line');
        const lines = Object.keys(groupbyline);
        const obj = {};
        lines.forEach((line) => {
          // eslint-disable-next-line
          obj[line] = groupbyline[line].sort((a, b) => a.shift > b.shift ? 1 : -1);
        });
        result.push([obj]);
        console.log('index', i);
      });
      this.result = result;
      if (this.lineList.length === this.selectedLine.length) {
        this.totallines = this.getLineTotal(sortbymachine);
      }
      const today = this.dateFormat(this.currentTime);
      if (end === today && !this.intervalTime) {
        this.fetchInterval();
      } else if (end !== today) {
        clearInterval(this.intervalTime);
        this.intervalTime = null;
      }
      this.fetching = false;
    },
    fetchInterval() {
      this.intervalTime = setInterval(() => {
        this.onSubmit(false);
      }, 60 * 1000);
    },
    getLineTotal(array) {
      const target = this.sumofkey(array, 'target');
      const ok = this.sumofkey(array, 'ok');
      const notok = this.sumofkey(array, 'notok');
      return { target, ok, notok };
    },
    sumofkey(array, key) {
      const add = array.reduce((prev, object) => prev + object[key], 0);
      return add;
    },
    onResize() {
      const winHeight = window.innerHeight;
      const winWidth = window.innerWidth;

      if (winWidth / this.ratio < winHeight - 40) {
        const height = winWidth / this.ratio;
        const width = height * this.ratio;
        this.width = width - 5;
        this.height = height - 69;
      } else {
        const width = winHeight * this.ratio;
        const height = width / this.ratio;
        this.width = width - 5;
        this.height = height - (this.isTV || this.isFullscreen ? 100 : 94);
      }

      this.$nextTick(() => {
        this.scale = this.width / 1100;
      });
    },
    getFTT(totallines) {
      const num = (totallines.ok / (totallines.ok + totallines.notok)) * 100;
      if (num) {
        return num.toFixed(2);
      }
      return 0;
    },
    datatotimestamp(val, key) {
      let hr = 0;
      let min = 0;
      const date = new Date(val);
      if (key === 'starttime') {
        [hr, min] = this.firstshift[key].split(':');
      } else {
        date.setDate(date.getDate() + 1); // added 1 days for next days end time
        [hr, min] = this.lastshift[key].split(':');
      }
      date.setHours(hr);
      date.setMinutes(min);
      return date.getTime();
    },
    dateFormat(val) {
      const date = new Date(val);
      const day = new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date);
      const year = new Intl.DateTimeFormat('en', { year: 'numeric' }).format(date);
      const month = new Intl.DateTimeFormat('en', { month: '2-digit' }).format(date);

      return parseInt(`${year}${month}${day}`, 10);
    },
    groupByKey(list, key) {
      return list.reduce((hash, obj) => ({
        ...hash, [obj[key]]: (hash[obj[key]] || []).concat(obj),
      }), {});
    },
  },
};
</script>
<style scoped lang="scss">
.rowheight {
  height: 33.3333333%;
}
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
