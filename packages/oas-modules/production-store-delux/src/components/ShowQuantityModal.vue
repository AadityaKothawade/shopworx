<template>
  <v-dialog v-model="dialogVisible" max-width="500px">
    <v-card>
      <v-card-text class="text-center">
        <v-row class="mt-1">
          <v-col cols="12">
            <span><b>Total Quantity: {{ availableQuantity }}</b></span>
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
    };
  },
  props: {
    showModal: Boolean,
    selectedProductionData: Object,
    binQuantity: Number,
  },
  methods: {
    submitQuantity() {
      this.$emit('quantity-selected', this.listofbins);
      this.dialogVisible = false;
    },
    openDialog() {
      if (Object.keys(this.selectedProductionData).length > 0) {
        this.availableQuantity = parseInt(this.selectedProductionData.requirementquantity, 10);
        this.submitted = true;
        this.dialogVisible = true;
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
      if (totalmaterialissued <= this.availableQuantity && nonzerovalues < 0) {
        this.submitted = false;
      } else {
        this.submitted = true;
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
          const obj = {
            id: i,
            materialIssuedQuantity: parseInt(this.selectedProductionData.totaldispatchedquantity
              !== undefined ? this.selectedProductionData.totaldispatchedquantity : 0, 10),
          };
          range.push(obj);
        }
      }
      return range;
    },
  },
};
</script>
