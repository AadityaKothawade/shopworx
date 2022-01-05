<template>
  <div style="height:100%">
    <!-- <template v-if="loading">
      <task-loading />
    </template>
    <template v-else-if="error">
      <task-error />
    </template>
    <template v-else-if="!error && !tasks">
      <task-no-records />
    </template>
    <template v-else>
      <task-list-view :items="tasks" />
    </template> -->
    <template>
      <v-card flat class="transparent">
        <v-card-title>Search By</v-card-title>
        <v-card-text class="pt-0">
          <v-row>
            <v-col cols="12" sm="2">
              <v-select
                :items="searchByList"
                filled
                v-model="searchBy"
              ></v-select>
            </v-col>
            <v-col cols="12" sm="2" v-if="searchBy == 'Part Name'">
              <v-select
                :items="allParts"
                filled
                label="Select Part"
                v-model="selectedPart"
              ></v-select>
            </v-col>
            <v-col cols="12" sm="2" v-if="searchBy == 'Maker'">
              <v-select
                :items="makersList"
                filled
                label="Select Maker"
                v-model="selectedMaker"
              ></v-select>
            </v-col>
            <v-col cols="12" sm="2">
              <v-btn
                large
                outlined
                text
                color="white"
                class="text-none searchBtn"
                @click="viewData"
              >
                Search
              </v-btn>
            </v-col>
            <!-- <v-col cols="12" sm="6" class="d-flex">
              <div >
                <v-btn
                  large
                  outlined
                  text
                  color="white"
                  class="text-none downloadBtn"
                  @click="viewData"
                >
                  Download
                </v-btn>
              </div>
              <div>
                <v-btn
                  large
                  outlined
                  text
                  color="white"
                  class="text-none downloadBtn"
                  @click="viewData"
                >
                  Download
                </v-btn>
              </div>
              <div>
                <v-btn
                  large
                  outlined
                  text
                  color="white"
                  class="text-none downloadBtn"
                  @click="viewData"
                >
                  Download
                </v-btn>
              </div>
            </v-col> -->
            <v-col cols="12" sm="2" v-if="inventoryData.length > 0">
              <v-btn
                large
                outlined
                text
                color="white"
                class="text-none downloadBtn"
                @click="downloadIntoExcel"
              >
                Download
              </v-btn>
            </v-col>
            <v-spacer></v-spacer>
            <v-col cols="12" sm="2" v-if="inventoryData.length > 0">
              <v-btn
                large
                outlined
                text
                color="white"
                class="text-none regBtn"
                :to="{ name: 'AddSparePart', params: { type: 'New' } }"
              >
                Registration
              </v-btn>
            </v-col>
            <v-spacer></v-spacer>
            <v-col cols="12" sm="2" v-if="inventoryData.length > 0">
              <v-btn
                large
                outlined
                text
                color="black"
                class="text-none revisionBtn"
                @click="revision"
              >
                Revision
              </v-btn>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </template>
    <template v-if="inventoryData.length > 0">
      <inventory-table :items="inventoryData" />
    </template>
  </div>
</template>

<script>
import { mapState } from 'vuex';
// import TaskLoading from '../TaskLoading.vue';
// import TaskError from '../TaskError.vue';
// import TaskNoRecords from '../TaskNoRecords.vue';
import InventoryTable from '../data-table/InventoryTable.vue';

export default {
  name: 'ShowInventory',
  data() {
    return {
      searchBy: 'All',
      selectedPart: '',
      selectedMaker: '',
      searchByList: [
        'All',
        'Part Name',
        'Part Number',
        'Maker',
      ],
      allParts: [
        'CABLE',
        'INVERTER',
        'BRAKE SET',
      ],
      makersList: [
        'IAI',
        'HITACHI',
        'DEMAG',
      ],
      inventoryData: [
        {
          location: 'MEZZANINE',
          rack: 'C',
          tray: 'C-3',
          width: null,
          depth: null,
          newLocation: 'PTMS1RF018B001',
          itemCode: 'M4120100DC6',
          partName: ' CABLE',
          partNum: 'CB-SEL-USB030',
          maker: 'IAI',
          description: '',
          uom: 'NOS',
          rol: 2,
          max: 4,
          quantity: 1,
          remark: '',
          revision: true,
        },
        {
          location: 'MEZZANINE',
          rack: 'C',
          tray: 'C-3',
          width: 4,
          depth: 2,
          newLocation: 'PTMS1RF018B001',
          itemCode: 'M4120100DC6',
          partName: ' CABLE',
          partNum: 'CB-SEL-USB030',
          maker: 'IAI',
          description: 'INVERTER WJ200-075HFDN HITACHI ',
          uom: 'NOS',
          rol: 2,
          max: 4,
          quantity: 1,
          remark: '',
          revision: false,
        },
        {
          location: 'MEZZANINE',
          rack: 'C',
          tray: 'C-3',
          width: 4,
          depth: 2,
          newLocation: 'PTMS1RF018B001',
          itemCode: 'M4120100DC6',
          partName: ' CABLE',
          partNum: 'CB-SEL-USB030',
          maker: 'IAI',
          description: 'INVERTER WJ200-075HFDN HITACHI ',
          uom: 'NOS',
          rol: 2,
          max: 4,
          quantity: 1,
          remark: '',
          revision: true,
        },
        {
          location: 'MEZZANINE',
          rack: 'C',
          tray: 'C-3',
          width: 4,
          depth: 2,
          newLocation: 'PTMS1RF018B001',
          itemCode: 'M4120100DC6',
          partName: ' CABLE',
          partNum: 'CB-SEL-USB030',
          maker: 'IAI',
          description: 'INVERTER WJ200-075HFDN HITACHI ',
          uom: 'NOS',
          rol: 2,
          max: 4,
          quantity: 1,
          remark: '',
          revision: true,
        },
      ],
      sas: [],
    };
  },
  components: {
    // TaskLoading,
    // TaskError,
    // TaskNoRecords,
    InventoryTable,
  },
  computed: {
    ...mapState('maintenanceTask', [
      'loading',
      'error',
    ]),
    // ...mapGetters('maintenanceTask', ['tasks']),
  },
  methods: {
    // ...mapActions('maintenanceTask', ['fetchTaskList']),
    viewData() {
      console.log('searching data......');
    },
  },
  // created() {
  //   this.fetchTaskList();
  // },
};
</script>

<style scoped>
  .searchBtn{
    background-color: blue;
  }
  .downloadBtn{
    background-color: green;
  }
  .revisionBtn{
    background-color: yellow;
  }
  .regBtn{
    background-color: orangered;
  }
</style>
