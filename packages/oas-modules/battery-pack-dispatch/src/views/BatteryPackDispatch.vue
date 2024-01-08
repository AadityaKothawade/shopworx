<!-- eslint-disable vue/valid-v-slot -->
<!-- eslint-disable vue/no-unused-vars -->
<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card v-if="!dialog">
      <v-card-text>
        <v-row>
          <v-col cols="3" md="2" sm="4">
            <v-row>
              <h3>Battery Pack Dispatch</h3>
            </v-row>
          </v-col>
          <v-col cols="6" md="8" sm="4">
            <v-data-table
              :items="batterypackdata"
              :headers="headers"
              :items-per-page="10"
              fixed-header
            >
              <template #item.srNo="{ item, index }">
                {{ index+1 }}
              </template>
              <template #item.bpn="{ item, index }">
                <input style="border: 1px solid;" type="text" v-model="item.batteryPackNumber"
                @change="getData(item.batteryPackNumber, index)">
                <v-btn
                  small
                  color="danger"
                  @click="deleteRecord(item, index)"
                >
                <v-icon v-text="'$delete'"></v-icon>
                </v-btn>
              </template>
              <!-- eslint-disable-next-line -->
              <template #item.etchingsend="{ item }">
                {{ item.etchingsend ? 'Done' : 'Pending' }}
              </template>
              <!-- eslint-disable-next-line -->
              <template #item.actions="{ item }">
                <v-btn
                  small
                  :color="item.etchingsend ? 'secondary' : 'primary'"
                  @click="sendtoetching(item)"
                  :disabled="loading"
                >
                  {{ $t('sendtoetching') }}
                </v-btn>
              </template>
            </v-data-table>
          </v-col>
        </v-row>
        <v-row>
          <v-btn class="text-none ml-4" color="danger" @click="cancelAction">
            {{ $t('Cancel') }}
          </v-btn>
          <v-btn class="text-none ml-4" color="secondary" @click="dispcthAction">
            {{ $t('Dispatch') }}
          </v-btn>
        </v-row>
      </v-card-text>
    </v-card>
    <Dialog v-else
      :title="$t('alert')"
      :message="$t('inProgrssPlanningErrorMessage')"
      :btnText="$t('okay')"
      :dialog="dialog"></Dialog>
  </v-flex>
</template>

<script>
import {
  mapState,
  mapActions,
  mapMutations,
} from 'vuex';
import { getStartDate } from '@shopworx/services/util/date.service';
import Dialog from '../../../../ui-components/widgets/dialog/Dialog.vue';

export default {
  name: 'battery-pack-assembly-stn-1',
  components: {
    // ChildPart,
    // Torqueing,
    // Sop,
    Dialog,
    // Barcode  ,
  },
  data() {
    return {
      batterypackdata: [],
      headers: [{
        text: 'Sr.No',
        value: 'srNo',
        sortable: true,
        filterable: false,
      }, {
        text: 'Battery Pack Number',
        value: 'bpn',
        sortable: true,
        filterable: false,
      }, {
        text: 'POI Number',
        value: 'pNum',
        sortable: true,
      }, {
        text: 'Customer',
        value: 'cust',
        sortable: true,
        filterable: false,
      }, {
        text: 'Model',
        value: 'm',
        sortable: true,
        filterable: false,
      }, {
        text: 'action',
        value: 'action',
        sortable: true,
        filterable: false,
      }],
      model: '',
      customer: '',
      isPreviousStaionOK: false,
      qrcodeOptions: {
        color: '#000',
        bgColor: '#FFF',
        size: 80,
        errorLevel: 'L',
      },
      barcodeOptions: {
        format: 'CODE128',
        barWidth: 2,
        barHeight: 100,
        height: 80,
        width: 1,
        fontSize: 30,
        displayValue: true,
        background: '#fff',
        lineColor: '#000',
        fontOptions: 'bold',
      },
      machinename: '',
      packbarcode: '',
      batterypackbarcode: '',
      batterypackDetails: {
        batterypackbarcode: '',
      },
      childPartMasterData: [],
      childPartData: [
        {
          title: 'Test',
        },
      ],
      torqueMasterData: [],
      torqueMasterDataArr: {},
      torqueData: {},
      torqueAllData: [],
      noOfScrew: 0,
      successTorque: 0,
      errorTorque: 0,
      sopList: [],
      plan: {},
      dialog: false,
      totalScrews: 0,
      tableStyle: `
      .br {
        float: left;
      }
      .qr {
        float: left;
        padding-left: 10px;
        padding-top: 10px;
      }`,
    };
  },
  async created() {
    this.machinename = localStorage.getItem('selectedSubAsset');
    this.linename = localStorage.getItem('linename');
    await this.getHelperMachine({ elementName: 'machine', machinename: this.machinename, linename: this.linename });
    const dayThreshold = await this.getBarcodeVerificationDayThreshold({ elementName: 'barcodeverificationdaythreshold' });
    this.dayThreshold = dayThreshold.day || 10;
    this.batterypackdata.push({
      id: '',
      batteryPackNumber: '',
      POIStatus: '',
      customerName: '',
      modal: '',
      action: '',
    });
  },
  computed: {
    ...mapState('user', ['me']),
    ...mapState('calendar', ['businessTime']),
    ...mapState('batteryPackDispatch', ['loading', 'planning', 'childpart', 'torque', 'sopImages', 'previousMachineStatus',
      'barcodeDefination', 'batteryPackMaster', 'latestBatteryPackBarcode',
      'yearMaster', 'monthMaster', 'dayMaster']),
    ...mapState('helper', ['selectedSubAsset', 'selectedOperator', 'helperMachine']),
  },
  methods: {
    ...mapActions('helper', ['getHelperMachine', 'getBarcodeVerificationDayThreshold']),
    ...mapMutations('helper', ['setAlert']),
    ...mapMutations('batteryPackDispatch', ['setLoading']),
    ...mapActions('batteryPackDispatch', ['fetchDispatchData', 'saveBatteryPackDiapcthData']),
    ...mapActions('calendar', ['getBusinessTime']),
    async saveData() {
      console.log(getStartDate);
      // save data
    },
    async getData(batteryPackNumber, index) {
      console.log('in getData', batteryPackNumber);
      const res = await this.fetchDispatchData(batteryPackNumber);
      // eslint-disable-next-line no-underscore-dangle
      this.batterypackdata[index].id = res._id;
      this.batterypackdata[index].batteryPackNumber = res.batterypackbarcode;
      this.batterypackdata[index].POIStatus = res.POIStatus ?? '';
      this.batterypackdata[index].customerName = res.customerName ?? '';
      this.batterypackdata[index].modal = res.modal ?? '';
      console.log(res);
      this.batterypackdata.push({
        id: '',
        batteryPackNumber: '',
        POIStatus: '',
        customerName: '',
        modal: '',
        action: '',
      });
    },
    async dispcthAction() {
      const payload = [];
      this.batterypackdata.forEach((element) => {
        if (element.batteryPackNumber) {
          const obj = element;
          obj.assetid = this.helperMachine.assetid;
          obj.machinename = this.helperMachine.machinename;
          payload.push(obj);
        }
      });
      if (payload.length > 0) {
        const response = await this.saveBatteryPackDiapcthData(payload);
        if (response) {
          this.cancelAction();
          this.setAlert({
            show: true,
            type: 'success',
            message: 'Successfully Dispatched',
          });
        } else {
          this.setAlert({
            show: true,
            type: 'error',
            message: 'Something went wrong',
          });
        }
      }
    },
    cancelAction() {
      this.batterypackdata = [];
      console.log('in cancelAction');
      this.batterypackdata.push({
        id: '',
        batteryPackNumber: '',
        POIStatus: '',
        customerName: '',
        modal: '',
        action: '',
      });
    },
    deleteRecord(item, index) {
      console.log('deleteRecord');
      if (item.batteryPackNumber) {
        this.batterypackdata.splice(index, 1);
      }
    },
  },
};
</script>
