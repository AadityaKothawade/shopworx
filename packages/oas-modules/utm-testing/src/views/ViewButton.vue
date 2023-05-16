<template>
    <div>
      <v-btn class="text-none" color="secondary" :disabled="!fileData"
        @click="handleButtonClick">
          {{ $t('view') }}
      </v-btn>
      <div v-if="isShow" class="modal">
        <div v-bind:class="[isCSV ? 'csv-modal-content' : 'pdf-modal-content']">
        <v-card>
          <div id="print">
            <div  v-show="!isCSV" justify="center"
            v-for="i in numberOfPages" :key="i">
              <pdf :src="pdfSrc" :page="i"
              style="width: 60%; height: 100%; margin: 0 auto;"></pdf>
          </div>
            <table v-show="isCSV" class="mb-8 pa-2">
              <tr>
                <th v-for="item in header"
                  :key="item">{{ item }}</th>
              </tr>
              <tr v-for="(item, index) in csvData"
                :key="index">
                <th v-for="h in header"
                  :key="h">{{ item[h] }}</th>
              </tr>
            </table>
          </div>
          <div style="background-color: gray;" class="mt-4">
            <v-row class="pl-4 pr-4">
              <v-col class="text-right">
                <v-btn class="text-none mr-1"
                @click="showAndCloseView">{{ $t('cancle') }}</v-btn>
                <v-btn class="text-none" color="secondary"
                @click="printReport">{{ $t('print') }}</v-btn>
              </v-col>
            </v-row>
          </div>
        </v-card>
      </div>
    </div>
    </div>
</template>

<script>
import Printd from 'printd';
import pdf from 'vue-pdf';

export default {
  name: 'view-report-button',
  components: {
    pdf,
  },
  props: {
    fileData: {},
    isEnable: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      isShow: false,
      isCSV: false,
      pdfSrc: null,
      numberOfPages: 0,
      csvData: [],
      header: [],
      tableStyle: `
      table {
        width: 100%;
        border-collapse: collapse;
      }
      
      td, th {
        text-align: left;
        padding: 8px;
        border: 1px solid black;
      }`,
    };
  },
  mounted() {
    this.d = new Printd();
  },
  methods: {
    showAndCloseView() {
      this.isShow = !this.isShow;
    },
    printReport() {
      if (this.isCSV) {
        this.d.print(document.getElementById('print'), [this.tableStyle]);
      } else {
        this.d.print(document.getElementById('print'));
      }
    },
    async handleButtonClick() {
      this.showAndCloseView();
      const file = this.fileData.file.target.files[0];
      if (file.name.split('.')[1] === 'csv') {
        this.isCSV = true;
        const reader = new FileReader();
        reader.readAsText(file);
        reader.onload = (e) => {
          const allLines = e.target.result.split('\n');
          const lines = allLines;
          const header = lines[0].split(',');
          const output = lines.slice(1).map((line) => {
            const fields = line.split(',');
            return Object.fromEntries(header.map((h, i) => [h, fields[i]]));
          });
          this.csvData = output;
          this.header = header;
        };
      }
      if (file.name.split('.')[1] === 'pdf') {
        this.isCSV = false;
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async () => {
          this.pdfSrc = reader.result;
          const loadingTask = await pdf.createLoadingTask(this.pdfSrc).promise;
          this.numberOfPages = loadingTask.numPages;
        };
      }
    },
  },
};
</script>

<style scoped>
.modal {
  display: block;
  position: fixed;
  z-index: 1;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  overflow: auto;
  background-color: rgba(0, 0, 0, 0.4);
}

.csv-modal-content {
  background-color: #fefefe;
  margin: 5% auto;
  border: 1px solid #888;
  width: 50%;
  max-height: 80%;
}
.pdf-modal-content {
  background-color: #fefefe;
  margin: 5% auto;
  border: 1px solid #888;
  width: 50%;
  height: 80%;
  overflow-y: auto;
  overflow-x: hidden;
}

table {
  width: 100%;
}

td, th {
  text-align: left;
  padding: 8px;
}
</style>
