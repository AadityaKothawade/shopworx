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
          </div>
          <div class="text-uppercase">
            Cycle start
          </div>
          <div>
            {{ machine.plan ? getFormattedDate(machine.plan.lastcyclestart) : '-'}}
          </div>
        </v-col>
        <v-col md="5">
          <div class="text-uppercase text-center mb-1">
            <span v-if="machine.plan">
              {{ machine.plan.actualquantity || 0 }}
            / {{ machine.plan.plannedquantity || 0 }}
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
    ...mapState('camsoDashboard', ['curingPlans']),
    eff() {
      if (this.machine.plan && this.machine.plan.actualquantity) {
        return this.roundOff(((this.machine.plan.actualquantity || 0)
        / this.machine.plan.plannedquantity) * 100);
      }
      return 0;
    },
  },
  methods: {
    ...mapMutations('camsoDashboard', ['setCuringPlans', 'setMachine', 'setMachines']),
    ...mapActions('camsoDashboard', ['fetchCuringPlans', 'fetchMachinePlans']),
    roundOff(val) {
      if (val) {
        return Math.round((val + Number.EPSILON) * 100) / 100;
      }
      return 0;
    },
    async fetchMachinePlansData() {
      await this.fetchMachinePlans({
        // machinename: this.machinename,
        machinename: this.machinename,
        status: 'inProgress',
      });
      console.log('abccc');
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
      let datetime;
      if (this.machine && this.machine.plan && this.machine.plan.actualstart) {
        console.log('inside if');
        datetime = new Date(this.machine.plan.actualstart);
      } else {
        datetime = undefined;
      }
      let latestPlanTime;
      if (datetime) {
        latestPlanTime = `${datetime.getDate()}/${(datetime.getMonth() + 1)}/${datetime.getFullYear()}` || 0;
      }
      const currentTime = `${new Date().getDate()}/${(new Date().getMonth() + 1)}/${new Date().getFullYear()}` || 1;
      console.log('currentTime', currentTime);
      let color = '';
      if (this.machine.plan && (latestPlanTime === currentTime)
      && this.machine.plan.actualquantity > 0) {
        color = 'green';
      } else if (this.machine.plan && (latestPlanTime === currentTime)
      && this.machine.plan.actualquantity < 1) {
        color = 'purple';
      } else {
        color = 'grey darken-1';
      }
      return color;
    },
  },
};
</script>
