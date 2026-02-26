<template>
  <v-menu
    ref="menu"
    offset-y
    v-model="menu"
    :nudge-right="-20"
    min-width="auto"
    :close-on-click="false"
    transition="scale-transition"
    :close-on-content-click="false"
  >
    <template #activator="{ on, attrs }">
      <v-text-field
        readonly
        v-on="on"
        v-bind="attrs"
        v-model="dateRangeText"
        label="Select date"
        prepend-icon="mdi-calendar"
      ></v-text-field>
    </template>
    <v-date-picker
      range
      no-title
      scrollable
      :max="today"
      v-model="dates"
      :locale="locale"
    >
      <v-spacer></v-spacer>
      <v-btn
        text
        color="primary"
        class="text-none"
        :disabled="dates.length != 2"
        @click="saveDateRange"
      >
        {{ $t("ok") }}
      </v-btn>
    </v-date-picker>
  </v-menu>
</template>

<script>
import { mapMutations, mapState, mapGetters } from 'vuex';

export default {
  name: 'DateRangeSelector',
  data() {
    return {
      today: new Date().toISOString().substr(0, 10),
      dates: [],
      menu: false,
    };
  },
  created() {
    this.dates = this.dateRange;
  },
  computed: {
    ...mapState('equipmentStopBreakdown', ['dateRange']),
    ...mapGetters('helper', ['locale']),
    dateRangeText() {
      return this.dates.join(` ${this.$t('to')} `);
    },
  },
  methods: {
    ...mapMutations('equipmentStopBreakdown', ['setDateRange']),
    saveDateRange() {
      if (this.dates && this.dates.length === 2) {
        let [start, end] = this.dates;
        if (new Date(end).getTime() < new Date(start).getTime()) {
          const temp = start;
          start = end;
          end = temp;
          this.dates = [start, end];
        }
        this.setDateRange([start, end]);
      }
      this.$refs.menu.save(this.dates);
      this.$emit('update');
    },
  },
};
</script>
