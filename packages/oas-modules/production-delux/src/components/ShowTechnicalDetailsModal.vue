<template>
  <v-dialog v-model="dialogVisible" max-width="900px">
    <div>
      <v-card>
        <v-tabs v-model="selectedTab" class="custom-tabs">
          <v-tab
            :class="{'custom-tab': selectedTab === item.tabName}"
            v-for="(item, index) in items"
            :key="index"
          >
            {{ item.tabName }}
          </v-tab>
        </v-tabs>
        <v-tabs-items v-model="selectedTab">
          <v-tab-item v-for="(item, index) in items" :key="index">
            <!-- Content for each tab goes here -->
            <v-card>
              <v-data-table
                :items="item.records"
                :headers="headers"
                fixed-header
              >
              </v-data-table>
            </v-card>
          </v-tab-item>
        </v-tabs-items>
      </v-card>
    </div>
    <div>
      <v-card-actions style="background: white; justify-content: center">
        <v-btn class="primary" style="align: center;" @click="closeDialog">Close</v-btn>
      </v-card-actions>
    </div>
  </v-dialog>
</template>
<script>
import { mapActions } from 'vuex';

export default {
  name: 'ShowTechnicalDetailsModal',
  inject: ['theme'],
  data() {
    return {
      dialogVisible: false,
      selectedTab: null,
      items: [
        {
          tabName: 'Technical Details',
        },
        {
          tabName: 'Machine Parameters',
        },
        {
          tabName: 'Tooling',
        },
      ],
      headers: [
        { text: 'Description', value: 'description' },
        { text: 'Value', value: 'value' },
      ],
    };
  },
  props: {
    selectedProductionData: Object,
  },
  methods: {
    ...mapActions('productiondelux', ['fetchTechnicalDetails']),
    async openDialog() {
      console.log('this.selectedProductionData', this.selectedProductionData);
      if (this.selectedProductionData) {
        const itemLength = this.items.length;
        for (let index = 0; index < itemLength; index += 1) {
          const element = this.items[index];
          const tabData = element.tabName.replace(/\s+/g, '').toLowerCase();
          // eslint-disable-next-line
          const technicalDetails = await this.fetchTechnicalDetails({
            fgcode: this.selectedProductionData.fgcode,
            elementName: tabData,
            materialdescription: this.selectedProductionData.materialdescription,
            stagename: this.selectedProductionData.stagename,
          });
          if (technicalDetails && technicalDetails.length) {
            element.records = technicalDetails;
          }
        }
      }
      this.dialogVisible = true;
    },
    closeDialog() {
      this.$emit('close-popup', this.dialogVisible);
      this.dialogVisible = false;
    },
  },
};
</script>
<style scoped>
.custom-tabs .v-tabs-slider {
  background-color: #007BFF !important; /* Background color for the tab slider (indicator) */
}

.custom-tab {
  background-color: #007BFF !important; /* Background color for the selected tab */
  color: #fff !important; /* Text color for the selected tab */
}
</style>
