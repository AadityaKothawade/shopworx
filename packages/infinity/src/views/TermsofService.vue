<template>
  <div>
    <v-dialog v-model="popupOpen" max-width="750px" max-Height="550px">
      <v-card>
        <v-card-text>
          <iframe title="" v-if="docUrl" :src="docUrl" width="700px" height="550px">
            <!-- <pdf :src="docUrl" style="width: 100%; margin: 0 auto;" /> -->
          </iframe>
        </v-card-text>
        <v-card-actions class="justify-center">
          <v-btn color="primary" @click="closePopup">Close</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>

import { mapState, mapMutations } from 'vuex';
// import pdf from 'vue-pdf';

export default {
  name: 'TermsofService',
  data() {
    return {
      popupOpen: false,
      docUrl: '',
      fileloading: false,
    };
  },
  watch: {
    termsService() {
      console.log('adas', this.termsService);
      if (this.termsService) {
        this.loadPdfData();
        this.popupOpen = true;
      } else {
        this.popupOpen = false;
      }
    },
  },
  computed: {
    ...mapState('helper', ['termsService']),
  },
  methods: {
    ...mapMutations('helper', ['setTermsServices']),
    closePopup() {
      this.setTermsServices(false);
    },
    loadPdfData() {
      const pdfData = '/assets/ShopWorx EULA SaaS v0.4.pdf#zoom=80#toolbar=0';
      this.docUrl = pdfData;
    },
  },
  beforeDestroy() {
    this.setTermsServices(false);
    this.popupOpen = false;
  },
};
</script>
