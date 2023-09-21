<template>
  <div>
    <v-card flat class="transparent" style="height:100%">
      <v-card-text class="px-0" :style="`height: calc(100% - ${cardHeight});`">
        <v-row>
          <v-col cols="8">
            <v-row>
              <v-col v-if="materialTypeQuantity && materialTypeQuantity.length" cols="12">
                <v-card
                  flat
                  dark
                  :class="theme.isDark ? 'secondary' : 'primary'"
                >
                <v-card-text>
                  <div>
                    <v-row>
                      <v-col col="3">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          Material Type
                        </v-chip>
                      </v-col>
                      <v-col col="3">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          Batch
                        </v-chip>
                      </v-col>
                      <v-col col="3">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          Available Quantity
                        </v-chip>
                      </v-col>
                      <v-col col="3">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          Scanned Quantity
                        </v-chip>
                      </v-col>
                    </v-row>
                  </div>
                  <div v-for="(item, index) in materialTypeQuantity" :key="index">
                    <v-row>
                      <v-col col="3">
                        <v-chip small label class="float-left transparent" style="font-size:16px">
                          {{ item.materialdescription }}
                        </v-chip>
                      </v-col>
                       <v-col col="3">
                        <v-chip small label class="float-left transparent" style="font-size:16px">
                          {{ item.batchnumber }}
                        </v-chip>
                      </v-col>
                      <v-col col="3">
                        <v-chip small label class="float-left transparent" style="font-size:16px">
                          {{ item.sumProduced }}
                        </v-chip>
                      </v-col>
                      <v-col col="3">
                        <v-chip small label class="float-left transparent" style="font-size:16px">
                          {{ item.sumScanned }}
                        </v-chip>
                      </v-col>
                    </v-row>
                  </div>
                </v-card-text>
                </v-card>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12">
                <v-form ref="form">
                  <!-- <v-row>
                    <v-col cols="12">
                      <v-row>
                        <v-col cols="4">
                          <div class="title" align="center">
                            {{ $t('outputQuantity') }}
                          </div>
                        </v-col>
                        <v-col cols="5">
                          <v-text-field
                            dense
                            outlined
                            type="text"
                            v-model="outputQuantity"
                            ref="scanQrCode"
                          ></v-text-field>
                        </v-col>
                      </v-row>
                    </v-col>
                  </v-row> -->
                  <v-row>
                    <v-col cols="12">
                      <v-row>
                        <v-col cols="4">
                          <div class="title" align="center">
                            {{ $t('scanqr') }}
                          </div>
                        </v-col>
                        <v-col cols="5">
                          <v-text-field
                            dense
                            outlined
                            type="text"
                            v-model="scanQrCode"
                            ref="scanQrCode"
                          ></v-text-field>
                        </v-col>
                      </v-row>
                    </v-col>
                  </v-row>
                  <v-row >
                    <v-col cols="3">
                      <v-btn
                        block
                        depressed
                        @click="clear"
                        :disabled="loading"
                      >
                        Clear
                      </v-btn>
                    </v-col>
                    <v-col cols="3">
                      <v-btn
                        block
                        depressed
                        class="secondary"
                        @click="add"
                        :disabled="!isValidQrCode"
                        :loading="loading"
                      >
                        Add
                      </v-btn>
                    </v-col>
                    <v-col cols="3">
                      <v-btn
                        block
                        depressed
                        class="primary"
                        @click="submit"
                        :disabled="!submitted"
                        :loading="loading"
                      >
                        {{ selectedProductionOrder.batchtype === 'MB' ? 'Validate' : 'Save'}}
                      </v-btn>
                    </v-col>
                    <v-col cols="3" v-if="selectedProductionOrder.batchtype === 'MB'">
                      <v-btn
                        block
                        depressed
                        class="primary"
                        :disabled = "!validated"
                        @click="submitAllData"
                        :loading="loading"
                      >
                        Finish
                      </v-btn>
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col cols="12">
                      <v-card-actions v-if="alert.show">
                        <v-alert
                          text
                          border="left"
                          outlined
                          width="100%"
                          :type="alert.type"
                        >
                          {{ alert.text }}
                        </v-alert>
                      </v-card-actions>
                    </v-col>
                  </v-row>
                </v-form>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="4">
             <v-row>
              <v-col v-if="allPreviousRecords && allPreviousRecords.length" cols="12">
                <v-card
                  flat
                  dark
                  :class="theme.isDark ? 'secondary' : 'primary'"
                >
                <v-card-text>
                  <div>
                    <v-row>
                      <v-col col="2">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          Code
                        </v-chip>
                      </v-col>
                      <v-col col="2">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          Type
                        </v-chip>
                      </v-col>
                      <v-col col="2">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          Batch
                        </v-chip>
                      </v-col>
                      <v-col col="2">
                        <v-chip small label class="float-left transparent" style="font-size:18px">
                          Quantity
                        </v-chip>
                      </v-col>
                    </v-row>
                  </div>
                  <div v-for="(item, index) in allPreviousRecords" :key="index">
                    <v-row>
                      <v-col col="3">
                        <v-chip small label class="float-left transparent" style="font-size:16px">
                          {{ item.batchcode.barcode }}
                        </v-chip>
                      </v-col>
                      <v-col col="3">
                        <v-chip small label class="float-left transparent" style="font-size:16px">
                          {{ item.materialdescription }}
                        </v-chip>
                      </v-col>
                       <v-col col="3">
                        <v-chip small label class="float-left transparent" style="font-size:16px">
                          {{ item.batchnumber }}
                        </v-chip>
                      </v-col>
                      <v-col col="3">
                        <v-chip small label class="float-left transparent" style="font-size:16px">
                          {{ item.sumScanned }}
                        </v-chip>
                      </v-col>
                    </v-row>
                  </div>
                </v-card-text>
                </v-card>
              </v-col>
            </v-row>
            <v-row>
              <v-col
                cols="12">
                <v-card
                  flat
                  dark
                  :class="theme.isDark ? 'secondary' : 'primary'"
                >
                  <v-card-title> Assembly Plan Details </v-card-title>
                  <v-card-text>
                    <div>
                      <v-row>
                        <v-col col="1">
                          <span>Production Order</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ selectedProductionOrder.productionorderno }}
                          </v-chip>
                        </v-col>
                      </v-row>
                      <v-row>
                        <v-col col="1">
                          <span>Reservation No</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ selectedProductionOrder.reservationnumber }}
                          </v-chip>
                        </v-col>
                      </v-row>
                      <!-- <v-row>
                        <v-col col="1">
                          <span>SAP Quantity</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ selectedProductionOrder.requirementquantity }}
                          </v-chip>
                        </v-col>
                      </v-row> -->
                      <v-row>
                        <v-col col="1">
                          <span>FG Code</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ selectedProductionOrder.fgcode }}
                          </v-chip>
                        </v-col>
                      </v-row>
                      <v-row>
                        <v-col col="1">
                          <span>FG Quantity</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ selectedProductionOrder.fgquantity }}
                          </v-chip>
                        </v-col>
                      </v-row>
                      <v-row>
                        <v-col col="1">
                          <span> Scheduled Date</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ selectedProductionOrder.scheduleddate }}
                          </v-chip>
                        </v-col>
                      </v-row>
                      <v-row>
                        <v-col col="1">
                          <span> Output Quantity</span>
                        </v-col>
                        <v-col col="6">
                          <v-chip small label class="float-left transparent" style="font-size:18px">
                            {{ outputQuantity }}
                          </v-chip>
                        </v-col>
                      </v-row>
                    </div>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
    <show-quantity-modal
      :selectedProductionData="selectedProductionOrder"
      :generatedBatchesOfMB="generatedRecords"
      :desplaybatchrecord="allDisplayRecords"
      :allgeneratedbatches="allGenratedMBData"
      :outputQuantity="outputQuantity"
      @quantity-selected="submitData"
      ref="showQuantityRef"
      @close-popup="closePopup"
    />
    <div id="print" class="d-none d-print-block">
      <div v-for="(item, index) in latestBarcodeData"
      :key="index">
      <div class="qr">
        <qr-code :text="item.binbarcode" :size=120 ></qr-code>
      </div>
      <div class="modulestring">
        <table v-if="item.allgeneratedbatches && item.allgeneratedbatches.length">
          <th></th>
          <tr>
            <td>
              <div class="custom-font-size">
                {{ $t('productionorderno') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.productionorderno }}
              </div>
            </td>
          </tr>
          <tr v-for="(element, index) in item.allgeneratedbatches" :key="index">
            <td>
              <tr style="width: 300px;">
                <td>
                  <div class="custom-font-size">
                    {{ $t('materialDescription') }}
                  </div>
                </td>
                <td style="margin-left: 20px;">
                  <div class="custom-font-size">
                    {{ element.materialdescription }}
                  </div>
                </td>
              </tr>
              <tr style="width: 300px;">
                <td>
                  <div class="custom-font-size">
                    {{ $t('batchNumber') }}
                  </div>
                </td>
                <td style="margin-left: 20px;">
                  <div class="custom-font-size">
                    {{ element.batchnumber }}
                  </div>
                </td>
              </tr>
              <tr style="width: 300px;">
                <td>
                  <div class="custom-font-size">
                    {{ $t('proquantity') }}
                  </div>
                </td>
                <td style="margin-left: 20px;">
                  <div class="custom-font-size">
                    {{ element.updatedQuantity }}
                  </div>
                </td>
              </tr>
            </td>
          </tr>
        </table>
        <table v-else>
          <tr>
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('productionstore.productionorderno') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.productionorderno }}
              </div>
            </td>
          </tr>
        </table>
      </div>
      </div>
    </div>
  </div>
</template>

<script>
import Printd from 'printd';
import { mapState, mapActions, mapGetters } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';
import ShowQuantityModal from '../components/ShowQuantityModal.vue';

export default {
  name: 'AssemblyPlanInputEntry',
  inject: ['theme'],
  data() {
    return {
      isValid: false,
      isValidQrCode: false,
      fetching: false,
      loading: false,
      cardHeight: '52px',
      alert: {
        show: false,
        text: '',
        type: '',
      },
      headers: [{
        text: this.$t('productionOrderNo'),
        value: 'productionorderno',
        sortable: true,
      }, {
        text: this.$t('reservationNo'),
        value: 'reservationnumber',
        sortable: true,
      },
      {
        text: this.$t('batchNo'),
        value: 'batchnumber',
        sortable: true,
      },
      {
        text: this.$t('Type'),
        value: 'materialdescription',
        sortable: true,
      },
      {
        text: this.$t('sapQuantity'),
        value: 'requirementquantity',
        sortable: true,
      },
      {
        text: this.$t('producedQuantity'),
        value: 'producedquantity',
        sortable: true,
      },
      {
        text: this.$t('rejectedQuantity'),
        value: 'rejectedquantity',
        sortable: true,
      },
      {
        text: this.$t('scheduledDate'),
        value: 'scheduleddate',
        sortable: true,
      },
      {
        text: this.$t('actions'),
        value: 'actions',
        sortable: false,
      }],
      generateNewBatch: false,
      submitted: false,
      scanQrCode: '',
      validated: false,
      outputQuantity: 0,
      barcodeData: {},
      componentQuantity: 1,
      materialTypeQuantity: [],
      allPartsData: [],
      listOfAllParts: [],
      assemblyParts: [],
      latestBarcodeData: [],
      scannedCount: 0,
      generatedRecords: [],
      finalBatches: [],
      groupedMaterialDescriptions: [],
      allDisplayRecords: [],
      allGenratedMBData: [],
      allPreviousRecords: [],
      previouPackagingRecords: [],
      tableStyle: `
      .br {
        float: left;
      }
      .table {
        border-collapse: collapse;
        width: 100%;
      }
      .qr {
        float: right;
        padding-right: 15px;
        padding-top: 10px;
      }
      .custom-font-size {
        font-size: 26px;
        letter-spacing: 0.5px;
      }
      .modulestring {
        float: left;
        padding-left: 40px;
        padding-top: 10px;
        font-weight: bold;
        font-size: 26px;
      }`,
    };
  },
  components: {
    ShowQuantityModal,
  },
  async created() {
    this.createdMethod();
  },
  beforeDestroy() {
    this.alert = {
      show: false,
      text: '',
      type: '',
    };
  },
  computed: {
    ...mapGetters('user', ['siteName']),
    ...mapState('helper', ['serverTime']),
    ...mapState('calendar', ['businessTime']),
    ...mapState('helper', ['serverTime', 'selectedOperator']),
    ...mapState('assemblyplaninput', ['machineDetails']),
    id() {
      return this.$route.params.id;
    },
    disableClearBtn() {
      return (!this.scanQrCode)
        || this.submitted;
    },
    selectedProductionOrder() {
      return this.$route.params.selectedItem;
    },
  },
  mounted() {
    this.print = new Printd();
  },
  methods: {
    ...mapActions('helper', ['getServerTime']),
    ...mapActions('calendar', ['getBusinessTime']),
    ...mapActions('assemblyplaninput', ['fetchProductionDetails', 'savePackagingRecord', 'fetchProductionByDetails', 'fetchNextMachine', 'updateRecord', 'updateRecordById', 'createBulkRecords', 'fetchYearDetails', 'fetchMonthDetails', 'fetchLatestBarcode', 'fetchPackingDetails', 'fetchPackingDetailsByBatchcode']),
    async printDataOnSaveModule(barcodeArr, index = 0) {
      if (barcodeArr.length > index) {
        this.latestBarcodeData = [barcodeArr[index]];
        setTimeout(() => {
          this.print.print(document.getElementById('print'), [this.tableStyle]);
        }, 500);
        index += 1;
        setTimeout(() => {
          this.printDataOnSaveModule(barcodeArr, index);
        }, 2000);
      }
    },
    async createdMethod() {
      if (this.selectedProductionOrder) {
        this.validated = false;
        this.submitted = false;
        const records = await this.fetchProductionByDetails({
          productionorderno: this.selectedProductionOrder.productionorderno,
          fgcode: this.selectedProductionOrder.fgcode,
          stagename: this.machineDetails.machinename,
        });
        const { sequence } = this.machineDetails;
        const nextMachine = await this.fetchNextMachine(sequence + 1);
        console.log('nextMachine', nextMachine);
        const previousSingleRecords = await this.fetchPackingDetails({
          productionorderno: this.selectedProductionOrder.productionorderno,
          fgcode: this.selectedProductionOrder.fgcode,
          stagename: nextMachine[0].machinename,
        });
        console.log('previousSingleRecords', previousSingleRecords);
        const previousRecords = await this.fetchPackingDetailsByBatchcode({
          productionorderno: this.selectedProductionOrder.productionorderno,
          fgcode: this.selectedProductionOrder.fgcode,
          stagename: nextMachine[0].machinename,
          batchcode: previousSingleRecords.semifinishedbarcode,
        });
        console.log('previousRecords', previousRecords);
        if (previousRecords && previousRecords.length) {
          this.previouPackagingRecords = previousRecords;
          const allGeneratedMBRecords = [];
          for (let k = 0; k < previousRecords.length; k += 1) {
            const element1 = previousRecords[k];
            const objectData = {
              batchcode: { barcode: element1.semifinishedbarcode },
              materialdescription: element1.materialdescription,
              batchnumber: element1.batchnumber,
              sumScanned: element1.producedquantity,
            };
            allGeneratedMBRecords.push(objectData);
          }
          const uniqueArrayData = {};
          allGeneratedMBRecords.forEach((element) => {
            const {
              batchnumber,
              batchcode,
              sumScanned,
            } = element;
            console.log('element', element);
            const key = `${batchcode.barcode}-${batchnumber}`;
            if (!uniqueArrayData[key]) {
              uniqueArrayData[key] = {
                ...element,
                sumScanned: 0,
                isComplete: false,
              };
            }
            uniqueArrayData[key].sumScanned += sumScanned;
          });
          const uniqueArrayDataList = Object.values(uniqueArrayData);
          console.log('allGeneratedMBRecords', uniqueArrayDataList);
          this.allPreviousRecords = uniqueArrayDataList;
        }
        console.log('records', records);
        if (records && records.length) {
          const uniqueArray = {};
          this.listOfAllParts = records;
          records.forEach((element) => {
            const {
              batchnumber,
              balancequantity,
            } = element;
            console.log('element', element);
            const key = `${batchnumber}`;
            if (!uniqueArray[key]) {
              uniqueArray[key] = {
                ...element,
                sumProduced: 0,
                sumScanned: 0,
                sumConsumed: 0,
                isComplete: false,
              };
            }
            uniqueArray[key].sumProduced += balancequantity;
          });
          const uniqueArrayList = Object.values(uniqueArray);
          console.log('this.listOfAllParts', this.listOfAllParts);
          console.log('uniqueArrayList', uniqueArrayList);
          const minValue = uniqueArrayList.reduce((min, current) => (
            current.sumProduced < min ? current.sumProduced : min
          ), uniqueArrayList[0].sumProduced);
          this.materialTypeQuantity = uniqueArrayList;
          this.outputQuantity = minValue;
        }
      }
      this.fetching = false;
    },
    createBatches() {
      // Calculate the minimum value for each material description
      const materialMinimums = {};
      for (let i = 0; i < this.allPartsData.length; i += 1) {
        const record = this.allPartsData[i];
        const { materialdescription, sumScanned } = record;
        if (!materialMinimums[materialdescription]) {
          materialMinimums[materialdescription] = sumScanned;
        } else {
          materialMinimums[materialdescription] = Math.min(
            materialMinimums[materialdescription],
            sumScanned,
          );
        }
      }
      // Find the minimum value among material descriptions
      const outputQuantity = Math.min(...Object.values(materialMinimums));
      if (Number.isNaN(outputQuantity) || outputQuantity === Infinity || outputQuantity === 0) {
        return;
      }
      const batches = {};
      const processMaterials = [];
      for (let i = 0; i < this.allPartsData.length; i += 1) {
        const record = this.allPartsData[i];
        const { materialdescription, batchnumber, sumScanned } = record;
        if (sumScanned > 0) {
          if (!batches[materialdescription]) {
            batches[materialdescription] = {};
          }
          // const quantityToProduce = Math.min(sumScanned, outputQuantity);
          if (!batches[materialdescription][batchnumber]) {
            batches[materialdescription][batchnumber] = 0;
          }
          if (outputQuantity > 0 && processMaterials.indexOf(materialdescription) === -1) {
            batches[materialdescription][batchnumber] += outputQuantity;
            this.allPartsData[i].sumScanned -= outputQuantity;
            processMaterials.push(materialdescription);
          }
        }
      }
      this.finalBatches.push(batches);

      // Filter out records with sumScanned > 0
      this.allPartsData = this.allPartsData.filter((record) => record.sumScanned > 0);

      // Recursive call to continue creating batches
      if (this.allPartsData.length > 0) {
        this.createBatches();
      } else {
        this.generateRecordsFromFinalBatches();
      }
      // Recursive call to continue creating batches
    },
    async generateRecordsFromFinalBatches() {
      const bomComponentKeys = ['Inner', 'Outer', 'Cage', 'Roller'];
      // Iterate through finalbatches and generate records
      console.log('finalBatches', this.finalBatches);
      const batchKeys = Object.keys(this.finalBatches);
      console.log('batchKeys', batchKeys);
      for (let i = 0; i < batchKeys.length; i += 1) {
        const batchKey = batchKeys[i];
        const batch = this.finalBatches[batchKey];
        // Filter material descriptions based on bomComponentKeys
        const filteredMaterialDescriptions = Object.keys(batch)
          .filter((materialdescription) => bomComponentKeys
            .includes(materialdescription));
        console.log('filteredMaterialDescriptions', filteredMaterialDescriptions);
        // Check if all desired material descriptions are present
        console.log('bomComponentKeys.every((key) => filteredMaterialDescriptions.includes(key))',
          bomComponentKeys.every((key) => filteredMaterialDescriptions.includes(key)));
        if (bomComponentKeys.every((key) => filteredMaterialDescriptions.includes(key))) {
          // Generate records for each material description
          const generatedRecords = filteredMaterialDescriptions.map((materialdescription) => {
            const batchInfo = batch[materialdescription];
            const batchNumbers = Object.keys(batchInfo);
            console.log('ba', batchInfo, batchNumbers);
            console.log('ads', Object.values(batchNumbers));
            // Assuming there's only one batch number per material description
            const batchnumber = batchNumbers[0];
            const sumScanned = batchInfo[batchnumber];
            return {
              materialdescription,
              batchnumber,
              sumScanned,
            };
            // Filter out material descriptions with multiple batch numbers
          }).filter((record) => record !== null); // Remove null records
          // Add generated records to generatedRecords
          this.generatedRecords.push(generatedRecords);
        }
      }
      console.log('this.generatedRecords', this.generatedRecords);
      if (this.generatedRecords && this.generatedRecords.length) {
        const currentyear = new Date().getFullYear();
        const currentmonth = new Date().toLocaleString('en-US', { month: 'short' });
        console.log('month', currentyear, currentmonth);
        const yearDetails = await this.fetchYearDetails(currentyear);
        const monthDetails = await this.fetchMonthDetails(currentmonth);
        const latestBatchCode = await this.fetchLatestBarcode();
        let currentCode = latestBatchCode.latestbatchcode.substring(2, 5);
        const increment = true;
        const allGeneratedMBRecords = [];
        const allDataToPush = [];
        let generateNewBatchCode = false;
        let batchcode = '';
        for (let index = 0; index < this.generatedRecords.length; index += 1) {
          const element = this.generatedRecords[index];
          console.log('data ele', element);
          if (this.materialTypeQuantity && this.materialTypeQuantity.length) {
            console.log('hello', this.materialTypeQuantity);
            const findIndexOfZero = this.materialTypeQuantity.findIndex((obj1) => obj1
              .balancequantity === 0);
            console.log('findIndexOfPackaging', findIndexOfZero);
            if (findIndexOfZero !== -1) {
              generateNewBatchCode = true;
            }
            console.log('generateNewBatchCode', generateNewBatchCode);
            if (generateNewBatchCode) {
              batchcode = this.generateBatchCodes(currentCode, increment);
              currentCode = batchcode;
            } else {
              batchcode = this.previouPackagingRecords[0].semifinishedbarcode;
              currentCode = batchcode;
            }
          } else {
            generateNewBatchCode = true;
            batchcode = this.generateBatchCodes(currentCode, increment);
            currentCode = batchcode;
          }
          for (let k = 0; k < element.length; k += 1) {
            const element1 = element[k];
            console.log('element1', element1);
            const generatedCode = generateNewBatchCode
              ? `${yearDetails.code}${monthDetails.code}${batchcode}` : `${batchcode}`;
            element1.batchcode = { barcode: generatedCode, id: latestBatchCode._id };
            element1.binQuantity = 0;
            element1.quantBinPer = 0;
            element1.updatedQuantity = element1.sumScanned;
            allGeneratedMBRecords.push(element1);
          }
          allDataToPush.push(element[0]);
        }
        this.allDisplayRecords = allDataToPush;
        console.log('allDataToPush', allDataToPush);
        console.log('generatedbatch', this.generatedRecords);
        if (this.allPreviousRecords && this.allPreviousRecords.length) {
          this.allPreviousRecords = [...allGeneratedMBRecords];
          this.allGenratedMBData = allGeneratedMBRecords;
        } else {
          this.allGenratedMBData = allGeneratedMBRecords;
          this.allPreviousRecords = allGeneratedMBRecords;
        }
        console.log('allGeneratedMBRecords', allGeneratedMBRecords);
        this.validated = true;
      }
    },
    generateBatchCodes(currentCode, increment) {
      const code = this.incrementCode(currentCode, increment);
      console.log('code', code);
      return code;
    },
    incrementCode(code, increment) {
      // Convert the code to a number
      let num = parseInt(code, 36);
      // Increment the number
      if (increment) {
        num += 1;
      }
      // If the number exceeds ZZZ, reset to AAA
      if (num > parseInt('ZZZ', 36)) {
        num = parseInt('AAA', 36);
      }
      // Convert the incremented number back to a code
      return num.toString(36).toUpperCase();
    },
    async assignScanCode() {
      const isValidQRCode = this.scanQrCode && this.scanQrCode.length >= 13;
      if (isValidQRCode) {
        if (this.selectedProductionOrder.batchtype === 'SB') {
          this.fetching = true;
          const productionRecords = await this.fetchProductionDetails(this.scanQrCode);
          const indexInArray1 = productionRecords.findIndex((obj1) => this.listOfAllParts
            .some((obj2) => obj1.productionorderno === obj2.productionorderno
            && obj1.fgcode === obj2.fgcode && obj1.materialrecieved === obj2.materialrecieved
            && obj1.semifinishedbarcode === obj2.semifinishedbarcode && obj1.batchnumber
            === obj2.batchnumber));
          console.log('indexInArray1', indexInArray1);
          if (indexInArray1 !== -1) {
            this.isValidQrCode = true;
            this.barcodeData = productionRecords[indexInArray1];
            console.log('this.barcode', this.barcodeData);
          } else {
            this.isValidQrCode = false;
          }
          const time = formatDate(new Date(this.serverTime), 'HH:mm');
          if (this.isValidQrCode) {
            this.alert = {
              show: true,
              text: `${time}: Scanned QR Code ${this.scanQrCode} is valid.`,
              type: 'success',
            };
          } else {
            this.alert = {
              show: true,
              text: `${time}: Scanned QR Code ${this.scanQrCode} is invalid.`,
              type: 'error',
            };
            this.$refs.scanQrCode.focus();
          }
          this.fetching = false;
        } else {
          this.fetching = true;
          const productionRecords = await this.fetchProductionDetails(this.scanQrCode);
          const indexInArray1 = productionRecords.findIndex((obj1) => this.listOfAllParts
            .some((obj2) => obj1.productionorderno === obj2.productionorderno
            && obj1.fgcode === obj2.fgcode && obj1.materialrecieved === obj2.materialrecieved
            && obj1.semifinishedbarcode === obj2.semifinishedbarcode && obj1.batchnumber
            === obj2.batchnumber));
          console.log('indexInArray1', indexInArray1, this.materialTypeQuantity);
          if (indexInArray1 !== 1) {
            const findZeroIndex = this.materialTypeQuantity.findIndex((obj) => obj.balancequantity
              === 0);
            console.log('findZeroIndex', findZeroIndex);
            if (findZeroIndex >= 0) {
              console.log('data', this.materialTypeQuantity[findZeroIndex]);
              if (this.materialTypeQuantity[findZeroIndex].materialdescription
                === productionRecords[indexInArray1].materialdescription) {
                this.isValidQrCode = true;
                this.barcodeData = productionRecords[indexInArray1];
              } else if (this.previouPackagingRecords && this.previouPackagingRecords.length) {
                const findPreviousRecord = this.previouPackagingRecords.findIndex((obj) => obj
                  .productionorderno
                  === productionRecords[indexInArray1].productionorderno && obj.materialdescription
                  === productionRecords[indexInArray1].materialdescription && obj.batchnumber
                  === productionRecords[indexInArray1].batchnumber);
                console.log('findPreviousRecord', findPreviousRecord);
                if (findPreviousRecord >= 0) {
                  this.isValidQrCode = true;
                  this.barcodeData = productionRecords[indexInArray1];
                } else {
                  this.isValidQrCode = false;
                }
              }
            } else if (this.previouPackagingRecords && this.previouPackagingRecords.length) {
              const findPreviousRecord = this.previouPackagingRecords.findIndex((obj) => obj
                .productionorderno
                === productionRecords[indexInArray1].productionorderno && obj.materialdescription
                === productionRecords[indexInArray1].materialdescription && obj.batchnumber
                === productionRecords[indexInArray1].batchnumber);
              console.log('findPreviousRecord', findPreviousRecord);
              if (findPreviousRecord >= 0) {
                this.isValidQrCode = true;
                this.barcodeData = productionRecords[indexInArray1];
              } else {
                this.isValidQrCode = false;
              }
            } else {
              this.isValidQrCode = true;
              this.barcodeData = productionRecords[indexInArray1];
            }
            // if (!this.previouPackagingRecords) {
            //   console.log('hello');
            // }
          }
          const time = formatDate(new Date(this.serverTime), 'HH:mm');
          if (this.isValidQrCode) {
            this.alert = {
              show: true,
              text: `${time}: Scanned QR Code ${this.scanQrCode} is valid.`,
              type: 'success',
            };
          } else {
            this.alert = {
              show: true,
              text: `${time}: Scanned QR Code ${this.scanQrCode} is invalid.`,
              type: 'error',
            };
            this.$refs.scanQrCode.focus();
          }
          this.fetching = false;
        }
      } else {
        this.isValidQrCode = false;
        this.alert.show = false;
      }
    },
    clear() {
      this.scanQrCode = '';
      this.createdMethod();
    },
    openChildPopup() {
      this.$refs.showQuantityRef.openDialog();
    },
    closePopup() {
      this.popupVisible = false;
    },
    async add() {
      this.loading = true;
      if (this.isValidQrCode && this.barcodeData) {
        if (this.selectedProductionOrder.batchtype === 'SB') {
          const materialType = this.barcodeData.materialdescription;
          this.barcodeData.operatorname = this.selectedOperator.operatorname;
          this.barcodeData.operatorcode = this.selectedOperator.operatorcode;
          const findPart = this.listOfAllParts.findIndex((obj) => obj.materialdescription
            === materialType && obj.semifinishedbarcode === this.scanQrCode);
          if (findPart >= 0) {
            this.scannedCount += 1;
            this.listOfAllParts[findPart].scannedcount = this.scannedCount;
          }
          const findMatrialIndex = this.materialTypeQuantity
            .findIndex((obj) => obj.materialdescription
            === materialType && obj.batchnumber === this.barcodeData.batchnumber
            && obj.materialdescription
            === this.barcodeData.materialdescription);
          if (findMatrialIndex >= 0) {
            const sumproducedquantity = this.materialTypeQuantity[findMatrialIndex].sumProduced;
            const time = formatDate(new Date(this.serverTime), 'HH:mm');
            const findMaterialInList = this.assemblyParts.findIndex((obj) => obj.semifinishedbarcode
            === this.barcodeData.semifinishedbarcode && obj.batchnumber
            === this.barcodeData.batchnumber);
            if (findMaterialInList < 0) {
              if (this.barcodeData.balancequantity <= sumproducedquantity) {
                this.materialTypeQuantity[findMatrialIndex].sumProduced
                  -= this.barcodeData.balancequantity;
                this.materialTypeQuantity[findMatrialIndex].sumScanned
                  += this.barcodeData.balancequantity;
                if (this.materialTypeQuantity[findMatrialIndex].sumProduced
                  === 0) {
                  this.materialTypeQuantity[findMatrialIndex].isComplete = true;
                }
                this.deleteRawFields(this.barcodeData);
                this.assemblyParts.push(this.barcodeData);
              } else {
                this.alert = {
                  show: true,
                  text: `${time}: Total available quantity consumed.`,
                  type: 'error',
                };
              }
            } else {
              this.alert = {
                show: true,
                text: `${time}: Scanned QR Code ${this.scanQrCode} is already added.`,
                type: 'error',
              };
            }
          }
          const findCompletedCount = this.materialTypeQuantity.findIndex((obj) => obj.isComplete
            === false);
          if (findCompletedCount >= 0) {
            this.submitted = false;
          } else {
            this.submitted = true;
          }
        } else {
          const bomComponentKeys = ['Inner', 'Outer', 'Cage', 'Roller'];
          const materialType = this.barcodeData.materialdescription;
          this.barcodeData.operatorname = this.selectedOperator.operatorname;
          this.barcodeData.operatorcode = this.selectedOperator.operatorcode;
          const findPart = this.listOfAllParts.findIndex((obj) => obj.materialdescription
            === materialType && obj.semifinishedbarcode === this.scanQrCode);
          if (findPart >= 0) {
            this.scannedCount += 1;
            this.listOfAllParts[findPart].scannedcount = this.scannedCount;
          }
          const findMatrialIndex = this.materialTypeQuantity
            .findIndex((obj) => obj.materialdescription
            === materialType && obj.batchnumber === this.barcodeData.batchnumber
            && obj.materialdescription
            === this.barcodeData.materialdescription);
          if (findMatrialIndex >= 0) {
            const sumproducedquantity = this.materialTypeQuantity[findMatrialIndex].sumProduced;
            const time = formatDate(new Date(this.serverTime), 'HH:mm');
            const findMaterialInList = this.assemblyParts.findIndex((obj) => obj.materialdescription
            === this.barcodeData.materialdescription);
            console.log('findMaterialInList', findMaterialInList);
            if (findMaterialInList < 0) {
              if (this.barcodeData.balancequantity <= sumproducedquantity
                && sumproducedquantity > 0) {
                this.materialTypeQuantity[findMatrialIndex].sumProduced
                  -= this.barcodeData.balancequantity;
                this.materialTypeQuantity[findMatrialIndex].sumScanned
                  += this.barcodeData.balancequantity;
                this.materialTypeQuantity[findMatrialIndex].sumConsumed
                  += this.barcodeData.balancequantity;
                if (this.materialTypeQuantity[findMatrialIndex].sumProduced
                  === 0) {
                  this.materialTypeQuantity[findMatrialIndex].isComplete = true;
                }
                this.deleteRawFields(this.barcodeData);
                this.assemblyParts.push(this.materialTypeQuantity[findMatrialIndex]);
                this.groupedMaterialDescriptions.push(this.barcodeData.materialdescription);
              } else {
                this.alert = {
                  show: true,
                  text: `${time}: Total available quantity consumed.`,
                  type: 'error',
                };
              }
            } else {
              this.alert = {
                show: true,
                text: `${time}: ${this.barcodeData.materialdescription} is already added.`,
                type: 'error',
              };
            }
          }
          // const findCompletedCount = this.materialTypeQuantity.findIndex((obj) => obj.isComplete
          //   === false);
          const allMatched = bomComponentKeys.every((desc) => this.groupedMaterialDescriptions
            .includes(desc));
          console.log('allMatched', allMatched);
          if (allMatched) {
            this.submitted = true;
          } else {
            this.submitted = false;
          }
        }
      }
      this.loading = false;
    },
    async submitData(outQuantity, generatedbarcode, allGeneratedData, batchType, modalDetails) {
      console.log('parts', this.listOfAllParts, outQuantity, generatedbarcode, batchType, modalDetails);
      if (batchType === 'SB') {
        const listOfBarcodeData = [];
        for (let index = 0; index < generatedbarcode.length; index += 1) {
          const element = generatedbarcode[index];
          listOfBarcodeData.push({
            binbarcode: element.barcode,
            productionorderno: this.selectedProductionOrder.productionorderno,
          });
        }
        const { sequence } = this.machineDetails;
        const nextMachines = await this.fetchNextMachine(sequence + 1);
        const payload = {
          linename: this.selectedProductionOrder.linename,
          stagename: nextMachines[0].machinename,
          materialnumber: this.selectedProductionOrder.materialnumber,
          materialdescription: this.selectedProductionOrder.materialdescription,
          plant: this.selectedProductionOrder.plant === null || undefined ? 0
            : this.selectedProductionOrder.plant,
          reservationnumber: this.selectedProductionOrder.reservationnumber,
          scheduleddate: this.selectedProductionOrder.scheduleddate,
          requirementquantity: this.selectedProductionOrder.requirementquantity,
          batchnumber: this.selectedProductionOrder.batchnumber,
          storagelocation: this.selectedProductionOrder.storagelocation,
          productionorderno: this.selectedProductionOrder.productionorderno,
          fgcode: this.selectedProductionOrder.fgcode,
          fgquantity: this.selectedProductionOrder.fgquantity,
          materialrecieved: parseInt(outQuantity, 10),
          producedquantity: parseInt(outQuantity, 10),
          rejectedquantity: 0,
          binbarcode: this.selectedProductionOrder.binbarcode,
          startTime: 0,
          endTime: 0,
          semifinishedbarcode: generatedbarcode[0].barcode,
          planstatus: 'notStarted',
          balancequantity: parseInt(outQuantity, 10),
          assetid: 10,
        };
        const updatebarcodepayload = {
          id: generatedbarcode[0].id,
          payload: {
            latestbatchcode: generatedbarcode[0].barcode,
          },
        };
        console.log('materialtype', this.materialTypeQuantity);
        const remainingQuantity = [];
        this.materialTypeQuantity.forEach((obj) => {
          remainingQuantity.push({
            [obj.materialdescription]: parseInt(outQuantity, 10),
          });
        });
        console.log('remainingQuantity', remainingQuantity);
        const remainingToSubtract = Object.assign(...remainingQuantity, {});
        let currentScancount = 1;
        // Sort the materials by scancount in ascending order
        this.listOfAllParts.sort((a, b) => a.scannedcount - b.scannedcount);
        console.log('remainingToSubtract', remainingToSubtract);
        const updateDataPayload = [];
        for (let index = 0; index < this.listOfAllParts.length; index += 1) {
          const element = this.listOfAllParts[index];
          const description = element.materialdescription;
          element.producedfgquantity += parseInt(outQuantity, 10);
          element.balancefgquantity -= parseInt(outQuantity, 10);
          if (element.scannedcount === currentScancount && remainingToSubtract[description] > 0) {
            if (element.balancequantity >= remainingToSubtract[description]) {
              element.balancequantity -= remainingToSubtract[description];
              element.producedquantity += remainingToSubtract[description];
              remainingToSubtract[description] = 0;
            } else {
              remainingToSubtract[description] -= element.balancequantity;
              element.balancequantity = 0;
            }
            currentScancount += 1;
          }
        }
        for (let index = 0; index < this.listOfAllParts.length; index += 1) {
          const element = this.listOfAllParts[index];
          const updatePayloadObject = {
            id: element._id,
            balancequantity: element.balancequantity,
            producedquantity: element.producedquantity,
            producedfgquantity: element.producedfgquantity,
            balancefgquantity: element.balancefgquantity,
          };
          updateDataPayload.push(updatePayloadObject);
        }
        console.log('payload', payload, updateDataPayload);
        if (payload && updateDataPayload) {
          const createPackageRecord = await this.savePackagingRecord(payload);
          const updateLatestBarcode = await this.updateRecordById(updatebarcodepayload);
          const updateAsemblyRecords = await this.updateRecord(updateDataPayload);
          const time = formatDate(new Date(this.serverTime), 'HH:mm');
          if (createPackageRecord && updateAsemblyRecords && updateLatestBarcode) {
            this.printDataOnSaveModule(listOfBarcodeData);
            this.alert = {
              show: true,
              text: `${time}: Data saved successfully!`,
              type: 'success',
            };
          } else {
            this.alert = {
              show: true,
              text: `${time}: Data submission failed!`,
              type: 'error',
            };
          }
        }
      }
      if (batchType === 'MB') {
        console.log('ALL', allGeneratedData);
        if (allGeneratedData && allGeneratedData.length && modalDetails) {
          const listOfBarcodeData = [];
          const packagingRecords = [];
          const updateDataPayload = [];
          const { sequence } = this.machineDetails;
          const nextMachines = await this.fetchNextMachine(sequence + 1);
          this.listOfAllParts.sort((a, b) => a.scannedcount - b.scannedcount);
          // let currentScancount = 1;
          const sumBalanceQuantity = modalDetails.reduce((accumulator, currentValue) => accumulator
            + currentValue.updatedQuantity, 0);
          for (let index = 0; index < allGeneratedData.length; index += 1) {
            const element = allGeneratedData[index];
            const findModalQuantity = modalDetails.findIndex((obj) => obj.batchcode.barcode
              === element.batchcode.barcode);
            if (findModalQuantity >= 0) {
              const payload = {
                linename: this.selectedProductionOrder.linename,
                stagename: nextMachines[0].machinename,
                materialnumber: this.selectedProductionOrder.materialnumber,
                materialdescription: element.materialdescription,
                plant: this.selectedProductionOrder.plant === null || undefined ? 0
                  : this.selectedProductionOrder.plant,
                reservationnumber: this.selectedProductionOrder.reservationnumber,
                scheduleddate: this.selectedProductionOrder.scheduleddate,
                requirementquantity: this.selectedProductionOrder.requirementquantity,
                batchnumber: element.batchnumber,
                storagelocation: this.selectedProductionOrder.storagelocation,
                productionorderno: this.selectedProductionOrder.productionorderno,
                fgcode: this.selectedProductionOrder.fgcode,
                fgquantity: this.selectedProductionOrder.fgquantity,
                materialrecieved: parseInt(modalDetails[findModalQuantity].sumScanned, 10),
                producedquantity: parseInt(modalDetails[findModalQuantity].updatedQuantity, 10),
                rejectedquantity: 0,
                binbarcode: this.selectedProductionOrder.binbarcode,
                startTime: 0,
                endTime: 0,
                semifinishedbarcode: modalDetails[findModalQuantity].batchcode.barcode,
                planstatus: 'notStarted',
                balancequantity: parseInt(modalDetails[findModalQuantity].sumScanned, 10)
                  - parseInt(modalDetails[findModalQuantity].updatedQuantity, 10),
                assetid: 10,
              };
              packagingRecords.push(payload);
              // const deductedMap = {};
              for (let index1 = 0; index1 < this.listOfAllParts.length; index1 += 1) {
                const element1 = this.listOfAllParts[index1];
                const description = element.materialdescription;
                const batchNumber = element.batchnumber;
                // const combinationKey = `${description}-${batchNumber}`;
                if (element1.materialdescription === description
                  && element1.batchnumber === batchNumber) {
                  const producedQuantity = parseInt(modalDetails[findModalQuantity]
                    .updatedQuantity, 10);
                  element1.balancequantity -= producedQuantity;
                  element1.producedquantity += producedQuantity;
                }
              }
              element.updatedQuantity = parseInt(modalDetails[findModalQuantity]
                .updatedQuantity, 10);
            }
          }
          for (let i = 0; i < modalDetails.length; i += 1) {
            const element = modalDetails[i];
            const noofPallets = parseInt(element.binQuantity, 10);
            for (let index2 = 0; index2 < noofPallets; index2 += 1) {
              listOfBarcodeData.push({
                binbarcode: element.batchcode.barcode,
                productionorderno: this.selectedProductionOrder.productionorderno,
                allgeneratedbatches: allGeneratedData,
              });
            }
          }
          console.log('list of parts', this.listOfAllParts);
          for (let index = 0; index < this.listOfAllParts.length; index += 1) {
            const element = this.listOfAllParts[index];
            console.log('sumbalance', parseInt(sumBalanceQuantity, 10));
            element.balancefgquantity -= parseInt(sumBalanceQuantity, 10);
            element.producedfgquantity += parseInt(sumBalanceQuantity, 10);
            const updatePayloadObject = {
              id: element._id,
              materialdescription: element.materialdescription,
              balancequantity: element.balancequantity,
              producedquantity: element.producedquantity,
              balancefgquantity: element.balancefgquantity,
              producedfgquantity: element.producedfgquantity,
            };
            updateDataPayload.push(updatePayloadObject);
          }
          console.log('modelDetails', modalDetails);
          const lastIndex = modalDetails.length - 1;
          console.log('last', lastIndex);
          const updatebarcodepayload = {
            id: modalDetails[lastIndex].batchcode.id,
            payload: {
              latestbatchcode: modalDetails[lastIndex].batchcode.barcode,
            },
          };
          console.log('packaginrecords', packagingRecords);
          console.log('listofparts', updateDataPayload);
          console.log('updatebarcodepayload', updatebarcodepayload);
          console.log('listOfBarcodeData', listOfBarcodeData);
          this.printDataOnSaveModule(listOfBarcodeData);
          // if (packagingRecords && packagingRecords.length && updatebarcodepayload
          //   && updateDataPayload) {
          //   const createPackageRecord = await this.createBulkRecords(packagingRecords);
          //   const updateLatestBarcode = await this.updateRecordById(updatebarcodepayload);
          //   const updateAsemblyRecords = await this.updateRecord(updateDataPayload);
          //   const time = formatDate(new Date(this.serverTime), 'HH:mm');
          //   if (createPackageRecord && updateAsemblyRecords && updateLatestBarcode) {
          //     this.printDataOnSaveModule(listOfBarcodeData);
          //     this.alert = {
          //       show: true,
          //       text: `${time}: Data saved successfully!`,
          //       type: 'success',
          //     };
          //   } else {
          //     this.alert = {
          //       show: true,
          //       text: `${time}: Data submission failed!`,
          //       type: 'error',
          //     };
          //   }
          // }
        }
      }
    },
    deleteRawFields(data) {
      delete data._id;
      delete data.date;
      delete data.elementName;
      delete data.siteId;
      delete data.year;
      delete data.month;
      delete data.week;
      delete data.day;
      delete data.hour;
      delete data.shiftName;
      delete data.isBreak;
      delete data.breakName;
      delete data.isHoliday;
      delete data.holidayName;
      delete data.shiftHour;
      delete data.displayHour;
      delete data.hourlyBreakTime;
      delete data.hourlyAvailableTime;
      delete data.shiftBreakTime;
      delete data.shiftAvailableTime;
      delete data.elementId;
      delete data.customerId;
      delete data.userId;
      delete data.createdTimestamp;
      delete data.modifiedtimestamp;
      delete data.questions;
      return data;
    },
    async submit() {
      if (this.selectedProductionOrder.batchtype === 'SB') {
        this.openChildPopup();
      } else {
        console.log('this.material', this.materialTypeQuantity, this.assemblyParts);
        this.allPartsData = JSON.parse(JSON.stringify(this.assemblyParts));
        this.createBatches();
      }
    },
    submitAllData() {
      this.openChildPopup();
    },
  },
  watch: {
    alert: {
      immediate: true,
      handler() {
        if (this.alert.show) {
          this.cardHeight = '142px';
        } else {
          this.cardHeight = '52x';
        }
      },
    },
    scanQrCode() {
      this.assignScanCode();
    },
  },
};
</script>
<style>
.scrollable-table {
  height: 260px; /* Adjust the height as needed */
  overflow-y: auto;
}
</style>
