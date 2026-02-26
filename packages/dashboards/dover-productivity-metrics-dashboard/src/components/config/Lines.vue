<template>
  <div>
    <v-card flat class="transparent">
      <v-card-text>
        <div>
          <div>
            LINES
          </div>
          <v-autocomplete dense filled v-model="line" :items="lines" hide-details></v-autocomplete>
        </div>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';

export default {
  name: 'Stations',
  async mounted() {
    await this.getMachines();
    if (this.queries && this.queries.line) {
      this.setLineFromQuery(this.queries.line);
    } else if (!this.selectedLine) {
      this.setLine(this.lines[0]);
    }
  },
  computed: {
    ...mapState('doverProductivityMetricsDashboard', ['lines', 'selectedLine']),
    queries() {
      return this.$route.query;
    },
    line: {
      get() {
        return this.selectedLine;
      },
      set(line) {
        this.setLine(line);
      },
    },
  },
  methods: {
    ...mapMutations('doverProductivityMetricsDashboard', ['setSelectedLine']),
    ...mapActions('doverProductivityMetricsDashboard', ['getMachines']),
    setLineFromQuery(value) {
      if (value) {
        this.setSelectedLine(value);
      } else {
        this.setLine(this.lines[0]);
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
