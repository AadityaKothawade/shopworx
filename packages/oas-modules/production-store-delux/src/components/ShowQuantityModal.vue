<template>
  <v-dialog v-model="dialogVisible" max-width="500px">
    <v-card>
      <v-card-text class="text-center">
        <v-row class="mt-1">
          <v-col cols="6">
            <span><b>Total Quantity: {{ availableQuantity }}</b></span>
          </v-col>
          <v-col cols="6">
            <span><b>Balance Quantity: {{ balanceQuantity }}</b></span>
          </v-col>
        </v-row>
      </v-card-text>
      <div v-for="(item,index) in listofbins" :key="index">
        <span class="pl-2">Bin No {{index === 0 ? index+1 : index+1}}</span>
        <v-card-text>
          <v-text-field v-model="item.materialIssuedQuantity" type="number" min="1"
            label="Materia Issue Quantity"
            @change="validForm(item, index)"
            outlined
          >
          </v-text-field>
        </v-card-text>
      </div>
      <v-card-actions v-if="alert.show">
        <v-alert
          text
          border="left"
          outlined
          width="100%"
          :type="alert.type"
          ref="alert"
        >
          {{ alert.text }}
        </v-alert>
      </v-card-actions>
      <v-card-actions>
        <v-btn color="primary"
          :disabled="submitted"
          @click="submitQuantity"
        >Submit
        </v-btn>
        <v-btn @click="closeDialog">Close</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapActions } from 'vuex';

export default {
  data() {
    return {
      submitted: false,
      dialogVisible: false,
      availableQuantity: 0,
      balanceQuantity: 0,
      alert: {
        show: false,
        text: '',
        type: '',
      },
    };
  },
  props: {
    showModal: Boolean,
    selectedProductionData: Object,
    binQuantity: Number,
    assemblyChecked: Boolean,
  },
  methods: {
    ...mapActions('productionstore', ['fetchLatestAssemblyRecord']),
    async submitQuantity() {
      if (await this.$root.$confirm.open(
        `${this.selectedProductionData.materialdescription} Material`,
        `Are you sure you want to release this material to ${this.assemblyChecked ? 'Assembly' : 'Production'} ?`,
      )) {
        this.$emit('quantity-selected', this.listofbins);
        this.dialogVisible = false;
      }
    },
    async openDialog() {
      if (Object.keys(this.selectedProductionData).length > 0) {
        // const findAssemblyRecords = await this.fetchLatestAssemblyRecord(
        //   this.selectedProductionData
        //     .productionorderno,
        // );
        // console.log('findAssemblyRecords', findAssemblyRecords);
        this.availableQuantity = parseFloat(this.selectedProductionData.requirementquantity);
        if (this.selectedProductionData.balancequantity === 0
          || this.selectedProductionData.balancequantity === undefined
          || this.selectedProductionData.balancequantity === null) {
          this.balanceQuantity = parseFloat(this.selectedProductionData.requirementquantity);
        } else {
          this.balanceQuantity = parseFloat(this.selectedProductionData.balancequantity);
        }
        if (this.binQuantity !== 1) {
          this.validForm();
        }
        this.dialogVisible = true;
        this.alert.show = false;
      }
    },
    closeDialog() {
      this.$emit('close-popup', this.dialogVisible);
      this.dialogVisible = false;
    },
    validForm() {
      const totalmaterialissued = this.listofbins.reduce((total, item1) => total
        + parseFloat(item1.materialIssuedQuantity), 0);
      const nonzerovalues = this.listofbins.findIndex((obj) => obj.materialIssuedQuantity === 0 || obj.materialIssuedQuantity === '0');
      if (totalmaterialissued <= parseFloat(this.balanceQuantity) && nonzerovalues < 0) {
        this.submitted = false;
        this.alert.show = false;
      } else {
        this.submitted = true;
        this.alert = {
          show: true,
          text: `Sum of bin quantity should be less than total quantity ${parseFloat(this.balanceQuantity)}.`,
          type: 'info',
        };
      }
    },
  },
  computed: {
    listofbins() {
      const start = 1; // Starting number
      const end = this.binQuantity; // Ending number
      const range = [];
      for (let i = start; i <= end; i += 1) {
        if (Object.keys(this.selectedProductionData).length > 0) {
          if (end === 1) {
            const obj = {
              id: i,
              materialIssuedQuantity: parseFloat(this.selectedProductionData.balancequantity
                !== undefined ? parseFloat(this.selectedProductionData.balancequantity)
                : parseFloat(this.selectedProductionData.requirementquantity)),
            };
            range.push(obj);
          } else {
            const obj = {
              id: i,
              materialIssuedQuantity: 0,
            };
            range.push(obj);
          }
        }
      }
      return range;
    },
  },
};
</script>
