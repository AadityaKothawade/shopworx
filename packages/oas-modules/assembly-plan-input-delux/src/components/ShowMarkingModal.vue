<template>
  <v-dialog v-model="dialogVisible" max-width="500px">
    <v-card>
      <div>
        <div v-for="(item, index) in allDisplayRecords" :key="index">
          <v-card-text class="text-center" >
            <!-- <v-row v-if="showMarketDrop" style="margin-bottom: -10%">
              <v-col cols="5">
                <div class="title" align="center">
                  {{ $t('afterMarket') }}
                </div>
              </v-col>
              <v-col cols="1" style="margin-top: -3%;">
                <v-checkbox
                  v-model="aftermarket"
                >
                </v-checkbox>
              </v-col>
              <v-col v-if="aftermarket" cols="6">
                <v-select
                  dense
                  outlined
                  :items="listOfFGCodes"
                  label="Select FG Code"
                  v-model="selectedFGCode"
                  @change="selectedMarket"
                >
                </v-select>
              </v-col>
            </v-row> -->
            <v-row class="mt-4">
                <v-col cols="12">
                    <v-row>
                        <v-col cols="5">
                            <div class="title" align="center">
                            {{ $t('batchCode') }}
                            </div>
                        </v-col>
                        <v-col cols="7">
                            <div style="font-size: 20px; color: black;" align="center">
                            {{ item.batchcode.barcode }}
                            </div>
                        </v-col>
                    </v-row>
                </v-col>
            </v-row>
            <v-row style="margin-top: -2%;">
                <v-col cols="12">
                    <v-row>
                        <v-col cols="5">
                            <div class="title" align="center">
                            {{ $t('outputQuantity') }}
                            </div>
                        </v-col>
                        <v-col cols="7">
                            <v-text-field
                            dense
                            outlined
                            type="number"
                            min="0"
                            v-model="item.updatedQuantity"
                            @change="validateBatch(item, index)"
                            ref="scanQrCode"
                            ></v-text-field>
                        </v-col>
                    </v-row>
                </v-col>
            </v-row>
            <v-row v-if="submitType === 'sendtomarking'" style="margin-top: -5%">
              <v-col cols="5">
                <div class="title" align="center">
                  {{ $t('markingmachine') }}
                </div>
              </v-col>
              <v-col cols="7">
                <v-select
                  dense
                  outlined
                  :items="listOfMarkMachines"
                  label="Select Marking Machine"
                  v-model="selectedMarkingMachine"
                  @change="selectedMarkMac"
                >
                </v-select>
              </v-col>
            </v-row>
          </v-card-text>
        </div>
      </div>
      <div>
        <v-card-actions v-if="alert.show">
          <v-alert
            text
            border="left"
            outlined
            width="100%"
            :type="alert.type"
            ref="alert"
            style="margin-top: -5%;"
          >
            {{ alert.text }}
          </v-alert>
        </v-card-actions>
        <v-card-actions>
          <v-btn color="primary"
            :disabled="submitted"
            @click="submitQuantity"
          >Submit
          </v-btn>
          <v-btn @click="closeDialog">Close</v-btn>
          <v-btn color="secondary"
            :disabled="completed"
            @click="completeMarking"
          >Complete</v-btn>
        </v-card-actions>
      </div>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapActions, mapState } from 'vuex';

export default {
  data() {
    return {
      alert: {
        show: false,
        text: '',
        type: '',
      },
      submitted: false,
      dialogVisible: false,
      batchcode: {},
      nextMachines: [],
      allGenratedMBData: [],
      allDisplayRecords: [],
      listOfPallets: [],
      listOfFGCodes: [],
      listOfMarkMachines: [],
      materialData: [],
      markingMachineData: [],
      aftermarket: false,
      selectedFGCode: null,
      selectedMarkingMachine: null,
      showMarketDrop: false,
      selectedFGData: {},
      selectedMarkMachine: {},
      completed: false,
      remainingSubmit: false,
    };
  },
  props: {
    showModal: Boolean,
    submitType: String,
    selectedProductionData: Object,
    allgeneratedbatches: Array,
    desplaybatchrecord: Array,
    packagingDetails: Object,
    actualPalletDetails: Object,
    lineMarkingDetails: Array,
  },
  computed: {
    ...mapState('assemblyplaninput', ['machineDetails']),
  },
  // beforeDestroy() {
  //   this.submitted = false;
  // },
  // watch: {
  //   outQuantity() {
  //     this.validForm();
  //   },
  //   binQuantity() {
  //     this.validForm();
  //   },
  //   quantBinPer() {
  //     this.validForm();
  //   },
  // },
  methods: {
    ...mapActions('assemblyplaninput', ['fetchYearDetails', 'fetchMonthDetails', 'fetchNextMachine', 'fetchPackingDetails', 'fetchAssemblyProductionDetails', 'fetchLatestBarcode', 'fetchMaterialtoMaterial', 'fetchBarcodeLocation']),
    submitQuantity() {
      // if (this.selectedProductionData.batchtype === 'SB') {
      //   for (let index = 0; index < this.binQuantity; index += 1) {
      //     this.generatedbatchcode.push(this.batchcode);
      //   }
      //   this.$emit('quantity-selected', parseFloat(this.outQuantity, 10),
      //  this.generatedbatchcode, null,
      //     this.selectedProductionData.batchtype, null);
      //   this.dialogVisible = false;
      // } else {
      this.submitted = true;
      this.$emit('marking-quantity-selected', this.allDisplayRecords, this.showMarketDrop, this.aftermarket, this.selectedFGData, this.allGenratedMBData, this.submitType, this.selectedMarkMachine);
      this.dialogVisible = false;
      // }
    },
    selectedMarket() {
      const findFg = this.materialData.find((obj) => obj.tofgcode
        === this.selectedFGCode.toString());
      this.selectedFGData = findFg;
      // // console.log('findFg', findFg);
    },
    selectedMarkMac() {
      const findMarkMachine = this.markingMachineData.find((obj) => obj.markingmachinename
        === this.selectedMarkingMachine.toString());
      this.selectedMarkMachine = findMarkMachine;
    },
    validateBatch(item) {
      const sumOfQuantity = parseFloat(item.updatedQuantity, 10) + parseFloat(item
        .packagingQuantity);
      // console.log('sumOfQuantity', sumOfQuantity);
      if (parseFloat(item.updatedQuantity, 10) <= parseFloat(item.sumScanned, 10)
        && sumOfQuantity <= parseFloat(item.sumScanned, 10) && !this.remainingSubmit) {
        this.submitted = false;
        this.alert.show = false;
      } else {
        this.submitted = true;
        if (this.remainingSubmit) {
          this.alert = {
            show: true,
            text: `Please complete previous batch as remaining quantity is ${this
              .actualPalletDetails.remainingQuantity}.`,
            type: 'info',
          };
        } else {
          this.alert = {
            show: true,
            text: `Output quantity should be less than or equal to ${item.sumScanned}.`,
            type: 'info',
          };
        }
      }
    },
    clearData() {
      this.allDisplayRecords = [];
      this.allGenratedMBData = [];
      this.generatedbatchcode = [];
      this.submitted = false;
      this.dialogVisible = false;
      this.availableQuantity = 0;
      this.balanceQuantity = 0;
      this.batchcode = {};
      this.listOfPallets = [];
      this.binQuantity = 0;
      this.outQuantity = 0;
      this.quantBinPer = 0;
    },
    async openDialog() {
      if (Object.keys(this.selectedProductionData).length > 0) {
        // console.log('actua', this.actualPalletDetails);
        if (this.desplaybatchrecord && this.desplaybatchrecord.length) {
          // console.log('this.desplaybatchrecord', this.desplaybatchrecord);
          this.allDisplayRecords = this.desplaybatchrecord;
          this.allGenratedMBData = this.allgeneratedbatches;
          this.dialogVisible = true;
          let updateSubmit = false;
          if (parseFloat(this.actualPalletDetails.remainingQuantity) > 0) {
            if (this.packagingDetails && Object.keys(this.packagingDetails).length && this
              .allDisplayRecords[0].batchcode.barcode !== this.packagingDetails.barcode) {
              updateSubmit = true;
            }
          }
          // console.log('this.allDisplayRecords[0]', this.allDisplayRecords[0]);
          const result = this.allDisplayRecords.reduce((accumulator, currentValue) => {
            const sumOfQuantity = parseFloat(currentValue.updatedQuantity, 10)
              + parseFloat(currentValue.packagingQuantity);
            if (parseFloat(currentValue.updatedQuantity, 10)
              <= parseFloat(currentValue.sumScanned, 10) && sumOfQuantity
              <= parseFloat(currentValue.sumScanned, 10)) {
              return parseFloat(currentValue.updatedQuantity, 10);
            }
            return 0;
          }, 0);
          if (result > 0 && !updateSubmit) {
            this.submitted = false;
          } else {
            this.submitted = true;
          }
          if (updateSubmit) {
            this.alert = {
              show: true,
              text: `Please complete previous batch as remaining quantity is ${this
                .actualPalletDetails.remainingQuantity}.`,
              type: 'info',
            };
          } else {
            this.alert.show = false;
          }
          this.remainingSubmit = updateSubmit;
        }
        if (this.lineMarkingDetails && this.lineMarkingDetails.length) {
          const markdetails = [];
          this.markingMachineData = this.lineMarkingDetails;
          this.lineMarkingDetails.forEach((element) => {
            markdetails.push(element.markingmachinename);
          });
          this.selectedMarkingMachine = this.lineMarkingDetails[0].markingmachinename;
          this.selectedMarkMachine = { ...this.lineMarkingDetails[0] };
          this.listOfMarkMachines = markdetails;
        } else {
          this.alert = {
            show: true,
            text: 'Please add marking machines in master data.',
            type: 'info',
          };
        }
        // const materialResponse = await this.fetchMaterialtoMaterial(this.selectedProductionData
        //   .fgcode);
        // if (materialResponse && materialResponse.length) {
        //   this.showMarketDrop = true;
        //   this.materialData = materialResponse;
        //   const listOfData = materialResponse.map((obj) => obj.tofgcode);
        //   this.listOfFGCodes = listOfData;
        // } else {
        //   this.showMarketDrop = false;
        // }
      }
    },
    completeMarking() {
      this.completed = true;
      this.$emit('complete-marking');
      this.dialogVisible = false;
    },
    closeDialog() {
      // this.$emit('close-marking-popup', this.dialogVisible);
      this.dialogVisible = false;
      this.clearData();
    },
  },
  watch: {
    async selectedFGCode() {
      if (this.selectedFGCode !== null) {
        const barcodeLoc = await this.fetchBarcodeLocation();
        const displayRecords = [...this.allDisplayRecords];
        displayRecords.forEach((element) => {
          const replaceChar = element.batchcode.barcode.charAt(2);
          const afterMarketCode = barcodeLoc.aftermarket;
          element.batchcode.barcode = element.batchcode.barcode
            .replace(replaceChar, afterMarketCode);
        });
        this.allDisplayRecords = displayRecords;
      }
    },
    async aftermarket() {
      if (!this.aftermarket) {
        const barcodeLoc = await this.fetchBarcodeLocation();
        const displayRecords = [...this.allDisplayRecords];
        displayRecords.forEach((element) => {
          const replaceChar = element.batchcode.barcode.charAt(2);
          const afterMarketCode = barcodeLoc.code;
          element.batchcode.barcode = element.batchcode.barcode
            .replace(replaceChar, afterMarketCode);
        });
        this.allDisplayRecords = displayRecords;
        this.selectedFGCode = null;
      }
    },
  },
};
</script>
