<template>
  <v-container v-resize="onResize" fluid style="height:100%;" id="app-container">
    <portal to="app-header">
      Tool Change
    </portal>
      <v-row class="mb-1">
        <v-col cols="3">
          <v-select
            :items="stations"
            v-model="station"
            label="Line"
            item-text="name"
            item-value="id"
            solo
            hide-details
           @change="handleChangeStation"
          ></v-select>
        </v-col>
        <v-col cols="3" class="d-flex align-center">
          <div class="d-flex align-center">
            <v-row no-gutters>
          <v-col cols="3" class="d-flex align-center" style="
            display: inline-block;
            vertical-align: middle;
            width: 100px;
            height: 25px;
            background-color: green;
          "></v-col>
          <v-col class="d-flex align-center" style="margin-left:5px;">Requested</v-col>
          </v-row>
          </div>
        </v-col>
        <v-col cols="3" class="d-flex align-center">
          <div class="d-flex align-center">
            <v-row no-gutters>
          <v-col cols="3" class="d-flex align-center" style="
            display: inline-block;
            vertical-align: middle;
            width: 100px;
            height: 25px;
            background-color: blue;
          "></v-col>
          <v-col class="d-flex align-center" style="margin-left:5px;">Prepared</v-col>
          </v-row>
          </div>
        </v-col>
      </v-row>
      <v-row no-gutters>
        <table-view :style="windowHeight"
          v-if="stationid" style="border: 2px solid black;">
        </table-view>
      </v-row>
  </v-container>
</template>

<script>

import
{
  mapMutations, mapActions, mapState,
}
  from 'vuex';

import TableView from '../components/TableView';

export default {
  name: 'ToolChange',
  components: {
    TableView,
  },
  data() {
    return {
      station: '',
      stationid: '',
      loading: false,
      windowHeight: 0,
      items: [{
        name: 'Tool Change',
      }],
    };
  },
  computed: {
    ...mapState('toolChange', ['stations', 'assetId']),
  },
  methods: {
    ...mapActions('toolChange', ['getStations', 'getToolChangeRequested', 'getToolChangePrepared']),
    ...mapMutations('toolChange', ['setSelectedStation']),
    async handleChangeStation(id) {
      this.loading = true;
      this.stationid = id;
      this.setSelectedStation(id);
      await this.getToolChangeRequested(`?query=stationid=="${id}"`);
      await this.getToolChangePrepared(`?query=stationid=="${id}"`);
      this.loading = false;
    },
    onResize() {
      this.windowHeight = `height: ${window.innerHeight - 160}px`;
    },
  },
  mounted() {
    this.onResize();
  },
  async created() {
    this.loading = true;
    await this.getStations('');
    const Obj = this.stations[0];
    this.station = Obj;
    this.stationid = Obj.id;
    this.handleChangeStation(Obj.id);
    this.loading = false;
  },
};
</script>

<style>
.v-window__container {
  height: 100%;
}
</style>
