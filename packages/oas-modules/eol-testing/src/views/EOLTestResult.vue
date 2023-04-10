<template>
  <div>
    <v-card class="pb-1 pt-1 pr-1 pl-1 mt-2">
      <v-card-title>
      <strong>{{ indexRef }}</strong>
    </v-card-title>
    <v-divider></v-divider>
    <v-card-text class="font-weight-bold">
      <v-row v-if="isDetailed">
        <v-col cols="2">
          <uploadFileButton :indexRef="indexRef"
          :handleFileImport="handleFileImport"></uploadFileButton>
        </v-col>
        <v-col cols="10">
          <v-row class="mb-0 mt-0 pb-0 pt-0">
            <v-col cols="3" class="mb-0 mt-0 pt-0">{{ $t('parameter') }}</v-col>
            <v-col cols="2" class="mb-0 mt-0 pt-0">{{ $t('expectedMinValue') }}</v-col>
            <v-col cols="2" class="mb-0 mt-0 pt-0">{{ $t('expectedMaxValue') }}</v-col>
            <v-col cols="3" class="mb-0 mt-0 pt-0">{{ $t('physicalValue') }}</v-col>
            <v-col cols="2" class="mb-0 mt-0 pt-0">{{ $t('okng') }}</v-col>
          </v-row>
          <v-row class="mb-0 mt-0 pb-0 pt-0" v-for="canmaster in canmasters"
          :key="canmaster._id">
            <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong>{{ canmaster.parameternname }}</strong>
              </v-col>
              <v-col cols="2" class="mb-0 mt-0 pb-0 pt-0">
                <strong>{{ canmaster.minvalue }}</strong>
              </v-col>
              <v-col cols="2" class="mb-0 mt-0 pb-0 pt-0">
                <strong>{{ canmaster.maxvalue }}</strong>
              </v-col>
              <v-col cols="3" class="mb-0 mt-0 pb-0 pt-0">
                <strong>
                  {{ canmaster.physicalValue }}</strong>
              </v-col>
              <v-col cols="2" class="mb-0 mt-0 pb-0 pt-0">
                <strong
                v-if="!canmaster.physicalValue"></strong>
                <strong
                v-else-if="canmaster.parshValue <=  canmaster.maxvalue
                && canmaster.parshValue >=  canmaster.minvalue">OK</strong>
                <strong v-else class="red--text">NG</strong>
              </v-col>
          </v-row>
        </v-col>
      </v-row>
      <v-row>
          <v-col cols="3" v-if="testResult==false">
            <strong class="red--text">{{ testResultMessage }}</strong>
          </v-col>
          <v-col cols="3" v-if="testResult==true">
            <strong class="green--text">{{ indexRef }} Passed</strong>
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
    canmasters: {
      type: Array,
    },
    testResultMessage: String,
    testResult: {
      type: Boolean,
      default: false,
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
