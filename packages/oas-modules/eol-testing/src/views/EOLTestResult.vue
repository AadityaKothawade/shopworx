<template>
  <div>
    <v-card class="pb-1 pt-1 pr-1 pl-1 mt-2">
      <v-card-title>
      <strong>{{ label }}</strong>
    </v-card-title>
    <v-divider></v-divider>
    <v-card-text class="font-weight-bold">
      <v-row v-if="isDetailed=='true'">
        <v-col cols="2">
          <uploadFileButton :indexRef="indexRef"></uploadFileButton>
        </v-col>
        <v-col cols="10">
          <v-row class="mb-0 mt-0 pb-0 pt-0">
            <v-col cols="3" class="mb-0 mt-0 pt-0">{{ $t('parameter') }}</v-col>
            <v-col cols="3" class="mb-0 mt-0 pt-0">{{ $t('expectedValue') }}</v-col>
            <v-col cols="3" class="mb-0 mt-0 pt-0">{{ $t('physicalValue') }}</v-col>
            <v-col cols="3" class="mb-0 mt-0 pt-0">{{ $t('okng') }}</v-col>
          </v-row>
          <v-row class="mb-0 mt-0 pb-0 pt-0">
            <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong>BMS_HVPosRelay_status</strong>
              </v-col>
              <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong>Open</strong>
              </v-col>
              <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong>Open</strong>
              </v-col>
              <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong>OK</strong>
              </v-col>
          </v-row>
          <v-row class="mb-0 mt-0 pb-0 pt-0">
            <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong>BMS_HVstrongChargeRelay_status</strong>
              </v-col>
              <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong>Open</strong>
              </v-col>
              <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong>Open</strong>
              </v-col>
              <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong>OK</strong>
              </v-col>
          </v-row>
          <v-row class="mb-0 mt-0 pb-0 pt-0">
            <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong>BMS_HVNegRelay_status</strong>
              </v-col>
              <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong>Open</strong>
              </v-col>
              <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong>Open</strong>
              </v-col>
              <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong class="red--text">MG</strong>
              </v-col>
          </v-row>
          <v-row class="mb-0 mt-0 pb-0 pt-0">
            <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong>BMS_SOC</strong>
              </v-col>
              <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong>50%</strong>
              </v-col>
              <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong>50%</strong>
              </v-col>
              <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong>OK</strong>
              </v-col>
            </v-row>
          <v-row>
          </v-row>
        </v-col>
      </v-row>
      <v-row>
          <v-col cols="3" v-if="testResult=='false'">
            <strong class="red--text">{{ testResultMessage }}</strong>
          </v-col>
          <v-col cols="3" v-if="testResult=='true'">
            <strong class="green--text">{{ testResultMessage }}</strong>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
import uploadFileButton from './UploadButton.vue';

export default {
  name: 'eol-test-result',
  components: {
    uploadFileButton,
  },
  props: {
    label: String,
    testResultMessage: String,
    testResult: String,
    isDetailed: {
      type: String,
      default: 'true',
    },
    indexRef: {
      type: String,
      default: 'No Input Need',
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
