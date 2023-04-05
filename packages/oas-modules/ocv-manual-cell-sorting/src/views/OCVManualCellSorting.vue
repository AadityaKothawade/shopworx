<template>
    <v-card>
      <v-card-title></v-card-title>
      <v-card-text>
        <v-row>
          <v-col cols="10">
            <v-row>
              <menu-button :items="moduleList" :selectedItem="selectedItem"
              :handleStationClick="handleStationClick"></menu-button>
            </v-row>
            <v-row>
              <OCVManualCellSortingTable :selectedModule="selectedItem"
              :cellScaningList="cellScaningList"
              :onValueChange="handleocvManualCellSorting">
              </OCVManualCellSortingTable>
              <v-divider></v-divider>
            </v-row>
            <v-row>
              <v-btn class="mt-5 mb-5" @click="saveModule()"
              color="secondary" >{{ $t('save') }}</v-btn>
            </v-row>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
</template>
<script>
import {
  mapState,
  mapActions,
} from 'vuex';

import MenuButton from './MenuButton.vue';
import OCVManualCellSortingTable from './OCVManualCellSortingTable.vue';
// import Constants from '../constant/ConstantString';

export default {
  name: 'ocvManualCellSorting',
  components: {
    MenuButton,
    OCVManualCellSortingTable,
  },
  data() {
    return {
      cellScaningList: [],
      moduleWiseCellScaningList: [],
      cellCountPerModule: 0,
      moduleList: [],
      selectedItem: {},
      moduleBarcodeList: [],
    };
  },
  async created() {
    console.log('OCV Manual Cell Sorting');
  },
  computed: {
    ...mapState('ocvManualCellSorting', ['loading']),
  },
  methods: {
    ...mapActions('ocvManualCellSorting', []),
    async saveModule() {
      await this.saveCurrentRecords();
    },
  },
};
</script>
