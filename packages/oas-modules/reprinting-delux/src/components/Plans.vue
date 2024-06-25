<template>
  <div>
    <v-card>
      <v-card-text>
        <v-row class="mt-1">
          <v-col cols="3">
            <div class="title" align="center">
              {{ $t('reprinting.searchbyproductionorder') }}
            </div>
          </v-col>
          <v-col cols="3">
            <v-text-field
              dense
              outlined
              type="text"
              v-model="productionorder"
              ref="productInput"
            ></v-text-field>
          </v-col>
          <v-col cols="1">
            <v-btn @click="searchByProductionorder">
              <v-icon large>mdi-magnify</v-icon>
              Search
            </v-btn>
            <!-- <v-btn style="min-width: fit-content; background: none;"
              @click="searchByProductionorder"
            >
              <v-icon center medium>mdi-magnify</v-icon>
            </v-btn> -->
          </v-col>
          <v-col cols="2">
            <div class="title" align="right">
              OR
            </div>
          </v-col>
          <v-col cols="3" align="right">
            <date-range-picker @setPlanslist="getPlansList"/>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
    <v-card class="mt-1">
      <v-card-text v-if="sapproductionorderdata.length">
        <v-data-table
          :items="sapproductionorderdata"
          :headers="headers"
          disable-pagination
          hide-default-footer
          fixed-header
          :item-class="itemRowBackground"
        >
          <!-- eslint-disable-next-line -->
          <template #item.actions="{ index }">
            <v-btn
              small
              class="primary"
              @click="selectRow(index)"
            >
              <v-icon left small>mdi-qrcode-scan</v-icon>
              {{ $t('reprinting.print') }}
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
    <!-- <div id="print" class="d-none d-print-block">
      <div v-for="(item, index) in latestBarcodeData"
      :key="index">
      <div class="qr" v-if="machineDetails.machinename !== 'Packaging'">
        <qr-code :text="item.binbarcode" :size=120 ></qr-code>
      </div>
      <div class="modulestring">
        <table v-if="machineDetails.machinename !== 'Packaging'">
          <th></th>
          <tr>
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('reprinting.productionorderno') }}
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
                {{ $t('reprinting.binbarcode') }}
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
                {{ $t('reprinting.batchnumber') }}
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
                {{ $t('reprinting.reservationno') }}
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
                {{ $t('reprinting.fgcode') }}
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
                {{ $t('reprinting.fgquantity') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.fgquantity }}
              </div>
            </td>
          </tr>
          <tr v-if="machineDetails.machinename === 'Grinding'">
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('reprinting.dispatchedquantity') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.producedquantity }}
              </div>
            </td>
          </tr>
          <tr v-else>
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('reprinting.producedQuantity') }}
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
                {{ $t('reprinting.materialno') }}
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
                {{ $t('reprinting.materialdescription') }}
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
                {{ $t('reprinting.storagelocation') }}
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
                {{ $t('reprinting.stagename') }}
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
                {{ $t('reprinting.linename') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.linename }}
              </div>
            </td>
          </tr>
          <tr v-if="machineDetails.machinename === 'Grinding'">
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('reprinting.binnumber') }}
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
                {{ $t('reprinting.operatorName') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.operatorname }}
              </div>
            </td>
          </tr>
          <tr v-if="item.currentdate">
            <td>
              <div class="custom-font-size">
                {{ $t('currentdate') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 10px;">
              <div class="custom-font-size">
                {{ item.currentdate }}
              </div>
            </td>
          </tr>
        </table>
        <table v-if="machineDetails.machinename === 'Packaging'">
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
        </table>
      </div>
      </div>
    </div> -->
    <div id="print" class="d-none d-print-block">
      <div v-for="(item, index) in latestBarcodeData"
      :key="index">
      <div class="qr">
        <qr-code :text="item.binbarcode" :size=120 ></qr-code>
      </div>
      <div class="modulestring">
        <table v-if="machineDetails.machinename !== 'Packaging'">
          <th></th>
          <tr>
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('reprinting.productionorderno') }}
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
                {{ $t('reprinting.binbarcode') }}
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
                {{ $t('reprinting.batchnumber') }}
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
                {{ $t('reprinting.reservationno') }}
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
                {{ $t('reprinting.fgcode') }}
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
                {{ $t('reprinting.fgquantity') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.fgquantity }}
              </div>
            </td>
          </tr>
          <tr v-if="machineDetails.machinename === 'Grinding'">
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('reprinting.dispatchedquantity') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.producedquantity }}
              </div>
            </td>
          </tr>
          <tr v-else>
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('reprinting.producedQuantity') }}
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
                {{ $t('reprinting.materialno') }}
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
                {{ $t('reprinting.materialdescription') }}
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
                {{ $t('reprinting.storagelocation') }}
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
                {{ $t('reprinting.stagename') }}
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
                {{ $t('reprinting.linename') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.linename }}
              </div>
            </td>
          </tr>
          <tr v-if="machineDetails.machinename === 'Grinding'">
            <td style="width: 300px;">
              <div class="custom-font-size">
                {{ $t('reprinting.binnumber') }}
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
                {{ $t('reprinting.operatorName') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 20px;">
              <div class="custom-font-size">
                {{ item.operatorname }}
              </div>
            </td>
          </tr>
          <tr v-if="item.currentdate">
            <td>
              <div class="custom-font-size">
                {{ $t('currentdate') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 10px;">
              <div class="custom-font-size">
                {{ item.currentdate }}
              </div>
            </td>
          </tr>
        </table>
        <table v-if="machineDetails.machinename === 'Packaging'">
          <th></th>
          <tr>
            <td>
              <div class="custom-font-size">
                {{ $t('batchcode') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 30px;">
              <div class="custom-font-size">
                {{ item.binbarcode }}
              </div>
            </td>
          </tr>
          <tr>
            <td>
              <div class="custom-font-size">
                {{ $t('productionorderno') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 30px;">
              <div class="custom-font-size">
                {{ item.productionorderno }}
              </div>
            </td>
          </tr>
          <tr>
            <td>
              <div class="custom-font-size">
                {{ $t('partNumber') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 30px;">
              <div class="custom-font-size">
                {{ item.fgcode }}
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
              <div class="custom-font-size">
                {{ $t('quantity') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 30px;">
              <div class="custom-font-size">
                {{ item.producedquantity }}
              </div>
            </td>
          </tr>
          <tr v-if="item.fgdescription">
            <td>
              <div class="custom-font-size">
                {{ $t('fgDescription') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 10px;">
              <div class="custom-font-size">
                {{ item.fgdescription }}
              </div>
            </td>
          </tr>
          <tr v-if="item.currentdate">
            <td>
              <div class="custom-font-size">
                {{ $t('currentdate') }}
              </div>
            </td>
            <td style="width: 300px; margin-left: 10px;">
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
    <auth-by-role role="ADMIN" :openAuthDialog="openAuthDialog"
        @updateOpenAuthDialog="openAuthDialog=false" @success="successResponse" />
  </div>
</template>

<script>
import Printd from 'printd';
// import Barcode from 'vue-barcode';
import { mapState, mapActions, mapGetters } from 'vuex';
// import { formatDate } from '@shopworx/services/util/date.service';
import DateRangePicker from '../components/DateRangePicker.vue';
import AuthByRole from '../../../../ui-components/widgets/Auth/AuthByRole.vue';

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
      selectedRowIndex: null,
      productionorder: '',
      openAuthDialog: false,
      sapproductionorderdata: [],
      // sapproductionorder: [],
      // startDate: null,
      // endDate: null,
      // menu: false,
      // menu2: false,
      listOfBarcodes: [],
      latestBarcodeData: [],
      // dates: [],
      barcodeOptions: {
        format: 'CODE39',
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
      headers: [
        {
          text: 'Production Order No',
          value: 'productionorderno',
          sortable: true,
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
          text: 'Produced Quantity',
          value: 'producedquantity',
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
          text: '',
          value: 'actions',
          sortable: false,
        },
      ],
      selectedProductionOrder: {},
      allStages: [],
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
    DateRangePicker,
    // Barcode,
    AuthByRole,
  },
  async created() {
    await this.fetchMachine();
    const filteredMachines = await this.getMachineFilterd();
    if (this.machineDetails && filteredMachines && filteredMachines.length) {
      this.allStages = filteredMachines;
      if (this.machineDetails.machinename === 'Assembly') {
        await this.fetchPlans();
        if (this.plans && this.plans.length) {
          this.sapproductionorderdata = this.plans;
        }
      } else {
        const findMachine = filteredMachines.findIndex((obj) => obj.machinename
          === this.machineDetails.machinename);
        if (findMachine >= 0) {
          await this.fetchPlans();
          if (this.plans && this.plans.length) {
            this.sapproductionorderdata = this.plans;
          }
        }
      }
    }
    this.fetching = false;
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
    ...mapState('reprinting', ['plans', 'machineDetails']),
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
    ...mapActions('reprinting', ['fetchPlans', 'fetchMachine', 'fetchNextMachine', 'getMachineFilterd', 'fetchPlansByProductionOrderNo']),
    getPlansList() {
      this.sapproductionorderdata = this.plans;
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
    async successResponse() {
      const listOfBarcodeData = [];
      this.selectedProductionOrder = this.sapproductionorderdata[this.selectedRowIndex];
      const currentdate = this.selectedProductionOrder.date.toString().substring(6, 8);
      const currentmonth = this.selectedProductionOrder.date.toString().substring(4, 6);
      const currentyear = this.selectedProductionOrder.date.toString().substring(0, 4);
      if (this.machineDetails.machinename !== 'Packaging') {
        listOfBarcodeData.push({
          binbarcode: this.selectedProductionOrder.semifinishedbarcode,
          materialnumber: this.selectedProductionOrder.materialnumber,
          productionorderno: this.selectedProductionOrder.productionorderno,
          batchnumber: this.selectedProductionOrder.batchnumber,
          requirementquantity: this.selectedProductionOrder.requirementquantity,
          fgcode: this.selectedProductionOrder.fgcode,
          fgquantity: this.selectedProductionOrder.fgquantity,
          producedquantity: parseFloat(this.selectedProductionOrder.producedquantity),
          stagename: this.selectedProductionOrder.stagename,
          linename: this.selectedProductionOrder.linename,
          reservationnumber: this.selectedProductionOrder.reservationnumber,
          scheduleddate: this.selectedProductionOrder.scheduleddate,
          materialdescription: this.selectedProductionOrder.standarddescription,
          storagelocation: this.selectedProductionOrder.storagelocation,
          binnumber: this.selectedProductionOrder.binnumber,
          operatorname: this.selectedProductionOrder.operatorname,
          currentdate: `${currentdate}-${currentmonth}-${currentyear}`,
        });
      } else {
        listOfBarcodeData.push({
          binbarcode: this.selectedProductionOrder.semifinishedbarcode,
          productionorderno: this.selectedProductionOrder.productionorderno,
          fgcode: this.selectedProductionOrder.fgcode,
          fgquantity: this.selectedProductionOrder.fgquantity,
          producedquantity: parseFloat(this.selectedProductionOrder.producedquantity, 10),
          fgdescription: this.selectedProductionOrder.fgdescription,
          currentdate: `${currentdate}-${currentmonth}-${currentyear}`,
        });
      }
      // console.log('selected', this.selectedProductionOrder);
      this.printDataOnSaveModule(listOfBarcodeData);
      this.alert.show = false;
    },
    selectRow(index) {
      this.selectedRowIndex = index;
      this.openAuthDialog = true;
    },
    async searchByProductionorder() {
      if (this.productionorder !== '') {
        if (this.machineDetails && this.allStages && this.allStages.length) {
          if (this.machineDetails.machinename === 'Assembly') {
            await this.fetchPlansByProductionOrderNo(this.productionorder);
            if (this.plans && this.plans.length) {
              this.sapproductionorderdata = this.plans;
            }
          } else {
            const findMachine = this.allStages.findIndex((obj) => obj.machinename
              === this.machineDetails.machinename);
            if (findMachine >= 0) {
              await this.fetchPlansByProductionOrderNo(this.productionorder);
              if (this.plans && this.plans.length) {
                this.sapproductionorderdata = this.plans;
              }
            }
          }
          this.fetching = false;
        }
      }
      if (this.machineDetails && this.allStages && this.allStages.length && this.productionorder === '') {
        if (this.machineDetails.machinename === 'Assembly') {
          await this.fetchPlans();
          if (this.plans && this.plans.length) {
            this.sapproductionorderdata = this.plans;
          }
        } else {
          const findMachine = this.allStages.findIndex((obj) => obj.machinename
            === this.machineDetails.machinename);
          if (findMachine >= 0) {
            await this.fetchPlans();
            if (this.plans && this.plans.length) {
              this.sapproductionorderdata = this.plans;
            }
          }
        }
        this.fetching = false;
      }
      this.selectedProductionOrder = {};
    },
    itemRowBackground(item) {
      const themecolor = this.theme.isDark ? 'secondary' : 'white';
      if (this.selectedProductionOrder._id === item._id) {
        return 'yellow';
      }
      return themecolor;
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
