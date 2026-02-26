<template>
  <div>
    <portal to="dashboard-title">
      {{ $t(`processDashboard.title`, { substation }) }}
    </portal>
    <portal to="dashboard-footer">
      <span class="headline font-weight-medium">
        {{ now }}
      </span>
    </portal>
    <v-container
      fluid
      class="py-0"
      :class="[
        $vuetify.theme.dark ? '#121212' : 'white',
      ]"
      style="height:100%"
    >
      <template v-if="loading">
        Loading...
      </template>
      <template v-else>
        <v-card flat class="transparent" >
          <v-card-text class="text-center">
            <v-row align="center" no-gutters>
              <v-col md="6" xl="6">
                <gauge-widget></gauge-widget>
              </v-col>
              <v-col md="6" xl="6">
                <temperature-widget></temperature-widget>
              </v-col>
            </v-row>
            <v-row align="center" no-gutters>
              <v-col md="6" xl="6">
                <pressure-widget></pressure-widget>
              </v-col>
              <v-col md="6" xl="6">
                <speed-widget></speed-widget>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </template>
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
        <portal-target name="dashboard-footer"></portal-target>
    </v-app-bar>
  </div>
</template>

<script>
import { mapMutations, mapState, mapGetters } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';
import TemperatureWidget from '../components/widgets/TemperatureWidget.vue';
import PressureWidget from '../components/widgets/PressureWidget.vue';
import SpeedWidget from '../components/widgets/SpeedWidget.vue';
import GaugeWidget from '../components/widgets/GaugeWidget.vue';

export default {
  name: 'ProcessDashboard',
  components: {
    TemperatureWidget,
    GaugeWidget,
    PressureWidget,
    SpeedWidget,
  },
  inject: ['theme'],
  data() {
    return {
      loading: false,
      now: null,
    };
  },
  async created() {
    if (this.currentTime) {
      this.now = formatDate(this.currentTime, 'HH:mm');
    }
  },
  computed: {
    ...mapState('processDashboard', [
      'currentTime',
      'substations',
      'selectedSubstation',
    ]),
    ...mapState('helper', ['isFullscreen']),
    ...mapGetters('helper', ['primaryLogo', 'primaryText', 'isTV']),
    substation() {
      if (this.substations && this.substations.length && this.selectedSubstation) {
        return this.substations.find((s) => s.value === this.selectedSubstation).text;
      }
      return '';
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
  },
  watch: {
    currentTime(val) {
      this.now = formatDate(val, 'HH:mm');
    },
  },
  methods: {
    ...mapMutations('helper', ['setExtendedHeader']),
  },
};
</script>
