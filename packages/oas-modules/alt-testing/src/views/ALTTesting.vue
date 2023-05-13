<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card v-if="!dialog">
      <v-card-text>
        <v-row>
          <v-col cols="6" md="4" sm="6">
            <v-row>
              <v-col cols="12">
                <strong>{{ $t('altTesting') }}</strong>
              </v-col>
              <v-col cols="12">
                <span><strong>{{ $t('batteryPackBarcode') }}</strong></span>
                <v-text-field class="v-text-width mr-3"
                outlined dense @change="getALTMaster" v-model="batteryPackBarCode">
                </v-text-field>
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>{{ plan.moduledescription }}</strong></pre>
                <div class="mt-4"><span><strong>{{ $t('altLabel') }}</strong></span></div>
                <v-btn class="text-none mt-2" color="secondary" @click="printData">
                  {{ $t('print') }}
                </v-btn>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="12" md="8" sm="12">
            <v-row>
              <v-col>
                <ALTTestResult :title="$t('altTesting')" :buttonText="$t('startTest')"
                :altMasterData="altmasters" :testResult="isTestPassed"
                @buttonClick="startTest"/>
                <ALTTestPhotos class="mt-4" :title="$t('photos')"
                :imageList="imageList" :buttonText="$t('refresh')"
                :isLoad=isLoad
                @buttonClick="refreshData"/>
                <v-btn class="text-none mt-4" color="secondary" @click="saveData">
                  {{ $t('save') }}
                </v-btn>
              </v-col>
            </v-row>
          </v-col>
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

import socketioclient from 'socket.io-client';
import ALTTestResult from './ALTTestResult.vue';
import ALTTestPhotos from './ALTTestPhotos.vue';
import Dialog from '../../../../ui-components/widgets/dialog/Dialog.vue';

export default {
  name: 'alt-testing',
  components: {
    ALTTestResult,
    ALTTestPhotos,
    Dialog,
  },
  data() {
    return {
      linename: null,
      batteryPackBarCode: '',
      isTestPassed: null,
      altmasters: [],
      imageList: [],
      plan: {},
      dialog: false,
      isLoad: false,
    };
  },
  async created() {
    this.machinename = localStorage.getItem('selectedSubAsset');
    this.linename = localStorage.getItem('linename');
    const response = await this.fetchInProgressPlanList({
      machinename: this.machinename, linename: this.linename,
    });
    if (response) {
      this.plan = this.planning;
      this.socket = socketioclient.connect('http://');
      this.socket.on('connect', () => {
        console.log('Connect');
      });
      this.socket.on('update_alttesting', (data) => {
        const objIndex = this.altmasters.findIndex(
          ((obj) => (obj.parametername === data.parametername)),
        );
        const obj = this.altmasters[objIndex];
        obj.physicalValue = data.value;
        obj.isValid = (obj.minvalue <= data.value && data.value < obj.maxvalue);
        this.altmasters[objIndex] = obj;
        this.altmasters = [...this.altmasters];
      });
    } else {
      this.dialog = true;
    }
  },
  computed: {
    ...mapState('altTesting', ['loading', 'altMasters', 'planning', 'altImages']),
  },
  methods: {
    ...mapMutations('helper', ['setAlert']),
    ...mapActions('altTesting', ['fetchALTMasters', 'saveALTTestingRecordsData',
      'fetchInProgressPlanList',
      'fetchALTImagesLink', 'getImage']),
    async saveData() {
      const payloadList = [];
      this.altmasters.forEach((item) => {
        payloadList.push({
          planid: this.plan.planid,
          lineplanid: this.plan.lineplanid,
          customer: this.plan.customer,
          model: this.plan.model,
          variant: this.plan.variant,
          machinename: this.plan.machinename,
          assetid: this.plan.assetid,
          linename: this.plan.linename,
          batterypackbarcode: this.batteryPackBarCode,
          parametername: item.parametername,
          parametervalue: item.physicalValue,
          expectedvaluerange: item.expectedvaluerange,
          minvalue: item.minvalue,
          maxvalue: item.maxvalue,
          status: item.isValid ? 'OK' : 'NG',
          alttestresult: this.isTestPassed ? 'ALT Test Passed' : 'ALT Test Failed',
          timestamp: new Date().getTime(),
          serialno: item.serialno,
          remark: item.remark,
          parameterdescription: item.parameterdescription,
        });
      });
      const response = await this.saveALTTestingRecordsData({ payload: payloadList });
      if (response) {
        this.setAlert({
          show: true,
          type: 'success',
          message: 'Successfully data update',
        });
        this.imageList = [];
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: response.error,
        });
      }
    },
    async getALTMaster() {
      await this.fetchALTMasters({
        linename: this.linename,
        batterypackbarcode: this.batteryPackBarCode,
      });
      this.altmasters = await this.setALTMaster(this.altMasters);
    },
    printData() {
    },
    startTest() {
      this.isTestPassed = true;
      this.altmasters.every((item) => {
        if (!item.isValid) {
          this.isTestPassed = false;
          return false;
        }
        return true;
      });
    },
    async refreshData() {
      this.isLoad = true;
      await this.fetchALTImagesLink(this.batteryPackBarCode);
      const sops = [];
      if (this.altImages.length) {
        await Promise.all(this.altImages.map(async (d) => {
          const result = await this.getImage(d.downloadlink);
          const obj = {
            url: result,
            extension: d.extension,
          };
          sops.push(obj);
        }));
      }
      this.imageList = sops;
      if (this.imageList) {
        this.isLoad = false;
      }
    },
    setALTMaster(altmasterdata) {
      const altMasterData = [];
      altmasterdata.forEach((altItem) => {
        const altItemData = altItem;
        altItemData.expectedvaluerange = `${altItem.minvalue} ~ ${altItem.maxvalue}`;
        altMasterData.push(altItemData);
      });
      return altMasterData;
    },
  },
};
</script>
