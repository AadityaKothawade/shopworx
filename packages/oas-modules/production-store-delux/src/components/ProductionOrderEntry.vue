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
                        {{ $t('productionstore.productionorder') }}
                      </div>
                    </v-col>
                    <v-col cols="5">
                      <v-text-field
                        dense
                        outlined
                        type="text"
                        v-model="productionorder"
                        ref="productInput"
                      ></v-text-field>
                    </v-col>
                  </v-row>
                  <v-row style="margin-top: -3%;">
                    <v-col cols="5">
                      <div class="title" align="center">
                        {{ $t('productionstore.noofbins') }}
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
                  <!-- <v-row style="margin-top: -3%;">
                    <v-col cols="5">
                      <div class="title" align="center">
                        {{ $t('productionstore.assembly') }}
                      </div>
                    </v-col>
                    <v-col cols="5" style="margin-top: -1.7%;">
                      <v-checkbox
                        v-model="assemblyFor"
                      >
                      </v-checkbox>
                    </v-col>
                  </v-row> -->
                </v-col>
              </v-row>
              <v-row style="margin-top: -2%;">
                <v-col cols="5" style="margin-left: 1%;">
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
                    {{ $t('productionstore.submit')}}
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
                      <span>Balance Quantity</span>
                    </v-col>
                    <v-col col="6">
                      <v-chip small label class="float-left transparent" style="font-size:18px">
                        {{ selectedProductionOrder.balancequantity }}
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
          <v-col cols="2" >
            <status-filter @setPlanslist="getPlansList"/>
          </v-col>
          <v-col cols="2" style="margin-top: 1%;">
            <date-range-picker @setPlanslist="getPlansList"/>
          </v-col>
        </v-row>
      </v-card-text>
      <v-card-text v-if="sapproductionorderdata.length">
        <v-data-table
          :items="sapproductionorderdata"
          :headers="headers"
          item-key="_id"
          :loading="loading"
          disable-pagination
          hide-default-footer
          fixed-header
          height="calc(100vh - 112px)"
          :item-class="itemRowBackground"
        >
          <!-- eslint-disable-next-line -->
          <template #item.actions="{ item, index }">
            <v-btn
              small
              class="primary"
              @click="selectRow(index)"
              :disabled="item.isDisabled"
            >
              <v-icon left small>mdi-plus</v-icon>
              {{ $t('productionstore.release') }}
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
      :assemblyChecked="selectedProductionOrder.assemblyfor"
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
        <table>
          <th></th>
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
          <tr>
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('productionstore.binbarcode') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.binbarcode }}
              </div>
            </td>
          </tr>
          <tr>
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('productionstore.batchnumber') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.batchnumber }}
              </div>
            </td>
          </tr>
          <tr>
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('productionstore.reservationno') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.reservationnumber }}
              </div>
            </td>
          </tr>
          <tr>
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('productionstore.fgcode') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.fgcode }}
              </div>
            </td>
          </tr>
          <tr>
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('productionstore.fgquantity') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.fgquantity }}
              </div>
            </td>
          </tr>
          <tr>
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('productionstore.dispatchedquantity') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.producedquantity }}
              </div>
            </td>
          </tr>
          <tr>
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('productionstore.materialno') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.materialnumber }}
              </div>
            </td>
          </tr>
          <tr>
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('productionstore.materialdescription') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.materialdescription }}
              </div>
            </td>
          </tr>
          <tr>
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('productionstore.storagelocation') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.storagelocation }}
              </div>
            </td>
          </tr>
          <tr>
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('productionstore.stagename') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.stagename }}
              </div>
            </td>
          </tr>
          <tr>
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('productionstore.linename') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.linename }}
              </div>
            </td>
          </tr>
          <tr>
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('productionstore.binnumber') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.binnumber }}
              </div>
            </td>
          </tr>
          <tr>
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('productionstore.operatorName') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.operatorname }}
              </div>
            </td>
          </tr>
          <tr>
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('productionstore.nextStage') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.nextstage }}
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
import DateRangePicker from '../components/DateRangePicker.vue';
import StatusFilter from '../components/StatusFilter.vue';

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
      // sapproductionorder: [],
      submitted: false,
      productionorder: '',
      noofbins: 0,
      // startDate: null,
      // endDate: null,
      // menu: false,
      // menu2: false,
      listOfBarcodes: [],
      latestBarcodeData: [],
      // dates: [],
      headers: [
        {
          text: 'Production Order No',
          value: 'productionorderno',
          sortable: true,
          width: '15%',
        },
        {
          text: 'FG Code',
          value: 'fgcode',
          sortable: false,
          width: '10%',
        },
        {
          text: 'Reservation No',
          value: 'reservationnumber',
          sortable: false,
          width: '15%',
        },
        {
          text: 'Reservation Date',
          value: 'reservationdate',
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
          text: 'Batch Type',
          value: 'ordertype',
          sortable: false,
          width: '10%',
        },
        {
          text: 'Material No',
          value: 'materialnumber',
          sortable: false,
          width: '15%',
        },
        {
          text: 'Material Description',
          value: 'standarddescription',
          sortable: false,
          width: '15%',
        },
        {
          text: 'BOM Quantity',
          value: 'bomquantity',
          sortable: false,
          width: '10%',
        },
        {
          text: 'FG Quantity',
          value: 'fgquantity',
          sortable: false,
          width: '10%',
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
          text: 'Balanced Quantity',
          value: 'balancequantity',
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
          width: '10%',
        },
        {
          text: 'Status',
          value: 'planstatus',
          sortable: false,
          width: '10%',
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
      nextMachines: null,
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
    DateRangePicker,
    StatusFilter,
  },
  async created() {
    const machineDetails = JSON.parse(localStorage.getItem('selectedMachineDetails'));
    if (machineDetails.machinename === 'Store') {
      await this.fetchMachine();
      await this.fetchPlans();
      const { sequence } = this.machineDetails;
      const machinData = await this.fetchNextMachine((sequence + 1));
      this.nextMachines = machinData;
      if (this.plans && this.plans.length) {
        const getUpdatedData = this.getFilteredData(this.plans);
        const getStatusData = this.getStatusFilteredRecords(getUpdatedData);
        this.sapproductionorderdata = getStatusData;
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
    ...mapState('helper', ['serverTime', 'selectedOperator']),
    ...mapState('calendar', ['businessTime']),
    ...mapState('productionstore', ['plans', 'machineDetails', 'filters']),
    id() {
      return this.$route.params.id;
    },
    disableClearBtn() {
      return (!this.serialNumber)
        || this.submitted;
    },
  },
  methods: {
    ...mapActions('helper', ['getServerTime']),
    ...mapActions('calendar', ['getBusinessTime']),
    ...mapActions('productionstore', ['createProductionOrder', 'updateSapRecord', 'fetchPlans', 'fetchMachine', 'fetchNextMachine', 'fetchLatestAssemblyRecord', 'fetchLastPlanByIndex', 'fetchAssemblyRecordbyPO']),
    getPlansList() {
      this.sapproductionorderdata = this.plans;
    },
    getStatusFilteredRecords(records) {
      const filteredRecords = [];
      if (this.filters && Object.keys(this.filters).length) {
        const { value } = this.filters;
        records.forEach((ele) => {
          value.forEach((element) => {
            if (ele.planstatus === element) {
              filteredRecords.push(ele);
            }
          });
        });
      }
      return filteredRecords;
    },
    getFilteredData(arrayData) {
      const groupedByProductionOrder = arrayData.reduce((acc, obj) => {
        const productionOrderNo = obj.productionorderno;
        const materialNo = obj.materialnumber;
        const key = `${productionOrderNo}_${materialNo}`;
        if (!acc[key]) {
          acc[key] = [];
        }
        acc[key].push(obj);
        return acc;
      }, {});
      Object.values(groupedByProductionOrder).forEach((items) => {
        const minReservationDate = Math.min(
          ...items
            .filter((item) => item.planstatus !== 'complete')
            .map((item) => parseInt(item.reservationdate, 10)),
        );
        items.forEach((item) => {
          const isComplete = item.planstatus === 'complete';
          const isNotEarliest = parseInt(item.reservationdate, 10) !== minReservationDate;
          item.isDisabled = isComplete || isNotEarliest;
        });
      });
      return arrayData;
    },
    async onQuantitySelected(binsValues) {
      this.loading = true;
      await this.getServerTime();
      if (this.productionorder && this.noofbins) {
        const formattedToday = new Date(this.serverTime).getTime();
        const listOfBarcodes = [];
        const payload = [];
        const listOfBarcodeData = [];
        let issueQuantity = 0;
        let sortIndex = 0;
        let balancedQuantity = parseFloat(this.selectedProductionOrder.balancequantity
          !== undefined ? parseFloat(this.selectedProductionOrder.balancequantity)
          : parseFloat(this.selectedProductionOrder.requirementquantity), 10);
        const findLastPlanIndex = await this.fetchLastPlanByIndex();
        const findAssemblyRecords = await this.fetchAssemblyRecordbyPO(
          this.selectedProductionOrder.productionorderno,
        );
        // console.log('findAssemblyRecords', findAssemblyRecords);
        // console.log('findLastPlanIndex', findLastPlanIndex);
        if (findAssemblyRecords && Object.keys(findAssemblyRecords).length) {
          sortIndex = findAssemblyRecords.sortindex !== undefined || null
            ? parseInt(findAssemblyRecords.sortindex, 10) : 1;
        } else if (findLastPlanIndex && Object.keys(findLastPlanIndex).length) {
          sortIndex = findLastPlanIndex.sortindex !== undefined || null
            ? parseInt(findLastPlanIndex.sortindex, 10) + 1 : 1;
        } else {
          sortIndex = 1;
        }
        // eslint-disable-next-line
        for (let i = 0; i <= binsValues.length; i++) {
          const element = binsValues[i];
          if (element !== undefined) {
            const startNumber = i === 0 ? i + 1 : i + 1;
            const threeDigitNumber = startNumber.toString().padStart(3, '0');
            const barcode = `${formattedToday}${threeDigitNumber}_${element.materialIssuedQuantity}`;
            issueQuantity += parseFloat(element.materialIssuedQuantity, 10);
            balancedQuantity -= parseFloat(element.materialIssuedQuantity, 10);
            if (this.selectedProductionOrder.assemblyfor) {
              const mateDesc = this.selectedProductionOrder.materialdescription;
              const uniqueCode = (mateDesc.substring(0, 2)).toUpperCase();
              const semiFinishedBarcode = `${uniqueCode}${formattedToday}${threeDigitNumber}_${element.materialIssuedQuantity}`;
              listOfBarcodes.push(semiFinishedBarcode);
              listOfBarcodeData.push({
                binbarcode: semiFinishedBarcode,
                materialnumber: this.selectedProductionOrder.materialnumber,
                productionorderno: this.selectedProductionOrder.productionorderno,
                batchnumber: this.selectedProductionOrder.batchnumber,
                requirementquantity: this.selectedProductionOrder.requirementquantity,
                fgcode: this.selectedProductionOrder.fgcode,
                fgquantity: this.selectedProductionOrder.fgquantity,
                producedquantity: parseFloat(element.materialIssuedQuantity, 10),
                stagename: this.machineDetails.machinename,
                linename: this.machineDetails.linename,
                reservationnumber: this.selectedProductionOrder.reservationnumber,
                scheduleddate: this.selectedProductionOrder.scheduleddate,
                materialdescription: this.selectedProductionOrder.standarddescription,
                storagelocation: this.selectedProductionOrder.storagelocation,
                binnumber: startNumber,
                operatorname: this.selectedOperator.operatorname,
                nextstage: 'Assembly',
              });
              payload.push({
                linename: this.machineDetails.linename,
                stagename: 'Assembly',
                sequence: '5',
                plant: this.selectedProductionOrder.plant === null || undefined ? 0
                  : this.selectedProductionOrder.plant,
                materialnumber: this.selectedProductionOrder.materialnumber,
                productionorderno: this.selectedProductionOrder.productionorderno,
                batchnumber: this.selectedProductionOrder.batchnumber,
                requirementquantity: this.selectedProductionOrder.requirementquantity,
                fgcode: this.selectedProductionOrder.fgcode,
                fgdescription: this.selectedProductionOrder.fgdescription,
                fgquantity: this.selectedProductionOrder.fgquantity,
                producedfgquantity: 0,
                rejectedfgquantity: 0,
                balancefgquantity: parseFloat(this.selectedProductionOrder.fgquantity, 10),
                batchtype: this.selectedProductionOrder.ordertype,
                balancequantity: parseFloat(element.materialIssuedQuantity, 10),
                reservationnumber: this.selectedProductionOrder.reservationnumber,
                scheduleddate: this.selectedProductionOrder.scheduleddate,
                materialdescription: this.selectedProductionOrder.materialdescription,
                standarddescription: this.selectedProductionOrder.standarddescription,
                materialreceived: parseFloat(element.materialIssuedQuantity, 10),
                planstatus: 'notStarted',
                startTime: 0,
                endTime: 0,
                producedquantity: 0,
                rejectedquantity: 0,
                storagelocation: this.selectedProductionOrder.storagelocation,
                assetid: 10,
                binbarcode: semiFinishedBarcode,
                semifinishedbarcode: semiFinishedBarcode,
                bomquantity: this.selectedProductionOrder.bomquantity,
                binnumber: startNumber,
                operatorname: this.selectedOperator.operatorname,
                counter: this.selectedProductionOrder.counter,
                activitynumber: this.selectedProductionOrder.activitynumber,
                uom: this.selectedProductionOrder.uom,
                sortindex: sortIndex,
              });
            } else {
              listOfBarcodes.push(barcode);
              listOfBarcodeData.push({
                linename: this.machineDetails.linename,
                binbarcode: barcode,
                materialnumber: this.selectedProductionOrder.materialnumber,
                productionorderno: this.selectedProductionOrder.productionorderno,
                batchnumber: this.selectedProductionOrder.batchnumber,
                requirementquantity: this.selectedProductionOrder.requirementquantity,
                fgcode: this.selectedProductionOrder.fgcode,
                fgquantity: this.selectedProductionOrder.fgquantity,
                producedquantity: parseFloat(element.materialIssuedQuantity, 10),
                stagename: this.machineDetails.machinename,
                reservationnumber: this.selectedProductionOrder.reservationnumber,
                scheduleddate: this.selectedProductionOrder.scheduleddate,
                materialdescription: this.selectedProductionOrder.standarddescription,
                storagelocation: this.selectedProductionOrder.storagelocation,
                binnumber: startNumber,
                operatorname: this.selectedOperator.operatorname,
                nextstage: this.nextMachines.machinename,
              });
              payload.push({
                linename: this.machineDetails.linename,
                stagename: this.nextMachines.machinename,
                sequence: this.nextMachines.sequence,
                materialnumber: this.selectedProductionOrder.materialnumber,
                materialdescription: this.selectedProductionOrder.materialdescription,
                standarddescription: this.selectedProductionOrder.standarddescription,
                plant: this.selectedProductionOrder.plant === null || undefined ? 0
                  : this.selectedProductionOrder.plant,
                reservationnumber: this.selectedProductionOrder.reservationnumber,
                scheduleddate: this.selectedProductionOrder.scheduleddate,
                requirementquantity: this.selectedProductionOrder.requirementquantity,
                batchnumber: this.selectedProductionOrder.batchnumber,
                storagelocation: this.selectedProductionOrder.storagelocation,
                productionorderno: this.selectedProductionOrder.productionorderno,
                fgcode: this.selectedProductionOrder.fgcode,
                fgdescription: this.selectedProductionOrder.fgdescription,
                fgquantity: this.selectedProductionOrder.fgquantity,
                producedfgquantity: 0,
                rejectedfgquantity: 0,
                balancefgquantity: parseFloat(this.selectedProductionOrder.fgquantity, 10),
                batchtype: this.selectedProductionOrder.ordertype,
                materialrecieved: parseFloat(element.materialIssuedQuantity, 10),
                producedquantity: parseFloat(element.materialIssuedQuantity, 10),
                rejectedquantity: 0,
                starttime: 0,
                endtime: 0,
                binbarcode: barcode,
                semifinishedbarcode: barcode,
                planstatus: 'notStarted',
                balancequantity: parseFloat(element.materialIssuedQuantity, 10),
                assetid: 10,
                bomquantity: this.selectedProductionOrder.bomquantity,
                operatorname: this.selectedOperator.operatorname,
                binnumber: startNumber,
                counter: this.selectedProductionOrder.counter,
                activitynumber: this.selectedProductionOrder.activitynumber,
                uom: this.selectedProductionOrder.uom,
                sortindex: sortIndex,
              });
            }
          }
        }
        this.listOfBarcodes = listOfBarcodes;
        let planStatus = '';
        if (this.assemblyFor) {
          planStatus = 'complete';
        } else {
          planStatus = 'notStarted';
        }
        if (balancedQuantity === 0) {
          planStatus = 'complete';
        } else {
          planStatus = 'inProgress';
        }
        const binquantity = parseInt(this.selectedProductionOrder.totalbins, 10)
          + binsValues.length;
        const totalQuantity = parseFloat(this.selectedProductionOrder.totaldispatchedquantity, 10)
          + parseFloat(issueQuantity);
        const updatePayload = {
          id: this.selectedProductionOrder._id,
          payload: {
            totaldispatchedquantity: totalQuantity,
            balancequantity: balancedQuantity,
            totalbins: binquantity,
            planstatus: planStatus,
          },
        };
        const time = formatDate(new Date(this.serverTime), 'HH:mm');
        // console.log('payload', payload);
        // console.log('time', time);
        // console.log('updatePayload', updatePayload);
        // console.log('listOfBarcodeData', listOfBarcodeData);
        if (payload && updatePayload && listOfBarcodeData) {
          const elementName = 'production';
          const result = await this.createProductionOrder({ payload, elementName });
          if (result) {
            this.printDataOnSaveModule(listOfBarcodeData);
            const updateResult = await this.updateSapRecord(updatePayload);
            if (updateResult) {
              await this.fetchPlans();
              if (this.plans && this.plans.length) {
                const getUpdatedData = this.getFilteredData(this.plans);
                this.sapproductionorderdata = getUpdatedData;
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
      this.submitted = false;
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
      const timing = formatDate(new Date(this.serverTime), 'HH:mm');
      if (this.sapproductionorderdata[index].bomquantity !== undefined || null) {
        if (this.sapproductionorderdata[index].balancequantity !== 0) {
          this.selectedProductionOrder = this.sapproductionorderdata[index];
          this.productionorder = this.selectedProductionOrder.productionorderno;
          this.$refs.productInput.focus();
          this.alert.show = false;
        }
      } else {
        this.alert = {
          show: true,
          text: `${timing}: BOM Quantity is not available.`,
          type: 'error',
        };
      }
    },
    validatePOno() {
      if (this.productionorder !== '') {
        const getUpdatedData = this.getFilteredData(this.plans);
        // eslint-disable-next-line
        this.sapproductionorderdata = getUpdatedData.filter((obj) => obj.productionorderno.includes(this.productionorder));
      } else {
        const getUpdatedData = this.getFilteredData(this.plans);
        this.sapproductionorderdata = getUpdatedData;
        this.selectedProductionOrder = {};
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
  },
};
</script>
<style scoped>
.scrollable-table {
  height: 60vh; /* Adjust the height as needed */
  overflow-y: auto;
}
.qr {
  display: block;
  float: left;
  padding-left: 10px;
  padding-top: 10px;
}
</style>
