<template>
  <v-container fluid>
    <portal to="app-header">
      {{ $t('customerLogoUpload.title') }}
    </portal>
    <v-card>
      <v-card-text>
        <v-row class="pt-12">
           <v-col><file-upload/></v-col>
          <v-col>
            <div v-if="url">
              <h1> {{ $t('customerLogoUpload.preview') }}</h1>
              <img
                :src="url"
                alt="layout"
                height="auto"
                width="100%"
                class="sopimg mt-4"
                ref="layout"
              />
            </div>
            <div v-else>
               <h1>{{ $t('customerLogoUpload.noLogoFound') }}</h1>
            </div>
          </v-col>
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
import { mapState, mapActions } from 'vuex';
import FileUpload from '../components/FileUpload.vue';

export default {
  data() {
    return {
      selectedFile: null,
      url: null,
    };
  },
  components: {
    FileUpload,
  },
  computed: {
    ...mapState('user', ['me']),
  },
  watch: {
    me: {
      immediate: true,
      handler(val) {
        this.getLogo(val);
      },
    },
  },
  async created() {
    const success = await this.getElement();
    if (!success) {
      await this.createElementAndTags();
    }
    await this.getLogo(this.me);
  },
  // computed: {
  //   ...mapState('user', ['me']),
  // },
  methods: {
    ...mapActions('customerLogoUpload', ['getElement', 'createElementAndTags', 'getFile']),
    async getLogo(me) {
      let downloadLink = null;
      if (me) {
        downloadLink = me.site[0].siteIconUrl;
      }
      if (downloadLink) {
        this.url = await this.getFile(downloadLink);
      }
    },
    handleFileChange(event) {
      this.selectedFile = event.target.files;
      this.uploadLogo();
    },
    uploadLogo() {
      if (this.selectedFile) {
        // debugger;
        const { siteName, id } = this.me.site[0];
        const fileName = `${siteName}-${id}}`;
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
