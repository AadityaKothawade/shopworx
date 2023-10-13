<template>
  <v-container fluid>
    <portal to="app-header">
      Customer Logo
    </portal>
    <v-card>
      <v-card-text>
        <v-row class="pt-12">
          <v-col><file-upload className="pt-6 pb-6 pl-8 pr-8"/></v-col>
          <!-- <v-col>
            <v-btn
              small
              color="success"
              class="text-none pt-6 pb-6 pl-8 pr-8"
              :to="{
                name: 'preview',
                query: {
                  tab: selectedTab,
                  module: currentModule,
                },
              }"
            >
              <v-icon small left>
                mdi-eye-outline
              </v-icon>
              Preview
            </v-btn>
          </v-col> -->
        </v-row>
      </v-card-text>
    </v-card>
  </v-container>
</template>
<script>
import { mapActions } from 'vuex';
import FileUpload from '../components/FileUpload.vue';

export default {
  data() {
    return {
      selectedFile: null,
    };
  },
  components: {
    FileUpload,
  },
  async created() {
    const success = await this.getElement();
    // debugger;
    if (!success) {
      await this.createElementAndTags();
    }
  },
  // computed: {
  //   ...mapState('user', ['me']),
  // },
  methods: {
    ...mapActions('customerLogoUpload', ['getElement', 'createElementAndTags']),
    handleFileChange(event) {
      this.selectedFile = event.target.files;
      this.uploadLogo();
    },
    uploadLogo() {
      if (this.selectedFile) {
        // debugger;
        const { siteName, id } = this.me.site[0];
        const fileName = `${siteName}-${id}-${new Date().getTime()}`;
        const param = this.selectedFile[0].name.split('.');
        const formData = new FormData();
        // const temp = this.selectedFile.type.split('/');
        // const content = contentEnum[temp[0]] || 'this.selectedFile';
        formData.append(fileName, this.selectedFile);
        const filePayload = {
          formData,
          filename: fileName,
          fileextension: param[param.length - 1].toLowerCase(),
          // itemData: elementData,
          filetype: 'image',
          // assetid: this.assetId,
          filecontent: 'image',
        };
        this.postFileData({ fileName, filePayload });
      }
    },
  },
};
</script>
