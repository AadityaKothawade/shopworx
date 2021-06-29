<template>
  <div>
    <portal to="dashboard-title">
      {{ $t(`rstProcessDashboard.title`) }}
    </portal>
    <v-container
      fluid
      class="py-0"
      :class="[
        $vuetify.theme.dark ? '#121212' : 'white',
      ]"
      id="rst-process-dashboard"
      style="height:100%"
    >
      <template v-if="loading">
        Loading...
      </template>
      <template v-else>
        <v-card flat class="transparent" >
          <v-card-text class="text-center">
            <v-row align="center" no-gutters>
              <v-col md="9" xl="9">
              </v-col>
              <v-col md="3" xl="3">
                <substation-selection></substation-selection>
              </v-col>
            </v-row>
            <v-row align="center" no-gutters>
              <v-col md="6" xl="6">
                <gauge-widget></gauge-widget>
              </v-col>
              <v-col md="6" xl="6">
                <speed-widget></speed-widget>
              </v-col>
            </v-row>
            <v-row align="center" no-gutters>
              <v-col md="6" xl="6">
                <pressure-widget></pressure-widget>
              </v-col>
              <v-col md="6" xl="6">
                <temperature-widget></temperature-widget>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </template>
    </v-container>
    <v-app-bar
      flat
      v-if="isTV || isFullscreen"
      :color="theme.isDark ? '#121212' : 'grey lighten-5'"
    >
      <img
        :src="require(`@shopworx/assets/logo/${shopworxLogo}.png`)"
        contain
        class="mb-3"
        height="38"
      />
      <v-toolbar-title
        :class="$vuetify.breakpoint.mdAndUp
          ? 'headline font-weight-medium ml-4'
          : 'title pl-0'"
      >
        {{ $t(`rstProcessDashboard.title`) }}
      </v-toolbar-title>
      <v-spacer></v-spacer>
      <span class="headline font-weight-medium">
        {{ now }}
      </span>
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
import SubstationSelection from '../components/widgets/SubstationSelection.vue';

export default {
  name: 'rstProcessDashboard',
  components: {
    TemperatureWidget,
    GaugeWidget,
    PressureWidget,
    SpeedWidget,
    SubstationSelection,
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
    ...mapGetters('helper', ['isTV']),
    ...mapState('helper', ['isFullscreen']),
    ...mapState('rstProcessDashboard', [
      'currentTime',
    ]),
    shopworxLogo() {
      return this.$vuetify.theme.dark
        ? 'shopworx-dark'
        : 'shopworx-light';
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
