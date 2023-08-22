<template>
  <div>
    <v-card flat class="transparent">
      <v-card-text>
        <div>
          <div>
            LINES
          </div>
          <v-autocomplete
            dense
            filled
            v-model="line"
            :items="lines"
            hide-details
          ></v-autocomplete>
        </div>
      </v-card-text>
    </v-card>
    <v-card flat class="transparent">
      <v-card-text>
        <div>
          <div>
            STATIONS
          </div>
          <v-autocomplete
            dense
            filled
            v-model="station"
            item-text="machinename"
            item-value="machinename"
            :items="stations"
            hide-details
          ></v-autocomplete>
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
      lines: [],
      stationList: [],
    };
  },
  async mounted() {
    await this.getMachines();
    await this.getLines();

    if (this.queries && this.queries.line) {
      this.setLineFromQuery(this.queries.line);
    } else if (!this.selectedLine) {
      this.setLine(this.lines[0]);
    }

    if (this.queries && this.queries.station) {
      this.setStationFromQuery(this.queries.station);
    } else if (!this.selectedStation) {
      this.setStation(this.stations[0].machinename);
    }
  },
  computed: {
    ...mapState('sopDashboard', ['selectedStation', 'stations', 'selectedLine']),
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
    station: {
      get() {
        return this.selectedStation;
      },
      set(station) {
        this.setStation(station);
      },
    },
  },
  methods: {
    ...mapMutations('sopDashboard', ['setSelectedStation', 'setSelectedLine']),
    ...mapActions('sopDashboard', ['getMachines']),
    setLineFromQuery(value) {
      if (value) {
        this.setSelectedLine(value);
      } else {
        this.setLine(this.lines[0]);
      }
      this.filterStationList();
    },
    setStationFromQuery(value) {
      const station = this.stationList.find((v) => v.machinename === value);
      if (station) {
        this.setSelectedStation(station.machinename);
      } else {
        this.setStation(this.stationList[0].machinename);
      }
    },
    setStation(station) {
      const query = {
        ...this.queries,
        station,
      };
      this.setSelectedStation(station);
      this.$router.replace({ query });
    },
    setLine(line) {
      const query = {
        ...this.queries,
        line,
      };
      this.selectedLine = line;
      this.setSelectedLine(line);
      this.$router.replace({ query });
      this.filterStationList();
    },
    getLines() {
      const lines = this.stations.map((s) => s.linename);
      const uniqueLines = [...new Set(lines)];
      this.lines = uniqueLines;
    },
    filterStationList() {
      this.stationList = this.stations.filter((s) => s.linename === this.selectedLine);
    },
  },
};
</script>
