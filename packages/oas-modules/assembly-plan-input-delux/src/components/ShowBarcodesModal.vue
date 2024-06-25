<template>
  <v-dialog v-model="dialogVisible" max-width="1000px">
    <div>
      <div v-if="materialTypeQuantity && materialTypeQuantity.length" cols="12">
        <v-card
            flat
            class="pa-2"
        >
          <v-card-text>
              <div>
                  <v-row :class="theme.isDark ? 'secondary' : 'primary'">
                    <v-col cols="3">
                    <v-chip small label class="float-left transparent"
                      style="font-size:18px; color: white;">
                        Material
                    </v-chip>
                    </v-col>
                    <v-col cols="3">
                    <v-chip small label class="float-left transparent"
                      style="font-size:18px; color: white;">
                        QR Code
                    </v-chip>
                    </v-col>
                    <v-col cols="2">
                      <v-chip small label class="float-left transparent"
                        style="font-size:18px; color: white;">
                        Batch Number
                      </v-chip>
                    </v-col>
                    <v-col cols="2">
                      <v-chip small label class="float-left transparent"
                        style="font-size:18px; color: white;">
                        Available Qty
                      </v-chip>
                    </v-col>
                    <v-col cols="2">
                      <v-chip small label class="float-left transparent"
                        style="font-size:18px; color: white;">
                        Consumed Qty
                      </v-chip>
                    </v-col>
                  </v-row>
              </div>
              <div v-for="(item, index) in materialTypeQuantity" :key="index">
                  <v-row>
                    <v-col cols="3">
                    <v-chip small label class="float-left transparent" style="font-size:16px">
                        {{ item.standarddescription }}
                    </v-chip>
                    </v-col>
                    <v-col cols="3">
                      <v-chip small label class="float-left transparent" style="font-size:16px">
                          {{ item.semifinishedbarcode }}
                      </v-chip>
                    </v-col>
                    <v-col cols="2">
                    <v-chip small label class="float-left transparent" style="font-size:16px">
                        {{ item.batchnumber }}
                    </v-chip>
                    </v-col>
                    <v-col cols="2">
                    <v-chip small label class="float-left transparent" style="font-size:16px">
                        {{ item.balancequantity }}
                    </v-chip>
                    </v-col>
                    <v-col cols="2">
                    <v-chip small label class="float-left transparent" style="font-size:16px">
                        {{ item.producedquantity }}
                    </v-chip>
                    </v-col>
                  </v-row>
              </div>
          </v-card-text>
        </v-card>
      </div>
    </div>
    <div>
      <v-card-actions style="background: white; justify-content: center">
        <v-btn class="primary" style="align: center;" @click="closeDialog">Close</v-btn>
      </v-card-actions>
    </div>
  </v-dialog>
</template>
<script>
export default {
  name: 'ShowBarcodesModal',
  inject: ['theme'],
  data() {
    return {
      dialogVisible: false,
    };
  },
  props: {
    materialTypeQuantity: Array,
  },
  methods: {
    async openDialog() {
      this.dialogVisible = true;
    },
    closeDialog() {
      this.$emit('close-popup', this.dialogVisible);
      this.dialogVisible = false;
    },
  },
};
</script>
