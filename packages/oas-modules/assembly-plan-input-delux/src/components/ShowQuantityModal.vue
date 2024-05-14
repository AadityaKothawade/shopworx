<template>
  <v-dialog v-model="dialogVisible" max-width="500px">
    <v-card>
      <!-- <div v-if="selectedProductionData && selectedProductionData.batchtype === 'SB'">
        <v-card-text class="text-center" >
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
                          {{ batchcode.barcode }}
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
                          v-model="outQuantity"
                          ref="scanQrCode"
                          ></v-text-field>
                      </v-col>
                  </v-row>
              </v-col>
          </v-row>
          <v-row style="margin-top: -5%;">
              <v-col cols="12">
                  <v-row>
                      <v-col cols="5">
                          <div class="title" align="center">
                          {{ $t('binPallets') }}
                          </div>
                      </v-col>
                      <v-col cols="7">
                          <v-text-field
                          dense
                          outlined
                          type="number"
                          min="0"
                          v-model="binQuantity"
                          ></v-text-field>
                      </v-col>
                  </v-row>
              </v-col>
          </v-row>
          <v-row style="margin-top: -5%;">
              <v-col cols="12">
                  <v-row>
                      <v-col cols="5">
                          <div class="title" align="center">
                          {{ $t('quantBinPer') }}
                          </div>
                      </v-col>
                      <v-col cols="7">
                          <v-text-field
                          dense
                          outlined
                          type="number"
                          min="0"
                          v-model="quantBinPer"
                          ></v-text-field>
                      </v-col>
                  </v-row>
              </v-col>
          </v-row>
        </v-card-text>
      </div> -->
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
            <v-row class="mt-2">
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
            <!-- <v-row style="margin-top: -5%;">
                <v-col cols="12">
                    <v-row>
                        <v-col cols="5">
                            <div class="title" align="center">
                            {{ $t('binPallets') }}
                            </div>
                        </v-col>
                        <v-col cols="7">
                            <v-text-field
                            dense
                            outlined
                            type="number"
                            min="0"
                            @change="listofbins(item, index)"
                            v-model="item.binQuantity"
                            ></v-text-field>
                        </v-col>
                    </v-row>
                </v-col>
            </v-row> -->
            <div style="margin-top: -5%;" v-for="(item1,index1) in listOfPallets" :key="index1">
              <v-col cols="12">
                <v-row>
                    <v-col cols="5">
                        <div class="title" align="center">
                        Pallet No {{index1 === 0 ? index1+1 : index1+1}}
                        </div>
                    </v-col>
                    <v-col cols="7">
                        <v-text-field
                          dense
                          outlined
                          v-model="item1.materialIssuedQuantity"
                          type="number"
                          min="1"
                          @change="validateBatch(item, index)"
                        >
                        </v-text-field>
                    </v-col>
                </v-row>
              </v-col>
            </div>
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
      availableQuantity: 0,
      balanceQuantity: 0,
      generatedbatchcode: [],
      batchcode: {},
      binQuantity: 0,
      outQuantity: 0,
      quantBinPer: 0,
      nextMachines: [],
      allGenratedMBData: [],
      allDisplayRecords: [],
      listOfPallets: [],
      listOfFGCodes: [],
      materialData: [],
      aftermarket: false,
      selectedFGCode: null,
      showMarketDrop: false,
      selectedFGData: {},
    };
  },
  props: {
    showModal: Boolean,
    selectedProductionData: Object,
    generatedBatchesOfMB: Array,
    desplaybatchrecord: Array,
    allgeneratedbatches: Array,
    outputQuantity: Number,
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
    ...mapActions('assemblyplaninput', ['fetchYearDetails', 'fetchMonthDetails', 'fetchNextMachine', 'fetchPackingDetails', 'fetchAssemblyProductionDetails', 'fetchLatestBarcode', 'fetchMaterialtoMaterial', 'fetchBarcodeLocation', 'fetchPackingDetailsByPO']),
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
      this.$emit('quantity-selected', this.allGenratedMBData, this.selectedProductionData.batchtype,
        this.allDisplayRecords);
      this.dialogVisible = false;
      // }
    },
    selectedMarket() {
      const findFg = this.materialData.find((obj) => obj.tofgcode
        === this.selectedFGCode.toString());
      this.selectedFGData = findFg;
    },
    listofbins(item, index) {
      const start = 1; // Starting number
      const end = parseInt(item.binQuantity, 10); // Ending number
      const range = [];
      for (let i = start; i <= end; i += 1) {
        if (end === 1) {
          const obj = {
            id: i,
            materialIssuedQuantity: parseFloat(item.updatedQuantity
              !== undefined ? item.updatedQuantity
              : item.updatedQuantity, 10),
          };
          range.push(obj);
        } else {
          const obj = {
            id: i,
            materialIssuedQuantity: 0,
          };
          range.push(obj);
        }
      }
      this.listOfPallets = range;
      this.validateBatch(item, index);
    },
    validateBatch(item, index) {
      if (parseFloat(item.updatedQuantity, 10) > 0 && parseInt(item.binQuantity, 10) > 0) {
        if (parseFloat(item.updatedQuantity, 10) <= parseFloat(item.sumScanned, 10)) {
          const totalmaterialissued = this.listOfPallets.reduce((total, item1) => total
            + parseFloat(item1.materialIssuedQuantity, 10), 0);
          const nonzerovalues = this.listOfPallets.findIndex((obj) => obj.materialIssuedQuantity === 0 || obj.materialIssuedQuantity === '0');
          if (totalmaterialissued === parseFloat(item.updatedQuantity, 10) && nonzerovalues < 0) {
            this.allDisplayRecords[index].listOfPallets = this.listOfPallets;
            this.submitted = false;
            this.alert.show = false;
          } else {
            this.submitted = true;
            this.alert = {
              show: true,
              text: `Quantity per pallet is not equal to output quantity ${item.updatedQuantity}.`,
              type: 'info',
            };
          }
        } else {
          this.submitted = true;
          this.alert = {
            show: true,
            text: `Output quantity should be less than or equal to ${item.sumScanned}.`,
            type: 'info',
          };
        }
      } else {
        this.submitted = true;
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
        if (this.desplaybatchrecord && this.desplaybatchrecord.length) {
          // // console.log('this.desplaybatchrecord', this.desplaybatchrecord);
          // // console.log('this.allgeneratedbatches', this.allgeneratedbatches);
          this.allDisplayRecords = this.desplaybatchrecord;
          this.allGenratedMBData = this.allgeneratedbatches;
          this.allDisplayRecords.forEach((ele) => {
            if (ele.binQuantity > 0) {
              ele.binQuantity = 0;
            }
          });
          this.dialogVisible = true;
          const packingDetails = await this.fetchPackingDetailsByPO({
            productionorderno: this.selectedProductionData.productionorderno,
            fgcode: this.selectedProductionData.fgcode,
          });
          if (packingDetails && packingDetails.length) {
            const packingObj = { ...packingDetails[0] };
            this.packingDetails = packingObj;
            const totalQuantity = parseFloat(this.allDisplayRecords[0].updatedQuantity);
            const quantityPerBox = parseFloat(packingObj.palletquantity);
            const boxes = this.createPallets(totalQuantity, quantityPerBox);
            const result = [];
            if (boxes && boxes.length) {
              boxes.forEach((element, i) => {
                const obj = {
                  id: i,
                  materialIssuedQuantity: element,
                };
                result.push(obj);
              });
            }
            this.listOfPallets = result;
            this.allDisplayRecords[0].listOfPallets = this.listOfPallets;
            this.submitted = false;
          } else {
            this.alert = {
              show: true,
              text: 'Packing Details Not Found for this production order no',
              type: 'info',
            };
            this.submitted = true;
          }
          // const result = this.allDisplayRecords.reduce((accumulator, currentValue) => {
          //   if (parseInt(currentValue.binQuantity, 10) > 0) {
          //     const product = currentValue.listOfPallets.reduce((total, item1) => total
          //     + parseFloat(item1.materialIssuedQuantity, 10), 0);
          //     const nonzerovalues = currentValue.listOfPallets.findIndex((obj) => obj
          // .materialIssuedQuantity === 0 || obj.materialIssuedQuantity === '0');
          //  if (product === parseFloat(currentValue.updatedQuantity, 10) && nonzerovalues < 0) {
          //       return accumulator + product;
          //     }
          //   }
          //   return 0;
          // }, 0);
          // if (result > 0) {
          //   this.submitted = false;
          // } else {
          //   this.submitted = true;
          // }
          // this.alert.show = false;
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
    createPallets(totalQuantity, quantityPerBox) {
      const Pallets = [];
      let remainingQuantity = totalQuantity;
      const numPallets = Math.floor(totalQuantity / quantityPerBox);
      for (let i = 0; i < numPallets; i += 1) {
        Pallets.push(quantityPerBox);
        remainingQuantity -= quantityPerBox;
      }
      if (remainingQuantity > 0) {
        Pallets.push(remainingQuantity);
      }
      return Pallets;
    },
    closeDialog() {
      this.$emit('close-popup', this.dialogVisible);
      this.dialogVisible = false;
    },
  },
};
</script>
