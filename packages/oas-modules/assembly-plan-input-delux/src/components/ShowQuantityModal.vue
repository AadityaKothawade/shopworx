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
                            @change="listofbins(item, index)"
                            v-model="item.binQuantity"
                            ></v-text-field>
                        </v-col>
                    </v-row>
                </v-col>
            </v-row>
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
      //   this.$emit('quantity-selected', parseInt(this.outQuantity, 10),
      //  this.generatedbatchcode, null,
      //     this.selectedProductionData.batchtype, null);
      //   this.dialogVisible = false;
      // } else {
      this.$emit('quantity-selected', this.allGenratedMBData, this.selectedProductionData.batchtype,
        this.allDisplayRecords);
      this.dialogVisible = false;
      // }
    },
    listofbins(item, index) {
      console.log('item', item);
      const start = 1; // Starting number
      const end = parseInt(item.binQuantity, 10); // Ending number
      const range = [];
      for (let i = start; i <= end; i += 1) {
        if (end === 1) {
          const obj = {
            id: i,
            materialIssuedQuantity: parseInt(item.updatedQuantity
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
      console.log('iitem', item, index);
      if (parseInt(item.updatedQuantity, 10) > 0 && parseInt(item.binQuantity, 10) > 0) {
        if (parseInt(item.updatedQuantity, 10) <= parseInt(item.sumScanned, 10)) {
          const totalmaterialissued = this.listOfPallets.reduce((total, item1) => total
            + parseInt(item1.materialIssuedQuantity, 10), 0);
          console.log('listOfPallets', this.listOfPallets);
          const nonzerovalues = this.listOfPallets.findIndex((obj) => obj.materialIssuedQuantity === 0 || obj.materialIssuedQuantity === '0');
          console.log('nonzerovalues', nonzerovalues);
          if (totalmaterialissued === parseInt(item.updatedQuantity, 10) && nonzerovalues < 0) {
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
      // console.log('selectedProductionData', this.selectedProductionData);
      if (Object.keys(this.selectedProductionData).length > 0) {
        if (this.desplaybatchrecord && this.desplaybatchrecord.length) {
          // console.log('allDataToPush', this.desplaybatchrecord);
          this.allDisplayRecords = this.desplaybatchrecord;
          // console.log('allgeneratedbatches', this.allgeneratedbatches);
          this.allGenratedMBData = this.allgeneratedbatches;
          this.dialogVisible = true;
          const result = this.allDisplayRecords.reduce((accumulator, currentValue) => {
            if (parseInt(currentValue.binQuantity, 10) > 0) {
              const product = currentValue.listOfPallets.reduce((total, item1) => total
              + parseInt(item1.materialIssuedQuantity, 10), 0);
              const nonzerovalues = currentValue.listOfPallets.findIndex((obj) => obj.materialIssuedQuantity === 0 || obj.materialIssuedQuantity === '0');
              if (product === parseInt(currentValue.updatedQuantity, 10) && nonzerovalues < 0) {
                return accumulator + product;
              }
            }
            return 0;
          }, 0);
          if (result > 0) {
            this.submitted = false;
          } else {
            this.submitted = true;
          }
          this.alert.show = false;
        }
      }
    },
    closeDialog() {
      this.$emit('close-popup', this.dialogVisible);
      this.dialogVisible = false;
    },
  },
};
</script>
