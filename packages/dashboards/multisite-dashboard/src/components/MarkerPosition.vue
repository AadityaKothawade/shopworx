<template>
  <l-marker :lat-lng="[mark.lat, mark.lang]">
    <l-icon
      :icon-url="require(`@shopworx/assets/props/map-marker-${status}.svg`)"
      :shadowUrl="require('@shopworx/assets/props/map-marker-shadow.png')"
    >
    </l-icon>
    <l-tooltip :options="{ permanent: true, interactive: true }">
      <router-link
        style="text-decoration: none;"
        :to="{
          name: 'machineStatusDashboard',
          query: { site: mark.id }
        }"
      >
        <div style="padding: 2px; font-weight: 700;">
          {{ mark.siteName }}
        </div>
      </router-link>
    </l-tooltip>
  </l-marker>
</template>

<script>
import { mapActions } from 'vuex';
/* eslint-disable */
import {
  LIcon,
  LMarker,
  LTooltip,
} from 'vue2-leaflet';

export default {
  name: 'marker-position',
  props: {
    mark: {
      type: Object,
      required: true,
    },
  },
  components: {
    LIcon,
    LMarker,
    LTooltip,
  },
  data() {
    return {
      lastDate: null,
    };
  },
  computed: {
    status() {
      return this.lastDate && this.lastDate.substations.length ? 'red' : 'green';
    }
  },
  mounted() {
    this.fetchReports();
  },
  methods: {
    ...mapActions('multisiteDashboard', ['getSubstationAlerts']),
    async fetchReports() {
      const payload = {
        siteid: this.mark.id,
        start: this.dateFormat(1),
        end: this.dateFormat(1),
      };
      this.lastDate = await this.getSubstationAlerts(payload);
    },
    dateFormat(days) {
      const date = new Date();
      date.setDate(date.getDate() - days);
      const day = new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date);
      const year = new Intl.DateTimeFormat('en', { year: 'numeric' }).format(date);
      const month = new Intl.DateTimeFormat('en', { month: '2-digit' }).format(date);

      return parseInt(`${year}${month}${day}`, 10);
    },
  },
};
</script>
<style>
.leaflet-tooltip {
  padding: 0;
}
</style>
