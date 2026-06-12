<template>
  <div class="row px-2 px-md-0">
    <v-col
      v-for="(option, n) in options"
      :key="n"
      cols="6"
      sm="3"
      class="pa-1 pa-md-3"
    >
      <v-responsive :min-height="cardMinHeight" :max-height="cardMaxHeight">
        <v-card
          flat
          outlined
          class="flex text-center"
          height="100%"
          rounded="lg"
          dark
          :color="`${option.color} darken-2`"
        >
          <div class="text-h6 text-sm-h5 text-md-h4 mt-1 mt-sm-2 font-weight-medium">
            <span v-if="option.value === 'totalMachines'">
              <!-- {{ totalMachines }} -->
                {{ machineTotal }}
            </span>
            <span v-if="option.value === 'operatingMachines'">
              <!-- {{ operatingMachines }} -->
                {{ machinesOperating }}
            </span>
            <span v-if="option.value === 'stoppedMachines'">
              <!-- {{ stoppedMachines }} -->
                {{ machinesStopped }}
            </span>
            <span v-if="option.value === 'idleMachines'">
              <!-- {{ idleMachines }} -->
                {{ machinesIdle }}
            </span>
          </div>
          <div class="text-caption text-sm-body-2 text-md-h6">
            {{ option.text }}
          </div>
        </v-card>
      </v-responsive>
    </v-col>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
  name: 'NonTvToolbar',
  inject: ['theme'],
  data() {
    return {
      options: [{
        text: 'Machines',
        value: 'totalMachines',
        color: '',
      }, {
        text: 'Operating',
        value: 'operatingMachines',
        color: 'success',
      }, {
        text: 'Stopped',
        value: 'stoppedMachines',
        color: 'error',
      }, {
        text: 'Idle',
        value: 'idleMachines',
        color: 'info',
      }],
    };
  },
  computed: {
    ...mapGetters('shopfloor', [
      'totalMachines',
      'operatingMachines',
      'stoppedMachines',
      'idleMachines',
      'filteredMachines',
    ]),
    colorHelper() {
      return this.theme.isDark ? 'darken' : 'lighten';
    },
    cardMinHeight() {
      return this.$vuetify.breakpoint.smAndDown ? 60 : 80;
    },
    cardMaxHeight() {
      return this.$vuetify.breakpoint.smAndDown ? 70 : 90;
    },
    machineTotal() {
      return this.filteredMachines.length;
    },
    machinesOperating() {
      return this.filteredMachines.filter((m) => m.machinestatus === 'UP').length;
    },
    machinesStopped() {
      return this.filteredMachines.filter((m) => m.machinestatus === 'DOWN').length;
    },
    machinesIdle() {
      return this.filteredMachines.filter((m) => m.machinestatus === 'NOPLAN').length;
    },
  },
};
</script>
