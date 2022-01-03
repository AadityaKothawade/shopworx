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
      </v-row>
      <v-row no-gutters>
        <tableview :style="windowHeight" style="border: 2px solid black;"></tableview>
      </v-row>
  </v-container>
</template>

<script>
import { mapActions, mapState } from 'vuex';
import TableView from '../components/TableView';

export default {
  name: 'ToolChange',
  components: {
    tableview: TableView,
  },
  data() {
    return {
      station: '',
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
    async handleChangeStation(id) {
      await this.getToolChangeRequested(`?query=stationid=="${id}"`);
      await this.getToolChangePrepared(`?query=stationid=="${id}"`);
    },
    onResize() {
      this.windowHeight = `height: ${window.innerHeight - 160}px`;
    },
  },
  mounted() {
    this.onResize();
  },
  async created() {
    await this.getStations('');
    this.loading = true;

    this.loading = false;
  },
};
</script>

<style>
.v-window__container {
  height: 100%;
}
</style>
