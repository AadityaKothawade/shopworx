<template>
  <div>
    <v-card class="pb-1 pt-1 pr-1 pl-1 mt-2">
      <v-card-title>
      <strong>{{ indexRef }}</strong>
    </v-card-title>
    <v-divider></v-divider>
    <v-card-text class="font-weight-bold">
      <v-row v-if="isDetailed">
        <v-col cols="3" md="2" sm="3">
          <uploadFileButton :indexRef="indexRef" :tabId="tabId"
          :isEnable="barcode !== ''"
          :handleFileImport="handleFileImport"></uploadFileButton>
          <viewButton class="mt-2" :indexRef="indexRef" :tabId="tabId"
          :isEnable="isFileUploaded" :canmasters="canmasters"
          :barcode="barcode"
          :handleFileImport="handleFileImport"></viewButton>
        </v-col>
        <v-col cols="12" md="10" sm="12">
          <v-row class="mb-0 mt-0 pb-0 pt-0">
            <v-col cols="4" class="mb-0 mt-0 pt-0">{{ $t('parameter') }}</v-col>
            <v-col cols="3" class="mb-0 mt-0 pt-0">{{ $t('expectedValue') }}</v-col>
            <v-col cols="3" class="mb-0 mt-0 pt-0">{{ $t('physicalValue') }}</v-col>
            <v-col cols="2" class="mb-0 mt-0 pt-0">{{ $t('okng') }}</v-col>
          </v-row>
          <v-row class="mb-0 mt-0 pb-0 pt-0" v-for="canmaster in canmasters"
          :key="canmaster._id">
            <v-col cols="4" class="mb-0 mt-0 pb-0 pt-0">
                <strong>{{ canmaster.parameternname }}</strong>
              </v-col>
              <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong>{{ canmaster.expectedvaluerange }}</strong>
              </v-col>
              <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong>
                  {{ canmaster.physicalValue }}</strong>
              </v-col>
              <v-col cols="2" class="mb-0 mt-0 pb-0 pt-0">
                <strong
                v-if="!canmaster.physicalValue"></strong>
                <strong
                v-else-if="canmaster.isValid">OK</strong>
                <strong v-else class="red--text">NG</strong>
              </v-col>
          </v-row>
        </v-col>
      </v-row>
      <v-row>
          <v-col cols="3" v-if="testResult && testResult[indexRef]==false">
            <strong class="red--text">{{ testResultMessage }}</strong>
          </v-col>
          <v-col cols="3" v-if="testResult && testResult[indexRef]==true">
            <strong class="green--text">{{ indexRef }} Passed</strong>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
import uploadFileButton from './UploadButton.vue';
import viewButton from './ViewButton.vue';

export default {
  name: 'eol-test-result',
  components: {
    uploadFileButton,
    viewButton,
  },
  props: {
    canmasters: {
      type: Array,
    },
    testResultMessage: String,
    testResult: {
      type: Object,
    },
    isDetailed: {
      type: Boolean,
      default: true,
    },
    indexRef: {
      type: String,
      default: '',
    },
    handleFileImport: {
      type: Function,
    },
    tabId: {
      type: String,
      default: '',
    },
    barcode: {
      type: String,
      default: '',
    },
    isFileUploaded: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      select: null,
    };
  },
  methods: {
  },
};
</script>

<style>

.red--text {
  color: red;
}
.green--text {
  color: green;
}
</style>
