<template>
    <div>
      <v-btn class="text-none" color="secondary" :disabled="!isEnable"
        @click="handleButtonClick">
          {{ $t('view') }}
      </v-btn>
      <div v-if="isShow" class="modal">
        <div class="modal-content">
        <v-card>
        <table id="table">
          <tr>
            <th>{{ $t('parameter') }}</th>
            <th>{{ $t('expectedValue') }}</th>
            <th>{{ $t('physicalValue') }}</th>
            <th>{{ $t('okng') }}</th>
          </tr>
          <tr v-for="item in canmasters"
              :key="item._id">
              <td>{{ item.parameternname }}</td>
              <td>{{ item.expectedvaluerange }}</td>
              <td>{{ item.physicalValue }}</td>
              <td>{{ item.physicalValue !== undefined || item.physicalValue !== ''
              ? item.isValid ? $t('ok') : $t('ng') :'' }}</td>
            </tr>
        </table>
          <div style="background-color: gray;" class="mt-12">
            <v-row class="pl-4 pr-4">
              <v-col cols="6">
                <v-btn class="text-none"
                @click="showAndCloseView"
                >{{ $t('cancel') }}</v-btn>
              </v-col>
              <v-col cols="6" class="text-right">
                <v-btn class="text-none mr-1" color="secondary"
                @click="downloadReport">{{ $t('download') }}</v-btn>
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
import exportFromJSON from 'export-from-json';

export default {
  name: 'view-report-button',
  props: {
    indexRef: {
      type: String,
      default: '',
    },
    canmasters: {
      type: Array,
    },
    isEnable: {
      type: Boolean,
      default: false,
    },
    barcode: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      isShow: false,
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
    downloadReport() {
      const data = [];
      this.canmasters.forEach((item) => {
        const status = (item.isValid ? 'OK' : 'NG');
        data.push({
          Parameter: item.parameternname,
          'Expected Value': item.expectedvaluerange,
          'Physical Value': item.physicalValue,
          'OK/NG': status,
        });
      });
      const today = new Date();
      let month = today.getMonth() + 1;
      month = month < 10 ? `0${month}` : month;
      let date = today.getDate();
      date = date < 10 ? `0${date}` : date;
      const dateStr = `${today.getFullYear()}-${month}-${date}`;
      const fileName = `${this.barcode}_${this.indexRef}_${dateStr}`;
      const exportType = exportFromJSON.types.csv;
      exportFromJSON({ data, fileName, exportType });
    },
    printReport() {
      this.d.print(document.getElementById('table'), [this.tableStyle]);
    },
    handleButtonClick() {
      this.showAndCloseView();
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

.modal-content {
  background-color: #fefefe;
  margin: 10% auto;
  border: 1px solid #888;
  width: 80%;
}

table {
  width: 100%;
}

td, th {
  text-align: left;
  padding: 8px;
}
</style>
