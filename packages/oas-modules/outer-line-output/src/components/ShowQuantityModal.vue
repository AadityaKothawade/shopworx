<template>
  <v-dialog v-model="dialogVisible" max-width="500px">
    <v-card>
      <v-card-text class="text-center">
        <v-row class="mt-1">
          <v-col cols="6">
            <span><b>Total Quantity: {{ availableQuantity }}</b></span>
          </v-col>
          <v-col cols="6">
            <span><b>Issued Quantity: {{ issuedQuantity }}</b></span>
          </v-col>
        </v-row>
      </v-card-text>
      <v-card-text>
        <v-text-field v-model="productionMaterial" type="number" min="1"
          label="Production Material"
          :disabled="previousOuterlineRecord.producedquantity > 0
            && previousOuterlineRecord.isrejectionentered === false"
          outlined
        >
        </v-text-field>
      </v-card-text>
       <v-card-text v-if="previousOuterlineRecord.producedquantity > 0
            && previousOuterlineRecord.isrejectionentered === false">
        <div v-for="(entry, index) in reasonsList" :key="index" class="reason-entry">
          <v-row>
            <v-col cols="4">
              <v-text-field v-model="entry.rejectionQuantity" type="number" min="1"
                label="Rejected Material"
                @change="validForm()"
                outlined
              >
              </v-text-field>
            </v-col>
            <v-col cols="6" class="mt-2">
              <v-select
                dense
                outlined
                return-object
                item-text="reasonname"
                v-model="entry.selectedReason"
                @change="validForm()"
                :items="listofReasons"
                :label="$t('reasons')"
              ></v-select>
            </v-col>
            <v-col cols="1" class="mt-2">
              <v-btn style="min-width: fit-content;" @click="removeReason(index)"
                class="remove-button" color="error">
                <v-icon center small>mdi-close</v-icon>
              </v-btn>
            </v-col>
          </v-row>
        </div>
        <div>
          <v-btn @click="addReason" class="add-button" color="primary">
            <v-icon left small>mdi-plus</v-icon>
            Add
          </v-btn>
        </div>
      </v-card-text>
       <v-card-text v-if="alert.show">
        <v-alert
          text
          border="left"
          outlined
          width="100%"
          :type="alert.type"
        >
          {{ alert.text }}
        </v-alert>
      </v-card-text>
      <v-card-actions>
        <v-btn color="primary"
          :disabled="submitted"
          @click="submitQuantity"
        >Submit
        </v-btn>
        <v-btn color="secondary"
          :disabled="finished"
          v-if="previousOuterlineRecord.isrejectionentered === false"
          @click="submitRejectionQuantity"
          >Finish
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';

export default {
  data() {
    return {
      submitted: false,
      dialogVisible: false,
      availableQuantity: 0,
      issuedQuantity: 0,
      productionQuantity: 0,
      productionMaterial: 0,
      rejectionMaterial: 0,
      balancedQuantity: 0,
      remainingQuantity: 0,
      finished: false,
      listofReasons: [],
      selectedReason: {},
      alert: {
        show: false,
        text: '',
        type: '',
      },
      reasonsList: [{ rejectionQuantity: '', selectedReason: null }],
    };
  },
  props: {
    selectedProductionData: {
      type: Object,
      required: true,
    },
  },
  async created() {
    const reasonsData = await this.fetchRejectionReasons();
    if (reasonsData) {
      this.listofReasons = reasonsData;
    }
  },
  computed: {
    ...mapState('outerlineoutput', ['previousOuterlineRecord']),
  },
  methods: {
    ...mapMutations('outerlineoutput', ['setPreviousOuterlineRecord']),
    ...mapActions('outerlineoutput', ['fetchRejectionReasons']),
    addReason() {
      const findEmptyField = this.reasonsList.findIndex((obj) => obj.selectedReason === null || obj.rejectionQuantity === '');
      if (findEmptyField < 0) {
        const sumOfQuantity = this.reasonsList.reduce((sum, item) => sum
          + parseInt(item.rejectionQuantity, 10), 0);
        if (sumOfQuantity <= parseInt(this.productionMaterial, 10)) {
          this.reasonsList.push({ rejectionQuantity: '', selectedReason: null });
          this.alert.show = false;
        } else {
          this.alert = {
            show: true,
            text: 'Rejection quantity should be less than Production quantity',
            type: 'error',
          };
        }
      } else {
        this.alert = {
          show: true,
          text: 'Please enter rejection quantity and select reason.',
          type: 'error',
        };
      }
    },
    removeReason(index) {
      this.reasonsList.splice(index, 1);
    },
    submitQuantity() {
      this.$emit('quantity-selected', parseInt(this.productionMaterial, 10), parseInt(this.rejectionMaterial, 10),
        parseInt(this.remainingQuantity, 10));
      this.dialogVisible = false;
    },
    openDialog() {
      if (Object.keys(this.selectedProductionData).length > 0) {
        this.availableQuantity = parseInt(this.selectedProductionData.requirementquantity, 10);
        this.issuedQuantity = parseInt(this.selectedProductionData.producedquantity, 10);
        this.balancedQuantity = parseInt(this.selectedProductionData.balancequantity, 10);
        if (this.previousOuterlineRecord && Object.keys(this.previousOuterlineRecord).length) {
          if (this.previousOuterlineRecord.isrejectionentered === false) {
            this.productionMaterial = this.previousOuterlineRecord.producedquantity;
            this.availableQuantity = parseInt(this.previousOuterlineRecord.requirementquantity, 10);
            this.issuedQuantity = parseInt(this.previousOuterlineRecord.producedquantity, 10);
            this.balancedQuantity = parseInt(this.previousOuterlineRecord.balancequantity, 10);
            this.finished = true;
          } else {
            this.finished = false;
          }
        } else {
          this.finished = true;
        }
        this.submitted = true;
        this.dialogVisible = true;
      }
    },
    submitRejectionQuantity() {
      this.$emit('rejection-quantity', parseInt(this.productionMaterial, 10), parseInt(this.rejectionMaterial, 10),
        parseInt(this.remainingQuantity, 10),
        parseInt(this.balancedQuantity, 10), this.reasonsList);
      this.dialogVisible = false;
    },
    closeDialog() {
      this.$emit('close-popup', this.dialogVisible);
      this.dialogVisible = false;
    },
    validForm() {
      this.rejectionMaterial = this.reasonsList.reduce((sum, item) => sum
        + parseInt(item.rejectionQuantity, 10), 0);
      if (this.productionMaterial !== null) {
        console.log('MATERIALS', this.productionMaterial, this.issuedQuantity, this.previousOuterlineRecord.isrejectionentered);
        if (parseInt(this.productionMaterial, 10) <= this.issuedQuantity
          && parseInt(this.productionMaterial, 10) !== 0) {
          this.remainingQuantity = parseInt(this.issuedQuantity, 10)
            - parseInt(this.productionMaterial, 10);
          this.submitted = false;
          if (this.previousOuterlineRecord.isrejectionentered === false) {
            this.submitted = true;
          }
        } else {
          this.submitted = true;
        }
      }
      const findEmptyField = this.reasonsList.findIndex((obj) => obj.selectedReason === null);
      if (this.previousOuterlineRecord.isrejectionentered === false) {
        if (this.rejectionMaterial !== null && parseInt(this.rejectionMaterial, 10)
          <= parseInt(this.productionMaterial, 10)) {
          this.rejectionMaterial = parseInt(this.rejectionMaterial, 10);
          this.remainingQuantity = parseInt(this.productionMaterial, 10)
            - parseInt(this.rejectionMaterial, 10);
          if (this.rejectionMaterial === 0) {
            this.finished = false;
          } else if (this.rejectionMaterial !== 0 && findEmptyField < 0) {
            this.finished = false;
          } else {
            this.finished = true;
          }
        } else {
          this.finished = true;
        }
      }
    },
  },
  watch: {
    productionMaterial() {
      this.validForm();
    },
  },
  beforeDestroy() {
    this.productionMaterial = null;
    this.reasonsList = [];
    this.setPreviousOuterlineRecord({});
  },
};
</script>
