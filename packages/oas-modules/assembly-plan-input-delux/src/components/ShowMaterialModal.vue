<template>
  <v-dialog v-model="dialogVisible" max-width="1000px">
    <div>
      <div v-if="materialTypeQuantity && materialTypeQuantity.length" cols="12">
        <v-card
            flat
            class="pa-1"
        >
          <v-card-text>
              <div>
                  <v-row :class="theme.isDark ? 'secondary' : 'primary'">
                    <v-col cols="2">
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
                        Rollback Qty
                      </v-chip>
                    </v-col>
                  </v-row>
              </div>
              <div v-for="(item, index) in materialTypeQuantity" :key="index">
                  <v-row>
                    <v-col cols="2" style="margin-top: 1px">
                    <v-chip small label class="float-left transparent" style="font-size:16px">
                        {{ item.materialdescription }}
                    </v-chip>
                    </v-col>
                    <v-col cols="3" style="margin-top: 1px">
                      <v-chip small label class="float-left transparent" style="font-size:16px">
                          {{ item.semifinishedbarcode }}
                      </v-chip>
                    </v-col>
                    <v-col cols="2" style="margin-top: 1px">
                    <v-chip small label class="float-left transparent" style="font-size:16px">
                        {{ item.batchnumber }}
                    </v-chip>
                    </v-col>
                    <v-col cols="2" style="margin-top: 1px">
                    <v-chip small label class="float-left transparent" style="font-size:16px">
                        {{ item.balancequantity }}
                    </v-chip>
                    </v-col>
                    <v-col cols="2" style="margin-top: 2px" align="left">
                      <v-row>
                        <v-col cols="10">
                          <v-text-field
                            dense
                            outlined
                            type="text"
                            label="Enter Quantity"
                            v-model="item.quantity"
                          ></v-text-field>
                        </v-col>
                        <v-col cols="2">
                          <v-tooltip bottom>
                            <template #activator="{ on: roll }">
                              <v-btn
                                  color="primary"
                                  small
                                  fab
                                  v-on="{ ...roll }"
                                  class="pl-3 white--text"
                                  @click="rollbackPlan(item._id, item)"
                              >
                                <v-icon left small>mdi-arrow-left-bold</v-icon>
                              </v-btn>
                            </template>
                            <span class="text-center">
                            {{ $t('rollBack') }}
                            </span>
                          </v-tooltip>
                        </v-col>
                      </v-row>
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
import { mapActions, mapState, mapMutations } from 'vuex';

export default {
  name: 'ShowMaterialModal',
  inject: ['theme'],
  data() {
    return {
      dialogVisible: false,
    };
  },
  props: {
    materialTypeQuantity: Array,
  },
  computed: {
    ...mapState('helper', ['serverTime']),
  },
  methods: {
    ...mapActions('helper', ['getServerTime']),
    ...mapActions('assemblyplaninput', ['updateRecord', 'postSAPRecords']),
    ...mapMutations('helper', ['setAlert']),
    async openDialog() {
      this.dialogVisible = true;
    },
    closeDialog() {
      this.$emit('close-popup', this.dialogVisible);
      this.dialogVisible = false;
    },
    async rollbackPlan(itemid, selectedItem) {
      if (await this.$root.$confirm.open(
        'Rollback Plan',
        'Are you sure you want to rollback this material ?',
      )) {
        await this.getServerTime();
        if (parseInt(selectedItem.quantity, 10) > 0
          && parseInt(selectedItem.quantity, 10) <= parseInt(selectedItem.balancequantity, 10)) {
          const currentyear = new Date(this.serverTime).getFullYear();
          const currentMonth = new Date(this.serverTime).getMonth() + 1 < 10
            ? `0${new Date(this.serverTime).getMonth() + 1}` : new Date(this.serverTime).getMonth() + 1;
          const currentdate = new Date(this.serverTime).getDate();
          const postRecordsSAP = [];
          const updatedDataSub = [];
          const updatebalancequantity = parseInt(selectedItem.balancequantity, 10)
            - parseInt(selectedItem.quantity, 10);
          const updatePayloadObject = {
            id: selectedItem._id,
            balancequantity: updatebalancequantity,
          };
          updatedDataSub.push(updatePayloadObject);
          const sapRejectionPayload = {
            postingdate: `${currentdate}.${currentMonth}.${currentyear}`,
            frommaterial: selectedItem.materialnumber,
            fromplant: selectedItem.plant === null || undefined ? 0
              : selectedItem.plant,
            fromstoragelocation: selectedItem.storagelocation,
            frombatch: selectedItem.batchnumber,
            movementtype: '311',
            quantity: parseInt(selectedItem.quantity, 10),
            tomaterial: selectedItem.materialnumber,
            toplant: selectedItem.plant === null || undefined ? 0
              : selectedItem.plant,
            tostoragelocation: 'Z777',
            tobatch: selectedItem.batchnumber,
          };
          postRecordsSAP.push(sapRejectionPayload);
          const updateAsemblyRecords = await this.updateRecord(updatedDataSub);
          if (updateAsemblyRecords) {
            await this.postSAPRecords({
              data: postRecordsSAP,
              filetype: 'rollback',
            });
            this.setAlert({
              show: true,
              type: 'success',
              message: 'DATA_ROLLBACK',
            });
            this.$emit('close-popup', this.dialogVisible);
            this.dialogVisible = false;
          }
        } else {
          selectedItem.quantity = null;
          this.setAlert({
            show: true,
            type: 'error',
            message: 'ROLLBACK_QUANTITY_ERROR',
          });
        }
      }
    },
  },
};
</script>
