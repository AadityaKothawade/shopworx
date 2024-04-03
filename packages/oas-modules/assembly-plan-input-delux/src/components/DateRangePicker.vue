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
    ...mapState('assemblyplaninput', ['dateRange', 'plans']),
    ...mapGetters('helper', ['locale']),
    dateRangeText() {
      return this.dates.join(` ${this.$t('to')} `);
    },
  },
  methods: {
    ...mapMutations('assemblyplaninput', ['setDateRange']),
    ...mapActions('assemblyplaninput', ['fetchPlans']),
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
        if (machineDetails.machinename === 'Assembly') {
          await this.fetchPlans();
          this.$emit('setPlanslist');
        }
      }
      this.$refs.menu.save(this.dates);
    },
  },
};
</script>
