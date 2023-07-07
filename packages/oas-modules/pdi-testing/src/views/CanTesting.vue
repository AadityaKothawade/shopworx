<template>
  <v-flex>
    <v-row>
          <v-col cols="12" md="12" sm="12">
                <v-row>
                  <v-card-text>
                    <CanTestResult :canmasters="canMasterData[can1MasterDataKey]"
                    :canId="can1MasterDataKey"
                    :isFileUploaded="canmasterStatusMap[can1MasterDataKey] !== undefined"
                    :testResult="canmasterStatusMap[can1MasterDataKey]"
                    :indexRef="can1MasterDataKey" :handleFileImport="handleFileImport"
                    :barcode="barcode">
                    </CanTestResult>
                  </v-card-text>
                </v-row>
          </v-col>
        </v-row>
  </v-flex>
</template>

<script>
import CanTestResult from './CanTestResult.vue';

export default {
  name: 'pdi-can-testing',
  components: {
    CanTestResult,
  },
  props: {
    canMasterData: Object,
    handleFileImport: Function,
    barcode: {
      type: String,
      default: '',
    },
    canmasterStatusMap: Object,
  },
  data() {
    return {
      can1MasterDataKey: {},
      can2MasterDataKeys: [],
    };
  },
  async created() {
    const sortedKeys = Object.keys(this.canMasterData).sort();
    Object.values(sortedKeys).forEach((value, index) => {
      if (index === 0) {
        this.can1MasterDataKey = value;
      } else {
        this.can2MasterDataKeys.push(value);
      }
    });
  },
};
</script>
