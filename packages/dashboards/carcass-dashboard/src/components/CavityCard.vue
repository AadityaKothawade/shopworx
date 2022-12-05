<template>
  <v-card
    flat
    dark
    :class="getCardColor()"
  >
    <v-card-title class="pb-1"> {{ machine.machinename }} </v-card-title>
    <v-card-text>
      <v-row>
        <v-col md="4" lg="6">
          <div class="text-uppercase">
            Schedule
          </div>
          <div class="mb-4">
            <span v-if="machine.plan">
              {{ machine.plan.plannedquantity }}
            </span>
            <span v-else>-</span>
          </div>
          <div class="text-uppercase">
            Avg Weight
          </div>
          <div>
            {{ machine.plan ? machine.plan.avgweight : '-'}}
          </div>
        </v-col>
        <v-col md="5">
          <div class="text-uppercase text-center mb-1">
            <span v-if="machine.plan">
              {{ machine.plan.actualquantity || 0 }}
            / {{targetQty || 0 }}
            </span>
            <span v-else>0/0</span>
          </div>
          <div class="text-center">
            <v-progress-circular size="80" width="5" :value="eff" rotate="-90">
            {{eff}} %
          </v-progress-circular>
          </div>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script>
import { formatDate } from '@shopworx/services/util/date.service';
import { mapMutations, mapActions, mapState } from 'vuex';

export default {
  name: 'CavityCard',
  props: ['machine'],
  computed: {
    ...mapState('carcassDashboard', ['carcassPlans']),
    targetQty() {
      let target = 0;
      if (this.machine.plan.status !== 'notStarted') {
        target = (new Date().getTime() - this.machine.plan.actualstart)
        / (this.machine.plan.stdcycletime * 60000);
      }
      console.log(target, 'target');
      console.log(this.machine.plan, 'planss');
      return this.roundOff(target);
    },
    eff() {
      if (this.machine.plan && this.machine.plan.actualquantity) {
        return this.roundOff(((this.machine.plan.actualquantity || 0)
        / this.targetQty) * 100);
      }
      return 0;
    },
  },
  methods: {
    ...mapMutations('carcassDashboard', ['setCarcassPlans', 'setMachine', 'setMachines']),
    ...mapActions('carcassDashboard', ['fetchCarcassPlans', 'fetchMachinePlans']),
    roundOff(val) {
      if (val) {
        return Math.round((val + Number.EPSILON) * 100) / 100;
      }
      return 0;
    },
    async fetchMachinePlansData() {
      await this.fetchMachinePlans({
        machinename: this.machinename,
        status: 'inProgress',
      });
    },
    getFormattedDate(datetime) {
      if (datetime) {
        return formatDate(
          new Date(datetime),
          'HH:mm:ss',
        );
      }
      return '-';
    },
    getCardColor() {
      let color = '';
      if (this.machine.plan && this.machine.plan.actualquantity > 0) {
        color = 'green';
      } else if (this.machine.plan && this.machine.plan.actualquantity < 1) {
        color = 'purple';
      } else {
        color = 'grey darken-1';
      }
      return color;
    },
  },
};
</script>
