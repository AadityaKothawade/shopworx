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
                            @change="validateBatch(item, index)"
                            v-model="item.binQuantity"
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
                            v-model="item.quantBinPer"
                            @change="validateBatch(item, index)"
                            ></v-text-field>
                        </v-col>
                    </v-row>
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
    ...mapActions('assemblyplaninput', ['fetchYearDetails', 'fetchMonthDetails', 'fetchNextMachine', 'fetchPackingDetails', 'fetchAssemblyProductionDetails', 'fetchLatestBarcode']),
    submitQuantity() {
      console.log('allGene', this.allGenratedMBData);
      // if (this.selectedProductionData.batchtype === 'SB') {
      //   for (let index = 0; index < this.binQuantity; index += 1) {
      //     this.generatedbatchcode.push(this.batchcode);
      //   }
      //   this.$emit('quantity-selected', parseInt(this.outQuantity, 10), this.generatedbatchcode, null,
      //     this.selectedProductionData.batchtype, null);
      //   this.dialogVisible = false;
      // } else {
      this.$emit('quantity-selected', null, null, this.allGenratedMBData, this.selectedProductionData.batchtype,
        this.allDisplayRecords);
      this.dialogVisible = false;
      // }
    },
    validateBatch(item, index) {
      console.log('iitem', item, index);
      if (parseInt(item.updatedQuantity, 10) > 0 && parseInt(item.binQuantity, 10) > 0
        && parseInt(item.quantBinPer, 10) > 0) {
        if (parseInt(item.updatedQuantity, 10) <= parseInt(item.sumScanned, 10)) {
          const calculatequantity = parseInt(item.binQuantity, 10)
            * parseInt(item.quantBinPer, 10);
          if (calculatequantity === parseInt(item.updatedQuantity, 10)) {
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
      this.allgeneratedbatches = [];
      this.generatedbatchcode = [];
      this.submitted = false;
      this.dialogVisible = false;
      this.availableQuantity = 0;
      this.balanceQuantity = 0;
      this.batchcode = {};
      this.binQuantity = 0;
      this.outQuantity = 0;
      this.quantBinPer = 0;
    },
    async openDialog() {
      // console.log('selectedProductionData', this.selectedProductionData);
      if (Object.keys(this.selectedProductionData).length > 0) {
        // if (this.selectedProductionData.batchtype === 'SB') {
        //   const currentyear = new Date().getFullYear();
        //   const currentmonth = new Date().toLocaleString('en-US', { month: 'short' });
        //   // console.log('month', currentyear, currentmonth);
        //   const yearDetails = await this.fetchYearDetails(currentyear);
        //   const monthDetails = await this.fetchMonthDetails(currentmonth);
        //   let currentCode = '';
        //   let increment = false;
        //   const { sequence } = this.machineDetails;
        //   const nextMachine = await this.fetchNextMachine(sequence + 1);
        //   // console.log('nextMachine', nextMachine);
        //   this.nextMachines = nextMachine;
        //   const getPreviousPackageRecords = await this.fetchPackingDetails({
        //     productionorderno: this.selectedProductionData.productionorderno,
        //     fgcode: this.selectedProductionData.fgcode,
        //     stagename: nextMachine[0].machinename,
        //   });
        //   // console.log('getPreviousPackageRecords', getPreviousPackageRecords);
        //   if (getPreviousPackageRecords && Object.keys(getPreviousPackageRecords).length) {
        //     currentCode = getPreviousPackageRecords.semifinishedbarcode.substr(2, 5);
        //     increment = false;
        //     const batchcode = this.generateBatchCodes(currentCode, increment);
        //     const generatedCode = `${yearDetails.code}${monthDetails.code}${batchcode}`;
        //     this.batchcode = { barcode: generatedCode, id: null, update: false };
        //   } else {
        //     const latestBatchCode = await this.fetchLatestBarcode();
        //     currentCode = latestBatchCode.latestbatchcode.substring(2, 5);
        //     increment = true;
        //     const batchcode = this.generateBatchCodes(currentCode, increment);
        //     const generatedCode = `${yearDetails.code}${monthDetails.code}${batchcode}`;
        //     this.batchcode = { barcode: generatedCode, id: latestBatchCode._id, update: true };
        //   }
        //   // console.log('year', yearDetails, monthDetails, this.generatedbatchcode);
        //   this.outQuantity = parseInt(this.outputQuantity, 10);
        //   this.dialogVisible = true;
        //   this.submitted = true;
        //   this.alert.show = false;
        // }
        // if (this.selectedProductionData.batchtype === 'MB') {
        if (this.desplaybatchrecord && this.desplaybatchrecord.length) {
          // console.log('allDataToPush', this.desplaybatchrecord);
          this.allDisplayRecords = this.desplaybatchrecord;
          // console.log('allgeneratedbatches', this.allgeneratedbatches);
          this.allGenratedMBData = this.allgeneratedbatches;
          this.dialogVisible = true;
          this.submitted = false;
          this.alert.show = false;
        }
        // }
      }
    },
    // generateBatchCodes(currentCode, increment) {
    //   const code = this.incrementCode(currentCode, increment);
    //   console.log('code', code);
    //   return code;
    // },
    // incrementCode(code, increment) {
    //   // Convert the code to a number
    //   let num = parseInt(code, 36);
    //   // Increment the number
    //   if (increment) {
    //     num += 1;
    //   }
    //   // If the number exceeds ZZZ, reset to AAA
    //   if (num > parseInt('ZZZ', 36)) {
    //     num = parseInt('AAA', 36);
    //   }
    //   // Convert the incremented number back to a code
    //   return num.toString(36).toUpperCase();
    // },
    closeDialog() {
      this.$emit('close-popup', this.dialogVisible);
      this.dialogVisible = false;
    },
    // validForm() {
    //   if (this.selectedProductionData.batchtype === 'SB') {
    //     if (parseInt(this.outQuantity, 10) > 0 && parseInt(this.binQuantity, 10) > 0
    //       && parseInt(this.quantBinPer, 10) > 0) {
    //       if (parseInt(this.outQuantity, 10) <= parseInt(this.outputQuantity, 10)) {
    //         const calculatequantity = parseInt(this.binQuantity, 10)
    //           * parseInt(this.quantBinPer, 10);
    //         // console.log('calculatequantity', calculatequantity, parseInt(this.outQuantity, 10));
    //         if (calculatequantity === parseInt(this.outQuantity, 10)) {
    //           this.submitted = false;
    //           this.alert.show = false;
    //         } else {
    //           this.submitted = true;
    //           this.alert = {
    //             show: true,
    //             text: `Quantity per pallet is not equal to output quantity ${this.outQuantity}.`,
    //             type: 'info',
    //           };
    //         }
    //       } else {
    //         this.submitted = true;
    //         this.alert = {
    //           show: true,
    //           text: `Output quantity should be less than or equal to ${this.outputQuantity}.`,
    //           type: 'info',
    //         };
    //       }
    //     } else {
    //       this.submitted = true;
    //     }
    //   }
    // },
  },
};
</script>
