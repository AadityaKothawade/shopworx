<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card>
      <v-card-text>
        <v-row>
          <v-col cols="3" md="2" sm="4" style="border-right:1px;">
          </v-col>
          <v-col cols="12" md="10" sm="8">
            <v-row>
              <v-col cols="12">
                <v-card class="pa-1">
                  <v-card-title>
                    <strong>{{ $t('utmTest') }}</strong>
                  </v-card-title>
                  <v-divider></v-divider>
                  <v-card-text class="mt-n4">
                    <v-col v-for="(index) in 3" :key="index">
                      <v-row class="mt-2">
                        <v-col cols="3" class="pa-0">
                          <UploadButton v-if="index < 3" :btnName="$t('uploadCSVResult')+' '+index"
                          :indexRef="index" :handleFileImport="handleFileImport">
                          </UploadButton>
                          <UploadButton v-else :btnName="$t('uploadTestResultsPDF')"
                          :indexRef="index" :handleFileImport="handleFileImport">
                          </UploadButton>
                        </v-col>
                        <ViewButton class="ml-4"
                        :fileData="filesData[index]"></ViewButton>
                      </v-row>
                    </v-col>
                    <v-row class="mt-3">
                      <v-col cols="3" v-if="isPassed">
                        <strong class="green--text">{{  $t('utmTestPassed') }}</strong>
                      </v-col>
                      <v-col cols="3" v-if="isPassed === false">
                        <strong class="red--text">{{  $t('utmTestFailed') }}</strong>
                      </v-col>
                    </v-row>
                    <v-row class="mt-3">
                      <v-col cols="3" class="pa-3">
                        <v-btn class="text-none mt-2" color="secondary" @click="newCycle">
                          {{ $t('newCycle') }}
                        </v-btn>
                      </v-col>
                    </v-row>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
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
import UploadButton from './UploadButton.vue';
import ViewButton from './ViewButton.vue';

export default {
  name: 'utm-testing',
  data() {
    return {
      linename: null,
      assetid: '',
      filesData: {},
      isPassed: null,
    };
  },
  components: {
    UploadButton,
    ViewButton,
  },
  async created() {
    this.machinename = localStorage.getItem('selectedSubAsset');
    this.linename = localStorage.getItem('linename');
    this.assetid = localStorage.getItem('selectedAssetId');
    await this.fetchUTMMaster(this.linename);
  },
  computed: {
    ...mapState('utmTesting', ['loading', 'utmmaster', 'fileData']),
    ...mapState('helper', ['selectedSubAsset', 'selectedOperator']),
  },
  methods: {
    ...mapActions('utmTesting', ['fetchUTMMaster', 'postFileData', 'uploadFileId']),
    async handleFileImport(inputRef, uploadedFile) {
      const file = uploadedFile.target.files[0];
      const param = file.name.split('.');
      const formData = new FormData();
      formData.append(`files_${param}`, file);
      const filetype = 'file';
      const filePayload = {
        formData,
        filename: `${param[0]}`,
        fileextension: param[param.length - 1],
        filetype,
        filecontent: 'file',
        assetid: this.assetid,
      };
      await this.postFileData({ filePayload });
      this.filesData[inputRef] = {
        id: this.fileData.id,
        file: uploadedFile,
      };
      this.filesData = { ...this.filesData };
      if (Object.keys(this.filesData).length === 3) {
        const reader = new FileReader();
        reader.readAsText(this.filesData[2].file.target.files[0]);
        reader.onload = async (e) => {
          const allLines = e.target.result.split('\n');
          const lines = allLines;
          const header = lines[7].split(',');
          const output = lines.slice(10).map((line) => {
            line = line.replaceAll('\r', '');
            line = line.replaceAll('"', '');
            const fields = line.split(',');
            return Object.fromEntries(header.map((h, i) => [h.replaceAll('"', '').toLowerCase(), fields[i]]));
          });
          let maxValue = output[0]['load kn'];
          let maxLoadObj = output[0];
          for (let i = 0; i < output.length; i += 1) {
            if (output[i]['load kn'] > maxValue) {
              maxValue = output[i]['load kn'];
              maxLoadObj = output[i];
            }
          }
          this.isPassed = maxLoadObj['load kn'] > this.utmmaster[0].minvalue;
          const payload = {
            dispmm: maxLoadObj['disp. mm'],
            utmload: maxLoadObj['load kn'],
            timeinsec: maxLoadObj['time sec.\r'],
            minvalue: this.utmmaster[0].minvalue,
            qualityresult: maxLoadObj['load kn'] > this.utmmaster[0].minvalue ? 'OK' : 'NG',
            file1_id: this.filesData[1].id,
            file2_id: this.filesData[2].id,
            file3_id: this.filesData[3].id,
            assetid: this.assetid,
            operatorname: this.selectedOperator.operatorname,
            operatorcode: this.selectedOperator.operatorcode,
          };
          await this.uploadFileId(payload);
        };
      }
    },
    async newCycle() {
      this.filesData = {};
      this.isPassed = null;
    },
  },
};
</script>

<style scoped>

.red--text {
  color: red;
}
.green--text {
  color: green;
}
</style>
