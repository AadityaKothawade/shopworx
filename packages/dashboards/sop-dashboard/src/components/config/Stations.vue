<template>
  <div>
    <div>
      Stations
    </div>
    <v-autocomplete
      dense
      filled
      v-model="station"
      item-text="machinename"
      item-value="machinename"
      :items="stations"
      label="Select Station"
    ></v-autocomplete>
  </div>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';

export default {
  name: 'Stations',
  async mounted() {
    await this.getMachines();
    if (this.queries && this.queries.station) {
      this.setStationFromQuery(this.queries.station);
    } else if (!this.selectedStation) {
      this.setStation(this.stations[0].machinename);
    }
  },
  computed: {
    ...mapState('sopDashboard', ['selectedStation', 'stations']),
    queries() {
      return this.$route.query;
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
    ...mapMutations('sopDashboard', ['setSelectedStation']),
    ...mapActions('sopDashboard', ['getMachines']),
    setStationFromQuery(value) {
      const station = this.stations.find((v) => v.machinename === value);
      if (station) {
        this.setSelectedStation(station.machinename);
      } else {
        this.setStation(this.stations[0].machinename);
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
  },
};
</script>
