<template>
  <v-container class="mt-4 pa-2">
    <v-row>
      <v-col>
         <v-autocomplete
          clearable
          :label="$t('selectLine')"
          :items="lines"
          return-object
          item-text="name"
          v-model="selectLine"
          @change="lineChanged"
        >
        </v-autocomplete>
      </v-col>
      <v-col>
        <v-autocomplete
          clearable
          :label="$t('selectSubline')"
          :items="sublines"
          return-object
          item-text="name"
          v-model="selectSubline"
          @change="sublineChanged"
        >
        </v-autocomplete>
      </v-col>
      <v-col>
        <v-autocomplete
          clearable
          :label="$t('selectStation')"
          :items="stations"
          return-object
          item-text="name"
          v-model="selectStation"
          @change="stationChanged"
        >
        </v-autocomplete>
      </v-col>
    </v-row>
    <v-row no-gutters>
      <v-col>
        <v-autocomplete
          clearable
          :label="$t('selectSubstation')"
          :items="substations"
          return-object
          item-text="name"
          v-model="selectSubstation"
          multiple
          small-chips
          class="noOverflow"
        >
        </v-autocomplete>
      </v-col>
      <v-col>
        <v-text-field
          class="mx-2"
          type="datetime-local"
          v-model="fromDate"
          :label="$t('From date')"
        ></v-text-field>
      </v-col>
      <v-col>
        <v-text-field
          class="mx-2"
          type="datetime-local"
          v-model="toDate"
          :label="$t('To date')"
        ></v-text-field>
      </v-col>
      <v-col cols="1">
        <v-btn small color="primary" class="text-none mt-4 ml-2"
        :disabled="!selectSubstation.length || !fromDate || !toDate"
        :loading="loading"
        @click="getTags">
          {{ $t('getTags') }}
        </v-btn>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';

export default {
  name: 'Filters',
  data() {
    return {
      loading: false,
    };
  },
  computed: {
    ...mapState('processVisualizer', [
      'lines',
      'sublines',
      'stations',
      'substations',
      'selectedLine',
      'selectedSubline',
      'selectedStation',
      'selectedSubstation',
      'dateFrom',
      'dateTo',
    ]),
    selectLine: {
      get() {
        return this.selectedLine;
      },
      set(val) {
        this.setSelectedLine(val);
      },
    },
    selectSubline: {
      get() {
        return this.selectedSubLine;
      },
      set(val) {
        this.setSelectedSubline(val);
      },
    },
    selectStation: {
      get() {
        return this.selectedStation;
      },
      set(val) {
        this.setSelectedStation(val);
      },
    },
    selectSubstation: {
      get() {
        return this.selectedSubstation;
      },
      set(val) {
        this.setSelectedSubstation(val);
      },
    },
    fromDate: {
      get() {
        return this.dateFrom;
      },
      set(val) {
        this.setDateFrom(val);
      },
    },
    toDate: {
      get() {
        return this.dateTo;
      },
      set(val) {
        this.setDateTo(val);
      },
    },
  },
  methods: {
    ...mapMutations('processVisualizer', [
      'setSelectedLine',
      'setSelectedSubline',
      'setSelectedStation',
      'setSelectedSubstation',
      'setSublines',
      'setStations',
      'setSubstations',
      'setDateFrom',
      'setDateTo',
    ]),
    ...mapActions('processVisualizer', [
      'getSublines',
      'getStations',
      'getSubstations',
      'getTags',
    ]),
    async lineChanged(line) {
      if (line && line.id) {
        const details = {
          elementName: 'subline',
          query: `?query=lineid==${line.id}`,
        };
        await this.getSublines(details);
      } else {
        this.setSublines([]);
        this.setSelectedSubline(null);
        this.setStations([]);
        this.setSelectedStation(null);
        this.setSubstations([]);
        this.setSelectedSubstation([]);
      }
    },
    async sublineChanged(subline) {
      if (subline && subline.id) {
        const details = {
          elementName: 'station',
          query: `?query=sublineid=="${subline.id}"`,
        };
        await this.getStations(details);
      } else {
        this.setStations([]);
        this.setSelectedStation(null);
        this.setSubstations([]);
        this.setSelectedSubstation([]);
      }
    },
    async stationChanged(station) {
      if (station && station.id) {
        const details = {
          elementName: 'substation',
          query: `?query=stationid=="${station.id}"`,
        };
        await this.getSubstations(details);
      } else {
        this.setSubstations([]);
        this.setSelectedSubstation([]);
      }
    },
  },
};
</script>

<style>
.noOverflow .v-select__selections{
  max-height: 32px !important;
  overflow: hidden !important;
}
</style>
