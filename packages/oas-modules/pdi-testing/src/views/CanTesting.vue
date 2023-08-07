<template>
  <v-flex>
    <v-row>
          <v-col cols="12" md="12" sm="12">
                <v-row>
                  <v-card-text>
                      <v-card class="pb-1 pt-1 pr-1 pl-1 mt-2">
                      <v-card-title>
                      <strong>{{ 'CAN' }}</strong>
                      </v-card-title>
                      <v-divider></v-divider>
                    <v-col v-for="key in canMasterDataKeys" :key="key">
                      <CanTestResult :canmasters="canMasterData[key]"
                      :canId="key"
                      :isFileUploaded="canmasterStatusMap[key] !== undefined"
                      :testResult="canmasterStatusMap[key]"
                      :indexRef="key" :handleFileImport="handleFileImport"
                      :barcode="barcode" :isEnableSave="isEnableSave">
                      </CanTestResult>
                    </v-col>
                    </v-card>
                  </v-card-text>
                  <v-card-text class="mt-2" v-if="!canMasterDataKeys.length">
                  No CAN Master
                  </v-card-text>
                </v-row>
          </v-col>
            <v-col cols="3">
              <v-btn class="text-none" color="secondary"
                @click="saveCANData()" :disabled="!isEnableSave">
                {{ $t(`save`) }}
              </v-btn>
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
    saveCANData: Function,
    isEnableSave: Boolean,
    barcode: {
      type: String,
      default: '',
    },
    canmasterStatusMap: Object,
  },
  data() {
    return {
      canMasterDataKeys: [],
    };
  },
  async created() {
    const sortedKeys = Object.keys(this.canMasterData).sort();
    Object.values(sortedKeys).forEach((value) => {
      this.canMasterDataKeys.push(value);
    });
  },
};
</script>
