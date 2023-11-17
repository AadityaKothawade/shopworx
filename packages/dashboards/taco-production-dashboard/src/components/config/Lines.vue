<template>
  <div>
    <v-card flat class="transparent">
      <v-card-text>
        <div>
          <div>
            {{ $t('tacoProductionDashboard.lines') }}
          </div>
          <v-autocomplete
            v-model="line"
            :items="lines"
            hide-no-data
            hide-selected
            :counter="maxSelected"
            :menu-props="menuProps"
            multiple
            chips
            deletable-chips
            @input="adjustOptions"
          ></v-autocomplete>
          <v-row>
            <v-spacer/>
            <v-col cols="4">
              <v-btn
                color="primary"
                small
                :disabled="line.length !== 2"
                @click="setLine(line)"
              >
                Apply
              </v-btn>
            </v-col>
          </v-row>
        </div>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';

export default {
  name: 'Stations',
  data() {
    return {
      line: [],
      maxSelected: 2,
      menuProps: {
        disabled: false,
      },
    };
  },
  async mounted() {
    await this.getMachines();
    if (this.queries && this.queries.line) {
      this.line = this.queries.line;
      this.setLineFromQuery(this.queries.line);
    } else if (!this.selectedLine) {
      const initLines = [];
      initLines.push(this.lines[0]);
      initLines.push(this.lines[1]);
      this.line = initLines;
      this.setLine(initLines);
    }
  },
  computed: {
    ...mapState('tacoProductionDashboard', ['lines', 'selectedLine']),
    queries() {
      return this.$route.query;
    },
    // computedCounterValue() {
    //   let totalCount = 0;
    //   if (this.line && this.line.length) {
    //     totalCount = this.line.length;
    //   }
    //   return totalCount;
    // },
  },
  methods: {
    ...mapMutations('tacoProductionDashboard', ['setSelectedLine']),
    ...mapActions('tacoProductionDashboard', ['getMachines']),
    adjustOptions() {
      if (this.computedCounterValue >= this.maxSelected) {
        this.menuProps.disabled = true;
      } else {
        this.menuProps.disabled = false;
      }
    },
    setLineFromQuery(value) {
      if (value) {
        this.setSelectedLine(value);
        this.line = value;
      } else {
        const initLines = [];
        initLines.push(this.lines[0]);
        initLines.push(this.lines[1]);
        this.line = initLines;
        this.setLine(initLines);
      }
    },
    setLine(line) {
      const query = {
        ...this.queries,
        line,
      };
      this.selectedLine = line;
      this.setSelectedLine(line);
      this.$router.replace({ query });
      this.$router.go();
    },
  },
};
</script>
