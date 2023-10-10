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
    async submitQuantity() {
      if (await this.$root.$confirm.open(
        `${this.selectedProductionData.materialdescription} Material`,
        `Are you sure you want to release this material to ${this.assemblyChecked ? 'Assembly' : 'Production'} ?`,
      )) {
        this.$emit('quantity-selected', this.listofbins);
        this.dialogVisible = false;
      }
    },
    openDialog() {
      if (Object.keys(this.selectedProductionData).length > 0) {
        this.availableQuantity = parseInt(this.selectedProductionData.requirementquantity, 10);
        if (this.selectedProductionData.balancequantity === 0
          || this.selectedProductionData.balancequantity === undefined
          || this.selectedProductionData.balancequantity === null) {
          this.balanceQuantity = parseInt(this.selectedProductionData.requirementquantity, 10);
        } else {
          this.balanceQuantity = parseInt(this.selectedProductionData.balancequantity, 10);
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
        + parseInt(item1.materialIssuedQuantity, 10), 0);
      console.log('listofbins', this.listofbins);
      const nonzerovalues = this.listofbins.findIndex((obj) => obj.materialIssuedQuantity === 0 || obj.materialIssuedQuantity === '0');
      console.log('nonzerovalues', nonzerovalues);
      if (totalmaterialissued <= this.balanceQuantity && nonzerovalues < 0) {
        this.submitted = false;
        this.alert.show = false;
      } else {
        this.submitted = true;
        this.alert = {
          show: true,
          text: `Sum of bin quantity should be less than total quantity ${this.balanceQuantity}.`,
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
              materialIssuedQuantity: parseInt(this.selectedProductionData.balancequantity
                !== undefined ? this.selectedProductionData.balancequantity
                : this.selectedProductionData.requirementquantity, 10),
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
