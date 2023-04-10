<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card>
      <v-card-text>
        <v-row>
          <v-col cols="2">
            <v-row>
              <v-col cols="12">
                <strong>{{ $t('eolTesting') }}</strong>
              </v-col>
              <v-col cols="12">
                <pre><strong>{{ $t('batteryPack') }}</strong></pre>
                <pre><strong>12345-65214-8563</strong></pre>
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>Challenger IV</strong></pre>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="10">
            <v-row>
              <v-tabs v-model="tab" background-color="primary" dark>
                <v-tab v-for="n in tabs" :key="n"> {{ n }}
                </v-tab>
              </v-tabs>
            </v-row>
            <v-tabs-items v-model="tab" class="mt-4 pt-0">
              <v-tab-item v-for="n in tabs" :key="n">
                <v-row>
                  <v-card-text>
                    <EOLTestResult v-for="(value, key) in canmasterMapList"
                      :handleFileImport="handleFileImport" :key="key"
                      testResult="false" :canmasters="value" :indexRef='key'></EOLTestResult>
                    <EOLTestResult label='RPTest' testResultMessage='RP Test passed'
                      testResult="true" isDetailed="false"></EOLTestResult>
                  </v-card-text>
                </v-row>
              </v-tab-item>
            </v-tabs-items>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-flex>
</template>
<script>
import {
  mapState,
  mapActions,
} from 'vuex';

import EOLTestResult from './EOLTestResult.vue';

export default {
  name: 'eol-testing',
  components: {
    EOLTestResult,
  },
  data() {
    return {
      canmasterMapList: {},
      tabs: ['Channel 1', 'Channel 2', 'Channel 3', 'Channel 4'],
      selectedItem: 'Moudule A',
      tab: null,
    };
  },
  async created() {
    await this.fetchCamsMasters();
    this.canmasterMapList = this.setCanMasterData(this.canmasters);
  },
  computed: {
    ...mapState('eolTesting', ['loading', 'canmasters']),
  },
  methods: {
    ...mapActions('eolTesting', ['fetchCamsMasters']),
    reset() {
      this.productCode = null;
      this.setProductDetails(null);
      this.setSavedChecklist([]);
    },
    handleFileImport(inputRef, fileData) {
      console.log(fileData);
      console.log(inputRef);
      const canList = this.canmasterMapList[inputRef];
      const uploadData = {};
      for (let index = 0; index < fileData.length; index += 1) {
        const currentRow = fileData[index];
        uploadData[currentRow.Direction] = currentRow.Timesteamp;
      }
      const updatedCanMasterList = [];
      for (let index = 0; index < canList.length; index += 1) {
        const canItem = canList[index];
        const updatedCanItem = { ...canItem, physicalValue: uploadData[canItem.parameternname] };
        console.log(updatedCanItem);
        updatedCanMasterList.push(updatedCanItem);
      }
      this.canmasterMapList[inputRef] = updatedCanMasterList;
    },
    setCanMasterData(canmasters) {
      const canmasterMap = {};
      if (canmasters && canmasters.length > 0) {
        for (let index = 0; index < canmasters.length; index += 1) {
          const canMaster = canmasters[index];
          const can = canMaster.cannumber;
          let canList = canmasterMap[can];
          if (!canList) {
            canList = [];
          }
          canList.push(canMaster);
          canmasterMap[can] = canList;
        }
      }
      return canmasterMap;
    },
  },
};
</script>
