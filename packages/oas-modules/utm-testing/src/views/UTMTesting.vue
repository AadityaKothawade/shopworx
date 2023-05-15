<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card>
      <v-card-text>
        <v-row>
          <v-col cols="12" md="12" sm="12">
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
                        <v-btn class="text-none ml-4" color="secondary"
                          @click="viewFile(index)">
                          {{ $t('view') }}
                        </v-btn>
                      </v-row>
                    </v-col>
                    <v-row class="mt-3">
                      <v-col cols="3" v-if="isPassed">
                        <strong class="green--text">{{  $t('utmTestPassed') }}</strong>
                      </v-col>
                      <v-col cols="3" v-else>
                        <strong class="red--text">{{  $t('utmTestFailed') }}</strong>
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
  mapMutations,
} from 'vuex';
import UploadButton from './UploadButton.vue';

export default {
  name: 'utm-testing',
  data() {
    return {
      linename: null,
      batteryPackBarCode: '',
      assetid: '',
      filesData: {},
      isPassed: true,
    };
  },
  components: {
    UploadButton,
  },
  async created() {
    this.machinename = localStorage.getItem('selectedSubAsset');
    this.linename = localStorage.getItem('linename');
    this.assetid = localStorage.getItem('selectedAssetId');
    await this.fetchUTMMaster(this.linename);
  },
  computed: {
    ...mapState('utmTesting', ['loading', 'utmmaster', 'fileData']),
  },
  methods: {
    ...mapMutations('helper', ['setAlert']),
    ...mapActions('utmTesting', ['fetchUTMMaster', 'postFileData', 'uploadFileId']),
    viewFile(index) {
      console.log(index);
    },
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
      if (Object.keys(this.filesData).length === 3) {
        const payload = {
          qualityresult: 'OK/NOTOK',
          utmvalue: 20,
          file1_id: this.filesData[1].id,
          file2_id: this.filesData[2].id,
          file3_id: this.filesData[3].id,
          assetid: this.assetid,
        };
        await this.uploadFileId(payload);
        console.log(payload);
      }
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
