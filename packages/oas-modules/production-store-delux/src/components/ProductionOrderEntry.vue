<template>
  <div>
    <v-card style="height:100%">
      <v-card-text class="px-0" :style="`height: calc(100% - ${cardHeight});`">
        <v-row>
          <v-col cols="8">
            <v-form ref="form">
              <v-row>
                <v-col cols="12">
                  <v-row>
                    <v-col cols="5">
                      <div class="title" align="center">
                        {{ $t('productionorder') }}
                      </div>
                    </v-col>
                    <v-col cols="5">
                      <v-text-field
                        dense
                        outlined
                        v-model="productionorder"
                        ref="productInput"
                      ></v-text-field>
                    </v-col>
                  </v-row>
                  <v-row style="margin-top: -3%;">
                    <v-col cols="5">
                      <div class="title" align="center">
                        {{ $t('noofbins') }}
                      </div>
                    </v-col>
                    <v-col cols="5">
                      <v-text-field
                        dense
                        outlined
                        type="number"
                        v-model="noofbins"
                        min="1"
                        max="999"
                      ></v-text-field>
                    </v-col>
                  </v-row>
                  <v-row style="margin-top: -3%;">
                    <v-col cols="5">
                      <div class="title" align="center">
                        {{ $t('assembly') }}
                      </div>
                    </v-col>
                    <v-col cols="5" style="margin-top: -1.7%;">
                      <v-checkbox
                        v-model = "assemblyFor"
                      >
                      </v-checkbox>
                    </v-col>
                  </v-row>
                </v-col>
              </v-row>
              <v-row style="margin-top: -2%;">
                <v-col cols="5">
                  <v-btn
                    block
                    depressed
                    @click="clear"
                    :disabled="loading"
                  >
                    Clear
                  </v-btn>
                </v-col>
                <v-col cols="5">
                  <v-btn
                    block
                    depressed
                    class="primary"
                    @click="submit"
                    :loading="loading"
                    :disabled="submitted || !isValidData"
                  >
                    Submit
                  </v-btn>
                </v-col>
                <v-col cols="12">
                  <v-card-actions v-if="alert.show">
                    <v-alert
                      text
                      border="left"
                      outlined
                      width="100%"
                      :type="alert.type"
                      ref="alert"
                    >
                      {{ alert.text }}
                    </v-alert>
                  </v-card-actions>
                </v-col>
              </v-row>
            </v-form>
          </v-col>
          <v-col
            v-if="selectedProductionOrder && Object.keys(selectedProductionOrder).length"
            cols="4">
            <v-card
              flat
              dark
              :class="theme.isDark ? 'secondary' : 'primary'"
            >
              <v-card-title> Store Details </v-card-title>
              <v-card-text>
                <div class="mb-1">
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
                  <v-row>
                    <v-col col="1">
                      <span>Batch No</span>
                    </v-col>
                    <v-col col="6">
                      <v-chip small label class="float-left transparent" style="font-size:18px">
                        {{ selectedProductionOrder.batchnumber }}
                      </v-chip>
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col col="1">
                      <span>Material No</span>
                    </v-col>
                    <v-col col="6">
                      <v-chip small label class="float-left transparent" style="font-size:18px">
                        {{ selectedProductionOrder.materialnumber }}
                      </v-chip>
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col col="1">
                      <span>Material Description</span>
                    </v-col>
                    <v-col col="6">
                      <v-chip small label class="float-left transparent" style="font-size:18px">
                        {{ selectedProductionOrder.materialdescription }}
                      </v-chip>
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col col="1">
                      <span>Total Quantity</span>
                    </v-col>
                    <v-col col="6">
                      <v-chip small label class="float-left transparent" style="font-size:18px">
                        {{ selectedProductionOrder.requirementquantity }}
                      </v-chip>
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col col="1">
                      <span>Scheduled Date</span>
                    </v-col>
                    <v-col col="6">
                      <v-chip small label class="float-left transparent" style="font-size:18px">
                        {{ selectedProductionOrder.scheduleddate }}
                      </v-chip>
                    </v-col>
                  </v-row>
                </div>
                <div v-if="submitted" class="mb-1">
                  <v-row>
                    <v-col col="1">
                      <span>Generated QR Codes</span>
                    </v-col>
                    <v-col col="2">
                      <ul>
                        <li style="font-size:18px; list-style-type: none;"
                          v-for="(item, index) in listOfBarcodes"
                          :key="index">
                          {{ item }}
                        </li>
                      </ul>
                    </v-col>
                  </v-row>
                </div>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
    <v-card class="mt-1">
      <v-card-text>
        <v-row>
          <v-col cols="2">
            <v-menu v-model="menu" :close-on-content-click="false" offset-y>
              <template v-slot:activator="{ on }">
                <v-text-field v-model="dateRangeText" v-on="on" label="Select Dates"
                  readonly></v-text-field>
              </template>
              <v-card>
                <v-card-text>
                  <v-row>
                    <v-col cols="6">
                      <v-date-picker v-model="startDate"></v-date-picker>
                    </v-col>
                    <v-col cols="6">
                      <v-date-picker v-model="endDate" @input="menu = false"></v-date-picker>
                    </v-col>
                  </v-row>
                </v-card-text>
              </v-card>
            </v-menu>
          </v-col>
        </v-row>
      </v-card-text>
      <v-card-text v-if="sapproductionorderdata.length">
        <v-data-table
          :items="sapproductionorderdata"
          :headers="headers"
          disable-pagination
          hide-default-footer
          fixed-header
          class="scrollable-table"
          :item-class="itemRowBackground"
        >
          <!-- eslint-disable-next-line -->
          <template #item.actions="{ index }">
            <v-btn
              small
              class="primary"
              @click="selectRow(index)"
            >
              <v-icon left small>mdi-plus</v-icon>
              {{ $t('release') }}
            </v-btn>
          </template>
          <template #item.planstatus="{ item }">
            <v-card-text>
              <span>{{item.planstatus === "notStarted" ? "Not Started" : ""}}</span>
              <span>{{item.planstatus === "inProgress" ? "In Progress" : ""}}</span>
              <span>{{item.planstatus === "complete" ? "Complete" : ""}}</span>
            </v-card-text>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
    <show-quantity-modal
      :selectedProductionData="selectedProductionOrder"
      @quantity-selected="onQuantitySelected"
      :binQuantity="parseInt(noofbins, 10)"
      ref="showQuantityRef"
      @close-popup="closePopup"
    />
    <div id="print" class="d-none d-print-block">
      <div v-for="(item, index) in latestBarcodeData"
      :key="index">
      <div class="qr">
        <qr-code :text="item.binbarcode" :size=80 ></qr-code>
      </div>
      <div class="modulestring">
        <div>{{ item.modulestring }}  <br/>
        </div>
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
  name: 'ProductionOrderEntry',
  inject: ['theme'],
  data() {
    return {
      fetching: false,
      isValidData: false,
      loading: false,
      cardHeight: '52px',
      alert: {
        show: false,
        text: '',
        type: '',
      },
      sapproductionorderdata: [],
      sapproductionorder: [],
      submitted: false,
      productionorder: '',
      noofbins: 0,
      assemblyFor: false,
      startDate: null,
      endDate: null,
      menu: false,
      menu2: false,
      listOfBarcodes: [],
      latestBarcodeData: [],
      dates: [],
      headers: [
        {
          text: 'Production Order No',
          value: 'productionorderno',
          sortable: false,
          width: '15%',
        },
        {
          text: 'Reservation No',
          value: 'reservationnumber',
          sortable: false,
          width: '15%',
        },
        {
          text: 'Batch No',
          value: 'batchnumber',
          sortable: false,
          width: '15%',
        },
        {
          text: 'Material No',
          value: 'materialnumber',
          sortable: false,
          width: '15%',
        },
        {
          text: 'Material Description',
          value: 'materialdescription',
          sortable: false,
          width: '15%',
        },
        {
          text: 'Total Quantity',
          value: 'requirementquantity',
          sortable: false,
          width: '15%',
        },
        {
          text: 'Dispatched Quantity',
          value: 'totaldispatchedquantity',
          sortable: false,
          width: '15%',
        },
        {
          text: 'Scheduled Date',
          value: 'scheduleddate',
          sortable: false,
          width: '15%',
        },
        {
          text: 'Total Bins',
          value: 'totalbins',
          sortable: false,
          width: '15%',
        },
        {
          text: 'Status',
          value: 'planstatus',
          sortable: false,
          width: '15%',
        },
        {
          text: '',
          value: 'actions',
          sortable: false,
        },
      ],
      selectedProductionOrder: {},
      popupVisible: false,
      selectedQuantity: null,
      tableStyle: `
      .br {
        float: left;
      }
      .qr {
        float: left;
        padding-left: 10px;
        padding-top: 10px;
      }
      .modulestring {
        float: left;
        padding-left: 20px;
        padding-top: 20px;
        font-weight: bold;
        font-size: 26px;
      }`,
    };
  },
  components: {
    ShowQuantityModal,
  },
  async created() {
    const machineDetails = JSON.parse(localStorage.getItem('selectedMachineDetails'));
    if (machineDetails.machinename === 'Store') {
      await this.fetchMachine();
      await this.fetchPlans();
      const sapproductionorderlist = await this.getSAPProductionOrder();
      if (sapproductionorderlist) {
        this.sapproductionorderdata = sapproductionorderlist;
        this.sapproductionorder = sapproductionorderlist;
      }
      this.fetching = false;
    }
  },
  beforeDestroy() {
    this.alert = {
      show: false,
      text: '',
      type: '',
    };
  },
  mounted() {
    this.print = new Printd();
  },
  computed: {
    ...mapGetters('user', ['siteName']),
    ...mapState('helper', ['serverTime']),
    ...mapState('calendar', ['businessTime']),
    id() {
      return this.$route.params.id;
    },
    disableClearBtn() {
      return (!this.serialNumber)
        || this.submitted;
    },
    dateRangeText() {
      if (this.startDate && this.endDate) {
        return `${this.formattedDate(this.startDate)} - ${this.formattedDate(this.endDate)}`;
      }
      return 'Select Date Range';
    },
  },
  methods: {
    ...mapActions('helper', ['getServerTime']),
    ...mapActions('calendar', ['getBusinessTime']),
    ...mapActions('productionstore', ['createProductionOrder', 'getSAPProductionOrder', 'getSAPProductionOrderFilterd', 'updateSapRecord', 'fetchPlans', 'fetchMachine']),
    async onQuantitySelected(binsValues) {
      this.loading = true;
      console.log('bins', binsValues);
      if (this.productionorder && this.noofbins) {
        const today = new Date();
        const yyyy = today.getFullYear();
        let mm = today.getMonth() + 1; // Months start at 0!
        let dd = today.getDate();
        if (dd < 10) {
          dd = String(dd).padStart(2, '0');
        }
        if (mm < 10) {
          mm = String(mm).padStart(2, '0');
        }
        const formattedToday = yyyy.toString() + mm.toString() + dd.toString();
        const listOfBarcodes = [];
        const payload = [];
        const listOfBarcodeData = [];
        let issueQuantity = 0;
        // eslint-disable-next-line
        for (let i = 0; i <= binsValues.length; i++) {
          const element = binsValues[i];
          if (element !== undefined) {
            const startNumber = i === 0 ? i + 1 : i + 1;
            const threeDigitNumber = startNumber.toString().padStart(3, '0');
            const barcode = `${formattedToday}${threeDigitNumber}_${element.materialIssuedQuantity}`;
            const machineDetails = JSON.parse(localStorage.getItem('selectedMachineDetails'));
            listOfBarcodes.push(barcode);
            listOfBarcodeData.push({ binbarcode: barcode, modulestring: `Scan QR For Bin ${startNumber}` });
            issueQuantity += parseInt(element.materialIssuedQuantity, 10);
            if (this.assemblyFor) {
              const semiFinishedBarcode = `AS${formattedToday}${threeDigitNumber}_${element.materialIssuedQuantity}`;
              payload.push({
                linename: machineDetails.linename,
                stagename: 'Assembly',
                sequence: '1',
                plant: this.selectedProductionOrder.plant === null || undefined ? 0
                  : this.selectedProductionOrder.plant,
                materialnumber: this.selectedProductionOrder.materialnumber,
                productionorderno: this.selectedProductionOrder.productionorderno,
                batchnumber: this.selectedProductionOrder.batchnumber,
                requirementquantity: this.selectedProductionOrder.requirementquantity,
                fgcode: this.selectedProductionOrder.fgcode,
                fgquantity: this.selectedProductionOrder.fgquantity,
                balancequantity: 0,
                reservationnumber: this.selectedProductionOrder.reservationnumber,
                scheduleddate: this.selectedProductionOrder.scheduleddate,
                materialdescription: this.selectedProductionOrder.materialdescription,
                materialreceived: parseInt(element.materialIssuedQuantity, 10),
                planstatus: 'complete',
                producedquantity: parseInt(element.materialIssuedQuantity, 10),
                rejectedquantity: 0,
                storagelocation: this.selectedProductionOrder.storagelocation,
                assetid: 0,
                binbarcode: barcode,
                semifinishedbarcode: semiFinishedBarcode,
              });
            } else {
              payload.push({
                linename: machineDetails.linename,
                stagename: machineDetails.machinename,
                sequence: '1',
                plant: this.selectedProductionOrder.plant,
                materialnumber: this.selectedProductionOrder.materialnumber,
                productionorderno: this.selectedProductionOrder.productionorderno,
                batchnumber: this.selectedProductionOrder.batchnumber,
                requirementquantity: this.selectedProductionOrder.requirementquantity,
                dispatchedquantity: parseInt(element.materialIssuedQuantity, 10),
                fgcode: this.selectedProductionOrder.fgcode,
                fgquantity: this.selectedProductionOrder.fgquantity,
                balancequantity: parseInt(element.materialIssuedQuantity, 10),
                requirementdate: this.selectedProductionOrder.requirementdate,
                reservationnumber: this.selectedProductionOrder.reservationnumber,
                scheduleddate: this.selectedProductionOrder.scheduleddate,
                materialdescription: this.selectedProductionOrder.materialdescription,
                planstatus: 'notStarted',
                storagelocation: this.selectedProductionOrder.storagelocation,
                assetid: 0,
                binsequence: startNumber,
                binbarcode: barcode,
              });
            }
          }
        }
        this.listOfBarcodes = listOfBarcodes;
        const updatePayload = {
          id: this.selectedProductionOrder._id,
          payload: {
            totaldispatchedquantity: issueQuantity,
            totalbins: binsValues.length,
            planstatus: 'notStarted',
          },
        };
        const time = formatDate(new Date(this.serverTime), 'HH:mm');
        if (payload && updatePayload && listOfBarcodeData) {
          // this.printDataOnSaveModule(listOfBarcodeData);
          const elementName = this.assemblyFor ? 'production' : 'productionstore';
          console.log('ele', elementName);
          const result = await this.createProductionOrder({ payload, elementName });
          if (result) {
            const updateResult = await this.updateSapRecord(updatePayload);
            if (updateResult) {
              const sapproductionorderlist = await this.getSAPProductionOrder();
              if (sapproductionorderlist) {
                this.sapproductionorderdata = sapproductionorderlist;
                this.sapproductionorder = sapproductionorderlist;
              }
              this.alert = {
                show: true,
                text: `${time}: Data saved successfully!`,
                type: 'success',
              };
              this.submitted = true;
            }
          } else {
            this.alert = {
              show: true,
              text: `${time}: Data submission failed`,
              type: 'error',
            };
          }
        }
      } else {
        this.isValidData = false;
      }
      this.loading = false;
    },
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
    openChildPopup() {
      this.$refs.showQuantityRef.openDialog();
    },
    closePopup() {
      this.popupVisible = false;
    },
    clear() {
      this.productionorder = '';
      this.noofbins = 0;
      this.alert.show = false;
      this.assemblyFor = false;
    },
    formattedDate(date) {
      if (!date) return null;
      const [year, month, day] = date.split('-');
      return `${day}/${month}/${year}`;
    },
    parseDate(date) {
      if (!date) return null;
      const [month, day, year] = date.split('/');
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    },
    selectRow(index) {
      this.selectedProductionOrder = this.sapproductionorderdata[index];
      this.productionorder = this.selectedProductionOrder.productionorderno;
      console.log('selected', this.selectedProductionOrder);
      this.$refs.productInput.focus();
    },
    validatePOno() {
      if (this.productionorder !== '') {
        const soporder = JSON.parse(JSON.stringify(this.sapproductionorder));
        const filt = soporder.filter((obj) => obj.productionorderno.includes(this.productionorder));
        this.sapproductionorderdata = filt;
      } else {
        this.sapproductionorderdata = this.sapproductionorder;
      }
    },
    validateForm() {
      if (this.productionorder && this.noofbins) {
        this.isValidData = true;
      } else {
        this.isValidData = false;
      }
    },
    itemRowBackground(item) {
      const themecolor = this.theme.isDark ? 'secondary' : 'white';
      if (this.selectedProductionOrder._id === item._id) {
        return 'yellow';
      }
      return themecolor;
    },
    async submit() {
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
    productionorder() {
      this.validatePOno();
    },
    noofbins() {
      this.validateForm();
    },
    assemblyFor() {
      console.log('assembly', this.assemblyFor);
    },
    async startDate() {
      console.log('this.start', this.startDate, this.endDate);
      const machineDetails = JSON.parse(localStorage.getItem('selectedMachineDetails'));
      if (this.startDate !== null && this.endDate !== null && machineDetails.machinename === 'Store') {
        const startDateText = this.startDate.split('-').join('');
        const endDateText = this.endDate.split('-').join('');
        console.log('startDate', startDateText, endDateText);
        const query = `?query=scheduleddate>=${startDateText}%26%26scheduleddate<=${endDateText}&sortquery=createdTimestamp==1`;
        const filterdata = await this.getSAPProductionOrderFilterd({ query });
        console.log('filterdata', filterdata);
        this.sapproductionorderdata = filterdata;
      } else {
        this.sapproductionorderdata = this.sapproductionorder;
      }
    },
    async endDate() {
      console.log('this.start', this.startDate, this.endDate);
      const machineDetails = JSON.parse(localStorage.getItem('selectedMachineDetails'));
      if (this.startDate !== null && this.endDate !== null && machineDetails.machinename === 'Store') {
        const startDateText = this.startDate.split('-').join('');
        const endDateText = this.endDate.split('-').join('');
        console.log('startDate', startDateText, endDateText);
        const query = `?query=scheduleddate>=${startDateText}%26%26scheduleddate<=${endDateText}&sortquery=createdTimestamp==1`;
        const filterdata = await this.getSAPProductionOrderFilterd({ query });
        console.log('filterdata', filterdata);
        this.sapproductionorderdata = filterdata;
      } else {
        this.sapproductionorderdata = this.sapproductionorder;
      }
    },
  },
};
</script>
<style scoped>
.scrollable-table {
  height: 300px; /* Adjust the height as needed */
  overflow-y: auto;
}
.qr {
  display: block;
  float: left;
  padding-left: 10px;
  padding-top: 10px;
}
</style>
