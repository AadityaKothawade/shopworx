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
            {{ machine.plannedquantity }}
          </div>
          <div class="text-uppercase">
            Cycle start
          </div>
          <div>
            {{ getFormattedDate(machine.lastcyclestart) }}
          </div>
        </v-col>
        <v-col md="6">
          <div class="text-uppercase text-center mb-1">
            {{ true || 0 }} / {{ targetQty }}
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

export default {
  name: 'CavityCard',
  props: ['machine', 'theme'],
  computed: {
    targetQty() {
      let target = 0;
      if (this.machine.status !== 'notStarted') {
        target = (new Date().getTime() - this.machine.actualstart)
        / ((this.machine.curingtime + this.machine.handlingtime) * 60000);
      }
      return this.roundOff(target);
    },
    eff() {
      if (true) {
        return this.roundOff(((true || 0) / this.targetQty) * 100);
      }
      return 0;
    },
  },
  created() {
    this.fetchMachinePlansData();
    console.log('xxxx');
    this.fetchCuringPlans();
  },
  methods: {
    roundOff(val) {
      if (val) {
        return Math.round((val + Number.EPSILON) * 100) / 100;
      }
      return 0;
    },
    async fetchMachinePlansData() {
      console.log(this.machine.machinename);
      await this.fetchMachinePlans({
        // machinename: this.machinename,
        machinename: this.machine.machinename,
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
      let color = '';
      const { actualquantity } = this.machine;
      if (!actualquantity || actualquantity === 0) {
        color = 'purple';
      } else if (actualquantity > 0) {
        color = 'success';
      }
      return color;
    },
  },
};
</script>
