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
                <strong>{{ $t('packAssemblyQualityGate') }}</strong>
              </v-col>
              <v-col cols="12">
                <span><strong>{{ $t('barcode') }}</strong></span>
                <v-text-field class="v-text-width mr-3"
                outlined dense v-model="barcode">
                </v-text-field>
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>{{ plan.moduledescription }}</strong></pre>
                <!-- <div class="mt-4"><span><strong>{{ $t('barcode') }}</strong></span></div> -->
                <v-btn class="text-none mt-2" color="secondary" @click="printData">
                  {{ $t('print') }}
                </v-btn>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="12" md="8" sm="12">
            <v-row class="ml-4 mr-4 mt-4">
              <menu-button :items="moduleList" :selectedItem="selectedItem"
              @handleStationClick="handleStationClick"></menu-button>
            </v-row>
            <v-row class="ml-2">
              <v-col>
                <v-row>
                  <Checklist
                  :key="selectedItem._id" :indexRef='selectedItem.modulename'
                  :barcode="barcode"
                  @saveData="saveQualityGateResult" @submitData="submitQualityGate"
                  :packAssemblyRowItems="packAssemblyRowItems"></Checklist>
                </v-row>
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
import MenuButton from '../../../../ui-components/widgets/menu/MenuButton.vue';
import Checklist from '../../../../ui-components/widgets/checklist/Checklist.vue';
import Dialog from '../../../../ui-components/widgets/dialog/Dialog.vue';

export default {
  name: 'quality-gate',
  components: {
    MenuButton,
    Checklist,
    Dialog,
  },
  data() {
    return {
      moduleList: [],
      moduleList1: [
        {
          _id: 'MODULE_PANEL',
          modulename: 'Module Panel',
        },
        {
          _id: 'VOLTAGE_RANGE',
          modulename: 'Voltage Range',
        },
        {
          _id: 'LABELS_STICKERS',
          modulename: 'Labels/ Stickers',
        },
        {
          _id: 'COOLING_BELT',
          modulename: 'Cooling Belt',
        },
        {
          _id: 'SIDE_BRACKET',
          modulename: 'Side Bracket',
        },
      ],
      selectedItem: {},
      packAssemblyRowItems: [],
      barcode: '',
      plan: {},
      dialog: false,
      machinename: null,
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
    } else {
      this.dialog = true;
    }
    await this.fetchCheckmaster(this.machinename);
    this.generateChecklistGroup();
    this.resetCheckList();
  },
  computed: {
    ...mapState('qualityGate', ['loading', 'planning', 'checkmaster']),
  },
  methods: {
    ...mapActions('qualityGate', ['fetchInProgressPlanList', 'fetchCheckmaster',
      'saveCheckmaster', 'submitCheckmaster']),
    ...mapMutations('helper', ['setAlert']),
    generateChecklistGroup() {
      if (this.checkmaster.length) {
        this.checkmaster.reduce((groupList, item) => {
          const { group } = item;
          if (!groupList[group]) {
            this.moduleList.push({ _id: group, modulename: group });
          }
          groupList[group] = groupList[group] ?? [];
          groupList[group].push(item);
          return groupList;
        }, {});
        [this.selectedItem] = this.moduleList;
      } else {
        console.log('Checklist not found');
      }
    },
    handleStationClick(item) {
      this.selectedItem = item;
      this.resetCheckList();
    },
    skipClick() {
    },
    findQualityStatus() {
      let qulityStatus = true;
      this.packAssemblyRowItems.forEach((value) => {
        if (qulityStatus) {
          const itemStatus = this.findItemQualityStatus(value);
          qulityStatus = itemStatus;
        }
      });
      return qulityStatus;
    },
    findItemQualityStatus(value) {
      let qulityStatus = true;
      if (value.inputtype === 'Radio' && !value.status) {
        qulityStatus = false;
      }
      return qulityStatus;
    },
    async submitQualityGate() {
      const qulityStatus = this.findQualityStatus();
      const payload = {
        assetid: this.plan.assetid,
        linename: this.plan.linename,
        machinename: this.machinename,
        customer: this.plan.customer,
        planid: this.plan.planid,
        lineplanid: this.plan.lineplanid,
        variant: this.plan.variant,
        model: this.plan.model,
        barcode: this.barcode,
        packbarcode: 'fetch packbard by previous station API',
        qualityresult: qulityStatus ? 'OK' : 'NOTOK',
      };
      const apiStatus = await this.submitCheckmaster({ payload });
      if (apiStatus) {
        this.setAlert({
          show: true,
          type: 'success',
          message: 'ADDED',
        });
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'EORRR',
        });
      }
    },
    async saveQualityGateResult() {
      const qulityStatus = this.findQualityStatus();
      const payload = [];
      this.packAssemblyRowItems.forEach((value) => {
        const valueStatus = this.findItemQualityStatus(value);
        let inputValue = null;
        if (value.inputtype === 'Radio') {
          inputValue = valueStatus ? 'OK' : 'NG';
        } else {
          inputValue = value.status;
        }
        payload.push({
          linename: this.plan.linename,
          machinename: this.machinename,
          planid: this.plan.planid,
          lineplanid: this.plan.lineplanid,
          customer: this.plan.customer,
          model: this.plan.model,
          variant: this.plan.variant,
          checklisttype: value.checklisttype,
          parameter: value.parameter,
          standards: value.standards,
          group: value.group,
          acceptancecriteria: value.acceptancecriteria,
          value: inputValue,
          remark: value.remark,
          barcode: this.barcode,
          qualityresult: qulityStatus ? 'OK' : 'NOTOK',
          assetid: this.plan.assetid,
        });
      });
      const apiStatus = await this.saveCheckmaster({ payload });
      if (apiStatus) {
        this.setAlert({
          show: true,
          type: 'success',
          message: 'ADDED',
        });
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'ERROR',
        });
      }
    },
    resetCheckList() {
      this.packAssemblyRowItems = [];
      console.log(this.checkmaster);
      debugger;
      this.checkmaster.forEach((value) => {
        if (value.group === this.selectedItem.modulename) {
          this.packAssemblyRowItems.push({ ...value });
        }
      });
    },
    printData() {},
  },
};
</script>
