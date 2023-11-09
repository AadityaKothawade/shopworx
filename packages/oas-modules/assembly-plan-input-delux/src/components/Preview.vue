<template>
  <v-dialog v-model="dialogVisible" max-width="700px">
    <v-card
    >
      <v-card-text id="home-container">
        <v-data-table
          :headers="headers"
          :items="sops"
          :items-per-page="10"
          class="transparant"
          :loading="loading"
        >
          <!-- eslint-disable-next-line -->
          <template #item.action="{ item }">
            <v-dialog
              v-model="item.dialog"
              max-width="800px"
            >
              <template v-slot:activator="{ on, attrs }">
                <v-btn
                  color="primary"
                  icon
                  v-bind="attrs"
                  v-on="on"
                >
                  <v-tooltip bottom>
                    <template v-slot:activator="{ on, attrs }">
                      <v-icon
                        v-bind="attrs"
                        v-on="on"
                      >
                        mdi-eye-outline
                      </v-icon>
                    </template>
                    <span>View</span>
                  </v-tooltip>
                </v-btn>
              </template>
              <v-card>
                <v-card-title>
                  <span class="text-h5">
                    {{ item.filename }}
                  </span>
                </v-card-title>
                <v-card-text>
                  <div
                    class="d-flex justify-center pa-5"
                    v-if="fileloading && item.extension === 'pdf'"
                  >
                    <v-progress-circular indeterminate color="primary" />
                  </div>
                  <!-- {{ showFile(item.downloadlink) }} -->
                  <span v-if="item.extension === 'pdf'">
                    <pdf
                      :src="`${item.url}`"
                      @num-pages="pdfPages = $event"
                      v-show="false"
                      v-if="item.dialog"
                      style="width: 100%; margin: 0 auto; height: 100%;"
                    />
                    <pdf
                      :src="`${item.url}`"
                      style="width: 100%; margin: 0 auto; height: 100%;"
                      v-for="i in pdfPages"
                      :page="i"
                      :key="i"
                      @progress="fileloading = true"
                      @loaded="fileloading = false"
                    />
                  </span>
                  <video
                    width="550"
                    height="240"
                    controls
                    v-else-if="item.extension === 'mp4' && item.dialog"
                  >
                    <source :src="`${item.url}`" type="video/mp4">
                  </video>
                  <img
                    :src="item.url"
                    alt="layout"
                    height="auto"
                    width="100%"
                    class="sopimg"
                    ref="layout"
                    v-else
                  />
                </v-card-text>
                <v-card-actions>
                  <v-spacer></v-spacer>
                  <v-btn
                    color="blue darken-1"
                    text
                    @click="item.dialog = false"
                  >
                    Close
                  </v-btn>
                </v-card-actions>
              </v-card>
            </v-dialog>
          </template>
        </v-data-table>
      </v-card-text>
      <v-card-actions style="background: white; justify-content: center">
        <v-btn class="primary" style="align: center;" @click="closeDialog">Close</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapActions, mapMutations } from 'vuex';
import pdf from 'vue-pdf';

export default {
  name: 'Preview',
  components: {
    pdf,
  },
  data() {
    return {
      pdfPages: 1,
      headers: [
        {
          text: 'File Name',
          align: 'start',
          sortable: false,
          value: 'filename',
        },
        {
          text: 'File Type',
          align: 'start',
          sortable: false,
          value: 'extension',
        },
        {
          text: '',
          align: 'start',
          sortable: false,
          value: 'action',
        },
      ],
      sops: [],
      loading: false,
      fileloading: false,
      countpages: true,
      dialogVisible: false,
    };
  },
  props: {
    machinename: String,
    partname: String,
  },
  mounted() {
    this.fetchFileList();
  },
  methods: {
    ...mapActions('assemblyplaninput', ['getSOPs', 'getFile']),
    ...mapMutations('helper', ['setAlert']),
    async fetchFileList() {
      this.loading = true;
      let query = '?query=type=="machine-wise-parts"%26%26module=="OAS"';
      if (this.machinename) {
        // eslint-disable-next-line
        if (this.machinename === 'Assembly') {
          query += `%26%26machinename=="${this.machinename}"`;
        }
      }
      if (this.partname) {
        // eslint-disable-next-line
        query += `%26%26partname=="${this.partname}"`;
      }
      const data = await this.getSOPs(query);
      const result = [];
      if (data) {
        await Promise.all(data.map(async (d) => {
          const url = await this.getFile(d.downloadlink);
          const obj = {
            ...d,
            url,
          };
          result.push(obj);
        }));
      }
      this.sops = result;
      this.loading = false;
    },
    openDialog() {
      this.dialogVisible = true;
    },
    closeDialog() {
      this.$emit('close-popup', this.dialogVisible);
      this.dialogVisible = false;
    },
  },
};
</script>

// <style lang="scss" scoped>
// .border-round {
//   border-radius: 10px;
// }
// </style>
