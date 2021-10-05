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
  </div>
</template>

<script>
import { mapMutations, mapState } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';
import TemperatureWidget from '../components/widgets/TemperatureWidget.vue';
import PressureWidget from '../components/widgets/PressureWidget.vue';
import SpeedWidget from '../components/widgets/SpeedWidget.vue';
import GaugeWidget from '../components/widgets/GaugeWidget.vue';
import SubstationSelection from '../components/widgets/SubstationSelection.vue';

export default {
  name: 'ProcessDashboard',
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
    ...mapState('processDashboard', [
      'currentTime',
      'substations',
      'selectedSubstation',
    ]),
    substation() {
      if (this.substations && this.substations.length) {
        return this.substations.find((s) => s.value === this.selectedSubstation).text;
      }
      return '';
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
