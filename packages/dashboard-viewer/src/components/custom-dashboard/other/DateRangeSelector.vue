<template>
  <div>
    <div
      :style="`font-size: calc(${scale} * 0.9rem); margin-top: 0.2rem;`"
      @mousedown.prevent.stop
    >
      <v-menu>
        <template v-slot:activator="{ on, attrs }">
          <div v-bind="attrs" v-on="on" class="d-flex align-center">
            {{ selectedCustom ? selectedCustom : selectedRange }}
            <v-icon>mdi-menu-down</v-icon>
          </div>
        </template>
        <v-list dense>
          <div class="mx-4 text-subtitle-2 text-uppercase font-weight-bold">
            <div>{{ selectedRange }}</div>
            {{ dateRange }}
          </div>
          <v-divider></v-divider>
          <v-list-item-group v-model="selectedOption">
            <v-list-item
              v-for="(range, i) in rangeSelections"
              :key="i"
              @click="selectRange(range)"
            >
              <v-list-item-title v-if="range === 0">Today</v-list-item-title>
              <v-list-item-title v-else>
                Last {{ range }} days
              </v-list-item-title>
            </v-list-item>
          </v-list-item-group>
          <v-divider></v-divider>
          <v-list-item class="mt-2">
            <v-list-item-title>
              <date-picker
                type="date"
                format="YYYY-MM-DD"
                v-model="time"
                range
                @close="selectRange('custom')"
                placeholder="Custom date"
              />
            </v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </div>
  </div>
</template>

<script>
import DatePicker from 'vue2-datepicker';
import 'vue2-datepicker/index.css';
import { calendar } from '@shopworx/services/util/widget.calendar';

export default {
  name: 'date-range-selector',
  props: ['scale', 'config'],

  components: {
    DatePicker,
  },

  data() {
    return {
      selectedOption: 0,
      selectedRange: '',
      rangeSelections: [0, 7, 28, 90],
      dateRange: '',
      time: null,
      selectedCustom: null,
    };
  },
  mounted() {
    // eslint-disable-next-line
    if (this.config.hasOwnProperty('time') && this.config.hasOwnProperty('selected')) {
      if (this.config.time !== null) {
        this.time = this.config.time;
        this.selectRange('custom');
      } else {
        this.selectedOption = this.rangeSelections[this.config.selected];
        this.selectRange(this.selectedOption);
      }
    } else {
      this.selectRange(this.selectedOption);
    }
  },
  methods: {
    selectRange(value) {
      let dateArray = {};
      const today = new Date();

      if (value === 'custom') {
        this.selectedRange = 'Custom';
        this.selectedCustom = `${this.dateFormat(this.time[0])} ~ ${this.dateFormat(this.time[1])}`;
        this.dateRange = `${this.dateFormat(this.time[0])} ~ ${this.dateFormat(this.time[1])}`;
        this.selectedOption = null;
        dateArray = this.time;
      } else {
        const lastDate = new Date();
        lastDate.setDate(lastDate.getDate() - value);
        this.selectedRange = value === 0 ? 'Today' : `Last ${value} days`;
        this.dateRange = `${this.dateFormat(lastDate)} ~ ${this.dateFormat(today)}`;
        this.selectedCustom = null;
        this.time = null;
        dateArray = [lastDate, today];
      }

      const obj = calendar(dateArray);
      const index = this.rangeSelections.indexOf(value);
      const selected = index >= 0 ? index : null;
      this.$emit('selected', {
        object: obj,
        config: {
          time: this.time,
          selected,
        },
      });
    },

    dateFormat(time) {
      const date = new Date(time);
      const year = new Intl.DateTimeFormat('en', { year: 'numeric' }).format(date);
      const month = new Intl.DateTimeFormat('en', { month: 'numeric' }).format(date);
      const day = new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date);
      return `${year}-${month}-${day}`;
    },
  },
};
</script>
