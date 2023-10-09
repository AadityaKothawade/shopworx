<template>
  <div class="container">
    <h3><strong style="color: gray;">{{ $t('altPhotoApplication') }}</strong></h3>
    <div class="center">
      <v-row>
        <v-col cols="5">
          <p>{{ $t('batteryPackBarcode') }}</p>
          <v-btn class="text-none mr-4 mt-8 mb-4" color="secondary"
        @click="scanQRCode()">{{ $t('scanqrcode') }}</v-btn>
        </v-col>
        <v-col cols="7">
          <p class="wordbreak">{{ $t('batteryPack') }}</p>
          <strong class="wordbreak" id="scannedbarcodedata">{{batteryPackBarcode}}</strong>
          <p>{{ $t('type') }}</p>
          <strong>{{ plan.moduledescription }}</strong>
        </v-col>
      </v-row>
    </div>
    <div>
      <v-card class="mt-4">
        <v-card-title>
          <strong>{{ $t('photos') }}</strong>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text>
          <v-row>
              <v-col cols="3" v-for="image in addImageList"
              :key="image.value.name">
                <div style="position:relative">
                  <v-img aspect-ratio="1"
                    :src="image.key"/>
                  <v-btn icon class="text-none"
                  style="position: absolute; right: 0; top: 0;
                  background-color: #35449310;">
                    <v-icon @click="onSelectImage(image)"
                      color="red">mdi-delete</v-icon>
                  </v-btn>
                </div>
              </v-col>
            </v-row>
        </v-card-text>
      </v-card>
      <v-row>
        <v-spacer></v-spacer>
        <v-btn class="text-none mr-4 mt-8 mb-4" color="secondary"
        @click="addImages('upload')">{{ $t('add') }}</v-btn>
        <v-btn class="text-none mr-4 mt-8 mb-4" color="secondary"
        @click="clearAllData">{{ $t('clearAll') }}</v-btn>
        <v-btn class="text-none mr-4 mt-8 mb-4" color="secondary"
        @click="saveImages" :disabled="!addImageList.length">
        {{ $t('save') }}</v-btn>
      </v-row>
    </div>
    <input type="file" class="d-none" multiple="multiple"
    accept="image/png, image/gif, image/jpeg"
    @change="onFileSelected" ref="upload">
  </div>
</template>

<script>
import {
  mapActions,
  mapState,
  mapMutations,
} from 'vuex';

export default {
  name: 'Home',
  data() {
    return {
      error: '',
      batteryPackBarcode: '',
      plan: {},
      addImageList: [],
      dialog: false,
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
    }
  },
  computed: {
    ...mapState('altPhotoApp', ['planning']),
  },
  methods: {
    ...mapMutations('helper', ['setAlert']),
    ...mapActions('helper', ['onQRCodeScan']),
    ...mapActions('altPhotoApp', ['postImageData', 'updateBatteryPackBarcode',
      'fetchInProgressPlanList']),
    async scanQRCode() {
      this.onQRCodeScan('this.HomeView.methods.processQRCode');
    },
    processQRCode(barcode) {
      document.getElementById('scannedbarcodedata').textContent = `${barcode}`;
    },
    showDialog() {
      this.batteryPackBarcode = '';
      this.dialog = true;
    },
    onDecode(decodeString) {
      this.batteryPackBarcode = decodeString;
      this.dialog = false;
    },
    addImages(inputRef) {
      if (document.getElementById('scannedbarcodedata').textContent) {
        const element = this.$refs[inputRef];
        element.click();
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'Please scan batterypackbarcode',
        });
      }
    },
    saveImages() {
      let count = 0;
      const batterypackbarcode = document.getElementById('scannedbarcodedata').textContent;
      this.addImageList.forEach(async (element) => {
        const param = element.value.name.split('.');
        const formData = new FormData();
        formData.append(`files_${param}`, element.value);
        const imagePayload = {
          formData,
          filename: `${param[0]}`,
          fileextension: param[param.length - 1],
          filetype: element.value.type,
          filecontent: 'image',
          assetid: this.plan.assetid,
          batterypackbarcode,
        };
        const _id = await this.postImageData(imagePayload);
        if (_id !== 0) {
          const recode = this.updateBatteryPackBarcode({
            id: _id,
            batterypackbarcode: this.batteryPackBarcode,
          });
          if (recode) {
            count += 1;
          }
        }
        if (count === this.addImageList.length) {
          this.batteryPackBarcode = '';
          this.addImageList = [];
          document.getElementById('scannedbarcodedata').textContent = '';
          this.setAlert({
            show: true,
            type: 'success',
            message: 'Successfully image upload',
          });
        }
      });
    },
    onFileSelected(event) {
      event.target.files.forEach((element) => {
        this.addImageList.push({
          key: URL.createObjectURL(element),
          value: element,
        });
      });
    },
    onSelectImage(image) {
      if (this.addImageList.includes(image)) {
        const index = this.addImageList.indexOf(image);
        if (index !== -1) {
          this.addImageList.splice(index, 1);
        }
      }
    },
    clearAllData() {
      this.addImageList = [];
      this.batteryPackBarcode = '';
      document.getElementById('scannedbarcodedata').textContent = '';
    },
  },
};
</script>

<style scoped>
.container {
  text-align: center;
  padding: 15px;
  height: 100%;
  width: 100%;
}

.center {
  padding-top: 10px;
  padding-left: 20px;
  padding-right: 20px;
  padding-bottom: 10px;
  margin-top: 10px;
  border-radius: 4px;
  text-align: start;
  border: 2px solid #354493;
  background-color: #35449310;
}

p {
  margin-bottom: 0px;
 }

.wordbreak {
  word-break: break-all;
}
</style>
