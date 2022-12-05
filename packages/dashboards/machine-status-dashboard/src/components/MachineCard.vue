<template>
  <v-responsive max-height="200" min-height="200" min-width="411">
    <!-- <a
      :href="`http://localhost:8081/#/custom/parameter-dashboard?substationid=${machine.name}`"
      style="text-decoration: none;"
    > -->
    <router-link
      style="text-decoration: none;"
      :to="{
        name: 'showDashboard',
        params: { id: 'parameter-dashboard' },
        query: {
          substationid: `${machine.id}`,
          substationname: `${machine.name}`,
          site: siteId
        }
      }"
    >
    <v-card
      flat
      outlined
      class="flex"
      height="100%"
      rounded="lg"
      v-if="machine"
      dark
      color="#2F4C59"
    >
      <v-card-title class="title font-weight-medium justify-space-between pb-0">
        {{ machine.name }}
      </v-card-title>
      <v-card-text>
        <v-row>
          <v-col
            style="border-right: 1px solid #ADC9CD; padding-right: 15px;"
            class="flex justify-center text-center"
          >
            <table style="width: 100%; height: 100%;">
              <tr>
                <td class="text-left">pH</td>
                <td
                  class="text-center"
                  style="font-size: 2.5rem; font-weight: bold;"
                  :style="getColor(machine.ph)"
                >
                  {{ machine.ph.value }}
                </td>
              </tr>
              <tr>
                <td class="text-left">Concentration</td>
                <td
                  class="text-center"
                  style="font-size: 2.5rem; font-weight: bold;"
                  :style="getColor(machine.concentration)"
                >
                  {{ machine.concentration.value }}
                </td>
              </tr>
            </table>
          </v-col>
          <v-col>
          <div class="d-flex flex-column">
            <table style="width: 100%;">
              <tr>
                <td>Yesterday</td>
                <td>
                  <v-avatar
                    :color="machine.status.lastDay"
                    size="22"
                  />
                </td>
              </tr>
              <tr>
                <td class="py-2">Last 7 days</td>
                <td class="py-2">
                  <v-avatar
                    :color="machine.status.week"
                    size="22"
                  />
                </td>
              </tr>
              <tr>
                <td>Last 30 days</td>
                <td>
                  <v-avatar
                    :color="machine.status.month"
                    size="22"
                  />
                </td>
              </tr>
            </table>
          </div>
          </v-col>
        </v-row>
      </v-card-text>
      <v-card-actions style="position: absolute; bottom: 0;">
        <div class="caption">
          <span v-if="lastUpdate">Last update {{ lastUpdate }}</span>
          <span v-else-if="updatedTime">{{ updatedTime }}</span>
          <span v-else>fetching...</span>
        </div>
      </v-card-actions>
    </v-card>
    <!-- </a> -->
    </router-link>
  </v-responsive>
</template>

<script>
import { distanceInWordsToNow } from '@shopworx/services/util/date.service';

export default {
  name: 'MachineCard',
  props: {
    machine: {
      type: Object,
    },
  },
  data() {
    return {
      lastUpdate: '',
      interval: null,
      fetchTime: '',
    };
  },
  computed: {
    siteId() {
      if (this.$route.query.site) {
        return parseInt(this.$route.query.site, 10);
      }
      return '';
    },
    updatedTime() {
      if (this.machine.updatedat) {
        const [date, hr, min, sec] = this.machine.updatedat.split(':');
        return `${date} ${hr}:${min}:${sec}`;
      }
      return null;
    },
  },
  watch: {
    machine: {
      // eslint-disable-next-line
      handler(val) {
        if (!this.updatedTime) {
          this.fetchTime = new Date().getTime();
          this.lastUpdate = this.getDistance(this.fetchTime);
        }
      },
      deep: true,
    },
  },
  mounted() {
    this.fetchTime = new Date().getTime();
    // this.lastUpdate = this.getDistance(this.fetchTime);
    this.interval = setInterval(() => {
      this.lastUpdate = this.getDistance(this.fetchTime);
    }, 60000);
  },
  methods: {
    getColor(parameter) {
      if (parameter.value <= parameter.criticalmax && parameter.value >= parameter.criticalmin) {
        return { color: '#53AF50' };
      }
      return { color: '#F44336' };
    },

    getDistance(datetime) {
      return distanceInWordsToNow(datetime, { addSuffix: true });
    },
  },
};
</script>
