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
      <div v-if="allDisplayRecords.length">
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
                            {{ $t('binBox') }}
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
            <div style="margin-top: -5%;">
              <v-col cols="12">
                <v-row>
                    <v-col cols="5">
                        <div class="title" align="center">
                        Box Quantity
                        </div>
                    </v-col>
                    <v-col cols="7">
                        <v-text-field
                          dense
                          outlined
                          v-model="materialIssuedQuantity"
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
      <div v-if="latestBarcodeData.length" id="print" class="d-none d-print-block">
        <div v-for="(item, index) in latestBarcodeData"
          :key="index">
          <div class="modulestring">
            <table>
              <th></th>
              <tr>
                <td style="width: 150px;">
                  <div class="custom-font-size">
                    <Barcode
                      :value="item.binbarcode"
                      :format="barcodeOptions.format"
                      :lineColor="barcodeOptions.lineColor"
                      :background="barcodeOptions.background"
                      :fontOptions="barcodeOptions.fontOptions"
                      :height="barcodeOptions.height"
                      :fontSize="barcodeOptions.fontSize"
                    >
                    </Barcode>
                  </div>
                </td>
                <td style="width: 150px;">
                  <div class="custom-font-size">
                    <Barcode
                      :value="item.productionorderno"
                      :format="barcodeOptions.format"
                      :lineColor="barcodeOptions.lineColor"
                      :background="barcodeOptions.background"
                      :fontOptions="barcodeOptions.fontOptions"
                      :height="barcodeOptions.height"
                      :fontSize="barcodeOptions.fontSize"
                    >
                    </Barcode>
                  </div>
                </td>
              </tr>
              <tr>
                <td style="width: 150px;">
                  <div class="custom-font-size">
                    <Barcode
                      :value="item.fgcode"
                      :format="barcodeOptions.format"
                      :lineColor="barcodeOptions.lineColor"
                      :background="barcodeOptions.background"
                      :fontOptions="barcodeOptions.fontOptions"
                      :height="barcodeOptions.height"
                      :fontSize="barcodeOptions.fontSize"
                    >
                    </Barcode>
                  </div>
                </td>
                <td style="width: 150px;">
                  <div class="custom-font-size">
                    <Barcode
                      :value="item.producedquantity"
                      :format="barcodeOptions.format"
                      :lineColor="barcodeOptions.lineColor"
                      :background="barcodeOptions.background"
                      :fontOptions="barcodeOptions.fontOptions"
                      :height="barcodeOptions.height"
                      :fontSize="barcodeOptions.fontSize"
                    >
                    </Barcode>
                  </div>
                </td>
              </tr>
              <!-- <tr>
                <td>
                  <div class="custom-font-size">
                    {{ $t('fgquantity') }}
                  </div>
                </td>
                <td style="width: 300px; margin-left: 10px;">
                  <div class="custom-font-size">
                    {{ item.fgquantity }}
                  </div>
                </td>
              </tr> -->
              <tr>
                <td>
                  <tr v-if="item.fgdescription">
                    <td style="width: 300px;">
                      <div class="custom-font-size">
                        <Barcode
                          :value="item.fgdescription"
                          :format="barcodeOptions.format"
                          :lineColor="barcodeOptions.lineColor"
                          :background="barcodeOptions.background"
                          :fontOptions="barcodeOptions.fontOptions"
                          :height="barcodeOptions.height"
                          :fontSize="barcodeOptions.fontSize"
                        >
                        </Barcode>
                      </div>
                    </td>
                  </tr>
                </td>
              </tr>
              <tr v-if="item.currentdate">
                <td style="width: 300px;">
                  <div class="custom-font-size">
                    {{ item.currentdate }}
                  </div>
                </td>
              </tr>
              <!-- <tr v-for="(element, index) in item.allgeneratedbatches" :key="index">
                <td>
                  <tr style="width: 300px;">
                    <td>
                      <div class="custom-font-size">
                        {{ $t('materialDescription') }}
                      </div>
                    </td>
                    <td style="margin-left: 10px;">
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
                    <td style="margin-left: 10px;">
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
                    <td style="margin-left: 10px;">
                      <div class="custom-font-size">
                        {{ element.updatedQuantity }}
                      </div>
                    </td>
                  </tr>
                </td>
              </tr> -->
            </table>
          </div>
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
          <v-btn color="primary"
            :disabled="printed"
            @click="printBox"
          >Print
          </v-btn>
          <v-btn @click="closeDialog">Close</v-btn>
        </v-card-actions>
      </div>
    </v-card>
  </v-dialog>
</template>

<script>
import Printd from 'printd';
import Barcode from 'vue-barcode';
import { mapActions, mapState } from 'vuex';

export default {
  data() {
    return {
      alert: {
        show: false,
        text: '',
        type: '',
      },
      barcodeOptions: {
        format: 'CODE128',
        barWidth: 2,
        barHeight: 100,
        height: 60,
        width: 5,
        fontSize: 25,
        displayValue: true,
        background: '#fff',
        lineColor: '#000',
        fontOptions: 'bold',
      },
      printed: false,
      submitted: false,
      dialogVisible: false,
      availableQuantity: 0,
      balanceQuantity: 0,
      generatedbatchcode: [],
      batchcode: {},
      materialIssuedQuantity: 0,
      packingDetails: {},
      binQuantity: 0,
      outQuantity: 0,
      quantBinPer: 0,
      nextMachines: [],
      allGenratedMBData: [],
      allDisplayRecords: [],
      listOfPallets: [],
      listOfFGCodes: [],
      materialData: [],
      afterMarket: false,
      showMarketDrop: false,
      selectedFGData: {},
      latestBarcodeData: [],
      fgDescription: '',
      printIndex: 0,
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
        padding-left: 20px;
        padding-top: 10px;
        font-weight: bold;
        font-size: 26px;
      }`,
    };
  },
  props: {
    showModal: Boolean,
    selectedProductionData: Object,
    generatedBatchesOfMB: Array,
    desplaybatchrecord: Array,
    allgeneratedbatches: Array,
    outputQuantity: Number,
    showmarketdrop: Boolean,
    aftermarket: Boolean,
    selectefgcode: Object,
    fgdescription: String,
  },
  computed: {
    ...mapState('assemblyplaninput', ['machineDetails']),
    ...mapState('helper', ['serverTime', 'selectedOperator']),
  },
  components: {
    Barcode,
  },
  mounted() {
    this.print = new Printd();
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
    ...mapActions('helper', ['getServerTime']),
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
      this.$emit('quantity-box-selected', this.allGenratedMBData, this.selectedProductionData.batchtype,
        this.allDisplayRecords);
      this.dialogVisible = false;
      // }
    },
    // selectedMarket() {
    //   const findFg = this.materialData.find((obj) => obj.tofgcode
    //     === this.selectedFGCode.toString());
    //   this.selectedFGData = findFg;
    // },
    // listofbins(item, index) {
    //   const start = 1; // Starting number
    //   const end = parseInt(item.binQuantity, 10); // Ending number
    //   const range = [];
    //   for (let i = start; i <= end; i += 1) {
    //     if (end === 1) {
    //       const obj = {
    //         id: i,
    //         materialIssuedQuantity: parseFloat(item.updatedQuantity
    //           !== undefined ? item.updatedQuantity
    //           : item.updatedQuantity, 10),
    //       };
    //       range.push(obj);
    //     } else {
    //       const obj = {
    //         id: i,
    //         materialIssuedQuantity: 0,
    //       };
    //       range.push(obj);
    //     }
    //   }
    //   this.listOfPallets = range;
    //   this.validateBatch(item, index);
    // },
    validateBatch(item, index) {
      if (parseFloat(item.updatedQuantity, 10) > 0) {
        if (parseFloat(item.updatedQuantity, 10) <= parseFloat(item.sumScanned, 10)) {
          const totalmaterialissued = this.listOfPallets.reduce((total, item1) => total
            + parseFloat(item1.materialIssuedQuantity, 10), 0);
          const nonzerovalues = this.listOfPallets.findIndex((obj) => obj.materialIssuedQuantity === 0 || obj.materialIssuedQuantity === '0');
          if (totalmaterialissued === parseFloat(item.updatedQuantity, 10)
           && nonzerovalues < 0) {
            this.allDisplayRecords[index].listOfPallets = this.listOfPallets;
            this.submitted = false;
            this.alert.show = false;
          } else {
            this.submitted = true;
            this.alert = {
              show: true,
              text: `Quantity per pallet is not equal to output quantity
                ${item.updatedQuantity}.`,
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
    async printDataOnSaveModule(showMarketDrop, afterMarket,
      selectedFGData, barcodeArr, index = 0) {
      if (barcodeArr.length > index) {
        // // console.log('barcodeArr', barcodeArr);
        this.latestBarcodeData = [barcodeArr[index]];
        if (showMarketDrop && afterMarket && selectedFGData) {
          this.latestBarcodeData[0].fgcode = selectedFGData.tofgcode;
          this.latestBarcodeData[0].fgdescription = selectedFGData.catelognumber;
        }
        setTimeout(() => {
          this.print.print(document.getElementById('print'), [this.tableStyle]);
        }, 500);
        // index += 1;
        // setTimeout(() => {
        //   this.printDataOnSaveModule(showMarketDrop, afterMarket,
        //     selectedFGData, barcodeArr, index);
        // }, 2000);
      }
    },
    async printBox() {
      await this.getServerTime();
      const listOfBarcodeData = [];
      this.printIndex += 1;
      if (this.printIndex === 0) {
        this.listOfPallets = [...this.listOfPallets];
      } else {
        const obj = {
          id: this.printIndex,
          materialIssuedQuantity: this.materialIssuedQuantity,
        };
        this.listOfPallets.push(obj);
      }
      this.fgDescription = this.fgdescription;
      const currentyear = new Date(this.serverTime).getFullYear();
      const currentMonth = new Date(this.serverTime).getMonth() + 1 < 10
        ? `0${new Date(this.serverTime).getMonth() + 1}` : new Date(this.serverTime).getMonth() + 1;
      const currentdate = new Date(this.serverTime).getDate();
      // // console.log('this.allDisplayRecords', this.allDisplayRecords);
      listOfBarcodeData.push({
        binbarcode: this.allDisplayRecords[0].batchcode.barcode,
        productionorderno: this.selectedProductionData.productionorderno,
        fgcode: this.selectedProductionData.fgcode,
        fgquantity: this.selectedProductionData.fgquantity,
        producedquantity: parseFloat(this.materialIssuedQuantity, 10),
        fgdescription: this.fgDescription,
        currentdate: `${currentdate}-${currentMonth}-${currentyear}`,
      });
      this.printDataOnSaveModule(this.showMarketDrop, this.afterMarket,
        this.selectedFGData, listOfBarcodeData);
    },
    async openDialog() {
      if (Object.keys(this.selectedProductionData).length > 0) {
        if (this.desplaybatchrecord && this.desplaybatchrecord.length) {
          this.allDisplayRecords = JSON.parse(JSON.stringify(this.desplaybatchrecord));
          this.allGenratedMBData = JSON.parse(JSON.stringify(this.allgeneratedbatches));
          this.dialogVisible = true;
          const packingDetails = await this.fetchPackingDetailsByPO({
            productionorderno: this.selectedProductionData.productionorderno,
            fgcode: this.selectedProductionData.fgcode,
          });
          if (packingDetails && packingDetails.length) {
            const packingObj = { ...packingDetails[0] };
            this.packingDetails = packingObj;
            const quantityPerBox = parseFloat(packingObj.boxquantity);
            const result = [];
            const obj = {
              id: 0,
              materialIssuedQuantity: quantityPerBox,
            };
            result.push(obj);
            this.listOfPallets = result;
            this.printIndex = 0;
            this.afterMarket = this.aftermarket;
            this.showMarketDrop = this.showmarketdrop;
            this.selectedFGData = this.selectefgcode;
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
          // if (result > 0) {
          //   this.submitted = false;
          // } else {
          //   this.submitted = true;
          // }
          this.alert.show = false;
        }
        //   const result = this.allDisplayRecords.reduce((accumulator, currentValue) => {
        //     if (parseInt(currentValue.binQuantity, 10) > 0) {
        //       const product = currentValue.listOfPallets.reduce((total, item1) => total
        //       + parseFloat(item1.materialIssuedQuantity, 10), 0);
        //       const nonzerovalues = currentValue.listOfPallets.findIndex((obj) => obj.
        //       materialIssuedQuantity === 0 || obj.materialIssuedQuantity === '0');
        //     if (product === parseFloat(currentValue.updatedQuantity, 10) && nonzerovalues < 0) {
        //         return accumulator + product;
        //       }
        //     }
        //     return 0;
        //   }, 0);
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
    closeDialog() {
    //   this.$emit('close-box-popup', this.dialogVisible);
      this.dialogVisible = false;
      this.clearData();
    },
  },
};
</script>
