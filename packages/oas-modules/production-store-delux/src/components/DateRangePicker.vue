<template>
  <v-menu
    v-model="menu"
    :close-on-content-click="false"
    :close-on-click="false"
    :nudge-right="40"
    transition="scale-transition"
    offset-y
    ref="menu"
    min-width="290px"
  >
    <template #activator="{ on, attrs }">
      <v-btn
        small
        outlined
        v-on="on"
        v-bind="attrs"
        color="primary"
        class="text-none"
      >
        <v-icon small left>mdi-calendar-range-outline</v-icon>
        {{ dateRangeText }}
        <v-icon small right v-text="'mdi-chevron-down'"></v-icon>
      </v-btn>
    </template>
    <v-date-picker
      range
      :locale="locale"
      :max="today"
      v-model="dates"
      no-title scrollable
    >
      <v-spacer></v-spacer>
      <v-btn
        text
        color="primary"
        class="text-none"
        :disabled="dates.length != 2"
        @click="saveDateRange"
      >
        {{ $t('ok') }}
      </v-btn>
    </v-date-picker>
  </v-menu>
</template>

<script>
import {
  mapMutations,
  mapState,
  mapGetters,
  mapActions,
} from 'vuex';

export default {
  name: 'DateRangePicker',
  data() {
    return {
      today: new Date().toISOString().substr(0, 10),
      dates: [new Date(new Date().getTime() - (7 * 24 * 3600000)).toISOString().substr(0, 10),
        new Date().toISOString().substr(0, 10)],
      menu: false,
    };
  },
  created() {
    this.dates = this.dateRange;
  },
  computed: {
    ...mapState('productionstore', ['dateRange', 'plans']),
    ...mapGetters('helper', ['locale']),
    dateRangeText() {
      return this.dates.join(` ${this.$t('to')} `);
    },
  },
  methods: {
    ...mapMutations('productionstore', ['setDateRange']),
    ...mapActions('productionstore', ['fetchPlans']),
    getFilteredData(arrayData) {
      // Find the minimum reservation date for each productionorderno and reservation number
      const minReservationObject = {};
      arrayData.forEach((obj) => {
        const key = `${obj.productionorderno}_${obj.reservationnumber}`;
        if (!(key in minReservationObject) || (obj.reservationdate < minReservationObject[key]
          .reservationdate && obj.balancequantity > 0)) {
          minReservationObject[key] = obj;
        }
      });
      // Mark objects as disabled based on minimum reservation date and balance quantity
      arrayData.forEach((obj) => {
        const key = `${obj.productionorderno}_${obj.reservationnumber}`;
        obj.isDisabled = obj !== minReservationObject[key] || obj.planstatus === 'complete';
      });
      // Find the next minimum reservation date among the remaining objects
      // with non-zero balance quantity
      let minreservationdate = new Date('9999-12-31');
      let nextMinReservationObject = null;
      Object.values(minReservationObject).forEach((obj) => {
        if (obj.balancequantity > 0 && new Date(obj.reservationdate) < minreservationdate) {
          minreservationdate = new Date(obj.reservationdate);
          nextMinReservationObject = obj;
        }
      });
      // If the next minimum reservation object is found, mark it as not disabled
      if (nextMinReservationObject) {
        nextMinReservationObject.isDisabled = false;
      }
      return arrayData;
    },
    async saveDateRange() {
      if (this.dates && this.dates.length === 2) {
        let [start, end] = this.dates;
        if (new Date(end).getTime() < new Date(start).getTime()) {
          const temp = start;
          start = end;
          end = temp;
          this.dates = [start, end];
        }
        this.setDateRange([start, end]);
        const machineDetails = JSON.parse(localStorage.getItem('selectedMachineDetails'));
        if (machineDetails.machinename === 'Store') {
          await this.fetchPlans();
          if (this.plans && this.plans.length) {
            const getUpdatedData = this.getFilteredData(this.plans);
            this.plans = getUpdatedData;
          }
          this.$emit('setPlanslist');
        }
      }
      this.$refs.menu.save(this.dates);
    },
  },
};
</script>
