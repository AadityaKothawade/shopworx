<template>
  <div class="container">
    <h3><strong style="color: gray;">{{ $t('altPhotoApplication') }}</strong></h3>
    <div class="center">
      <v-row>
        <v-col cols="7">
          <p>{{ $t('batteryPackBarcode') }}</p>
          <v-text-field outlined dense v-model="batteryPackBaroce"></v-text-field>
        </v-col>
        <v-col cols="5">
          <p>{{ $t('batteryPack') }}</p>
          <strong>{{ batteryPack }}</strong>
          <p>{{ $t('type') }}</p>
          <strong>{{ type }}</strong>
        </v-col>
      </v-row>
    </div>
    <div class="scanner">
      <p v-if = error>{{ error }}</p>
      <qrcode-stream @init="onInit" @decode="onDecode"></qrcode-stream>
    </div>
    <div>
      <v-card class="mt-4">
        <v-card-title>
          <strong>{{ $t('photos') }}</strong>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text>
          <v-row>
              <v-col cols="3" v-for="image in addImageList" :key="image.value.name">
                <div style="position:relative">
                  <v-img @click="onSelectImage(image)" aspect-ratio="1"
                  :src="image.key"/>
                  <v-icon v-if="selectedImageList.includes(image)"
                  color="red"
                  style="position: absolute; right: 0; top: 0">
                    mdi-delete</v-icon>
                </div>
              </v-col>
            </v-row>
        </v-card-text>
      </v-card>
      <v-row>
        <v-spacer></v-spacer>
        <v-btn class="text-none mr-4 mt-8 mb-4" color="secondary"
        @click="addImages('uplode')">{{ $t('add') }}</v-btn>
        <v-btn icon class="text-none mr-4 mt-8 mb-4" @click="deleteSelectedImage"><v-icon
        >mdi-delete</v-icon></v-btn>
        <v-btn class="text-none mr-4 mt-8 mb-4" color="secondary"
        @click="saveImages">{{ $t('save') }}</v-btn>
      </v-row>
    </div>
    <input type="file" class="d-none" multiple="multiple"
    accept="image/png, image/gif, image/jpeg"
    @change="onFileSelected" ref="uplode">
  </div>
</template>
<script>
import {
  mapActions,
  mapState,
} from 'vuex';

export default {
  name: 'Home',
  data() {
    return {
      error: '',
      batteryPackBaroce: '',
      batteryPack: '123456789-123456789-1234567',
      type: 'Type 1',
      plan: {},
      addImageList: [],
      selectedImageList: [],
    };
  },
  async created() {
    this.stationname = localStorage.getItem('selectedSubAsset');
    this.linename = localStorage.getItem('linename');
    const response = await this.fetchInProgressPlanList({
      stationname: this.stationname, linename: this.linename,
    });
    if (response) {
      this.plan = this.planning;
    }
  },
  computed: {
    ...mapState('altPhotoApp', ['planning']),
  },
  methods: {
    ...mapActions('altPhotoApp', ['postImageData', 'updateBatteryPackBarcode',
      'fetchInProgressPlanList']),
    async onInit(promise) {
      try {
        const { capabilities } = await promise;
        console.log(capabilities);
      } catch (error) {
        if (error.name === 'NotAllowedError') {
          this.emit = 'user denied camera access permisson';
        } else if (error.name === 'NotFoundError') {
          this.emit = 'no suitable camera device installed';
        } else if (error.name === 'NotSupportedError') {
          this.emit = 'page is not served over HTTPS (or localhost)';
        } else if (error.name === 'NotReadableError') {
          this.emit = 'maybe camera is already in use';
        } else if (error.name === 'OverconstrainedError') {
          this.emit = 'did you requested the front camera although there is none?';
        } else if (error.name === 'StreamApiNotSupportedError') {
          this.emit = 'browser seems to be lacking features';
        }
      } finally {
        // hide loading indicator
      }
    },
    onDecode(decodeString) {
      this.batteryPackBaroce = decodeString;
    },
    addImages(inputRef) {
      const element = this.$refs[inputRef];
      element.click();
    },
    saveImages() {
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
          batterypackbarcode: this.batteryPackBaroce,
        };
        const _id = await this.postImageData(imagePayload);
        if (_id !== 0) {
          this.updateBatteryPackBarcode({
            id: _id,
            batterypackbarcode: this.batteryPackBaroce,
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
      if (this.selectedImageList.includes(image)) {
        const index = this.selectedImageList.indexOf(image);
        if (index !== -1) {
          this.selectedImageList.splice(index, 1);
        }
      } else {
        this.selectedImageList.push(image);
      }
    },
    async deleteSelectedImage() {
      await this.selectedImageList.forEach((element) => {
        if (this.addImageList.includes(element)) {
          const index = this.addImageList.indexOf(element);
          if (index !== -1) {
            this.addImageList.splice(index, 1);
          }
        }
      });
    },
  },
};
</script>

<style scoped>
.scanner {
  margin-left: auto;
  margin-right: auto;
  margin-top: 15px;
  width: 50%;
}

.container {
  text-align: center;
  padding: 15px;
  height: 100%;
  width: 100%;
}

.center {
  padding: 5px;
  margin-top: 10px;
  text-align: start;
  border: 2px solid gray;
  background-color: rgb(215, 215, 215);
}

p {
  margin-bottom: 0px;
 }
</style>
