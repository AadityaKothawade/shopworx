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
        if (this.desplaybatchrecord && this.desplaybatchrecord.length) {
          // console.log('allDataToPush', this.desplaybatchrecord);
          this.allDisplayRecords = this.desplaybatchrecord;
          // console.log('allgeneratedbatches', this.allgeneratedbatches);
          this.allGenratedMBData = this.allgeneratedbatches;
          this.dialogVisible = true;
          const result = this.allDisplayRecords.reduce((accumulator, currentValue) => {
            const product = parseInt(currentValue.binQuantity, 10)
              * parseInt(currentValue.quantBinPer, 10);
            if (product === parseInt(currentValue.updatedQuantity, 10)) {
              return accumulator + product;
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
