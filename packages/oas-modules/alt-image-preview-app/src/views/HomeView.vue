<template>
  <div class="container">
    <h3><strong style="color: gray;">{{ $t('altPhotoApplication') }}</strong></h3>
    <div class="center">
      <v-row>
        <v-col cols="12">
          <v-row>
            <v-col cols="4">
              <div class="title" align="center">
                {{ $t('batteryPackBarcode') }}
              </div>
            </v-col>
            <v-col cols="5">
              <v-text-field
                dense
                outlined
                type="text"
                v-model="batteryPackBarcode"
                ref="batteryPackBarcode"
              ></v-text-field>
            </v-col>
            <v-col cols="3">
              <v-btn class="text-none mr-4 mb-4" color="secondary"
                @click="clearAllData">{{ $t('clearAll') }}
              </v-btn>
            </v-col>
          </v-row>
        </v-col>
      </v-row>
    </div>
    <div v-if="batteryPackBarcode && imageList.length">
      <v-card class="mt-4">
        <v-card-text>
          <v-carousel hide-delimiters>
            <v-carousel-item
              v-for="(item,i) in imageList"
              :key="i"
              :src="item.url"
              contain
            ></v-carousel-item>
          </v-carousel>
        </v-card-text>
      </v-card>
    </div>
    <div>
      <v-card class="mt-4">
        <v-card-text v-if="loading">
          <strong>{{ $t('loading') }}</strong>
        </v-card-text>
        <v-card-text v-if="dialog">
          <strong>{{ $t('nodatafound') }}</strong>
        </v-card-text>
      </v-card>
    </div>
  </div>
</template>

<script>
import {
  mapActions,
  mapMutations,
} from 'vuex';

export default {
  name: 'Home',
  data() {
    return {
      error: '',
      batteryPackBarcode: '',
      plan: {},
      imageList: [],
      dialog: false,
      loading: false,
    };
  },
  methods: {
    ...mapMutations('helper', ['setAlert']),
    ...mapActions('altImagePreviewApp', ['getImageData', 'getFile']),
    async fetchFileList() {
      this.loading = true;
      const query = `?query=batterypackbarcode=="${this.batteryPackBarcode}"`;
      const data = await this.getImageData(query);
      const imageData = [];
      if (data && data.length) {
        this.dialog = false;
        await Promise.all(data.map(async (d) => {
          const result = await this.getFile(d.downloadlink);
          const obj = {
            url: result,
            extension: d.extension,
          };
          imageData.push(obj);
        }));
        this.imageList = imageData;
      } else {
        this.imageList = [];
        this.dialog = true;
      }
      this.loading = false;
    },
    clearAllData() {
      this.imageList = [];
      this.batteryPackBarcode = '';
    },
  },
  watch: {
    batteryPackBarcode() {
      if (this.batteryPackBarcode !== '') {
        this.fetchFileList();
      }
    },
  },
};
</script>

<style scoped>
.container {
  text-align: center;
  padding: 5px;
  height: 100%;
  width: 100%;
}

.center {
  padding-top: 10px;
  padding-left: 20px;
  padding-right: 20px;
  padding-bottom: 0px;
  margin-top: 5px;
  border-radius: 4px;
  text-align: start;
  border: 2px solid #354493;
  background-color: #0c2dcf10;
}

p {
  margin-bottom: 0px;
 }

.wordbreak {
  word-break: break-all;
}
</style>
