<template>
  <div style="height:100%">
    <template v-if="loading">
      <production-loading />
    </template>
    <template v-else-if="error">
      <production-error />
    </template>
    <template v-else-if="!error && !production">
      <production-no-records />
    </template>
    <template v-else>
      <div
        :key="i"
        :class="i !== 0 ? 'mt-8 mb-2' : 'mb-2'"
        class="headline ml-4 font-weight-medium"
        v-for="(shiftData, shiftKey, i) in production"
      >
        <span class="primary--text">
          {{ shiftKey }}
        </span>
        <div
          :key="j"
          class="mt-2"
          v-for="(machineData, machineKey, j) in shiftData"
        >
          <div class="title d-inline-block">
            {{ machineData.displayName || machineKey }}
            <assign-operator
              :shift="shiftKey"
              :machine="machineData.machinename || machineKey"
              :operator="{
                operatorcode: machineData.operatorcode,
                operatorname: machineData.operatorname,
              }"
            />
          </div>
          <v-data-table
            :items="machineData.production"
            :headers="productionHeaders"
            disable-pagination
            hide-default-footer
          >
            <!-- eslint-disable-next-line -->
            <template #item.firstcycle="{ item }">
              {{ new Date(item.firstcycle).toLocaleTimeString('en-GB') }}
            </template>
            <!-- eslint-disable-next-line -->
            <template #item.lastcycle="{ item }">
              {{ new Date(item.lastcycle).toLocaleTimeString('en-GB') }}
            </template>
            <!-- eslint-disable-next-line -->
            <template #item.produced="{ item }">
              <span class="info--text">
                {{ item.produced }}
              </span>
            </template>
            <!-- eslint-disable-next-line -->
            <template #item.accepted="{ item }">
              <span class="success--text">
                {{ item.accepted }}
              </span>
            </template>
            <!-- eslint-disable-next-line -->
            <template #item.rejected="{ item }">
              <div class="error--text d-inline-block mt-1">
                {{ item.rejected }}
              </div>
              <span class="float-right">
                <assign-rejections
                  :production="item"
                  :rejectiontypeIsHourly="rejectiontypeIsHourly"
                />
              </span>
            </template>
            <!-- eslint-disable-next-line -->
            <template #item.rework="{ item }">
              <div class="warning--text d-inline-block mt-1">
                {{ item.rework }}
              </div>
              <span class="float-right">
                <assign-rework :production="item" />
              </span>
            </template>
            <!-- eslint-disable-next-line -->
            <template #item.color="{ item }">
              <span>{{ item.color || '-' }}</span>
            </template>
            <!-- eslint-disable-next-line -->
            <template #item.scrap="{ item }">
              <div class="warning--text d-inline-block mt-1">
                {{ parseFloat(item.scrap).toFixed(2) }}
              </div>
              <span class="float-right">
                <assign-scrap :production="item" />
              </span>
            </template>
          </v-data-table>
        </div>
      </div>
    </template>
  </div>
</template>

<script>
import { mapState, mapActions, mapGetters } from 'vuex';
import ProductionLoading from './ProductionLoading.vue';
import ProductionError from './ProductionError.vue';
import ProductionNoRecords from './ProductionNoRecords.vue';
import AssignOperator from './AssignOperator.vue';
import AssignRejections from './AssignRejections.vue';
import AssignRework from './AssignRework.vue';
import AssignScrap from './AssignScrap.vue';

export default {
  name: 'ProductionList',
  components: {
    ProductionLoading,
    ProductionError,
    ProductionNoRecords,
    AssignOperator,
    AssignRejections,
    AssignRework,
    AssignScrap,
  },
  data() {
    return {
      headers: [
        { text: this.$t('production.plan'), value: 'planid' },
        {
          text: this.$t('production.part'),
          value: 'partname',
          width: '25%',
        },
        { text: this.$t('production.start'), value: 'firstcycle' },
        { text: this.$t('production.end'), value: 'lastcycle' },
        { text: this.$t('production.produced'), value: 'produced' },
        { text: this.$t('production.accepted'), value: 'accepted' },
        { text: this.$t('production.rejected'), value: 'rejected' },
        { text: this.$t('production.rework'), value: 'rework' },
        { text: this.$t('production.scrap'), value: 'scrap' },
      ],
    };
  },
  computed: {
    ...mapState('productionLog', [
      'loading',
      'error',
      'assetId',
    ]),
    ...mapState('webApp', ['appSchema', 'activeAppId']),
    ...mapGetters('productionLog', ['production']),
    productionHeaders() {
      let headers = [];

      const schemaDetails = this.appSchema.filter(
        (schema) => schema.assetId === this.assetId,
      );

      if (
        schemaDetails
        && schemaDetails.length
        && schemaDetails[0].productionHeaders
        && schemaDetails[0].productionHeaders.length
      ) {
        /* eslint-disable max-len */
        // Ensure the "Color Name" column exists in the table headers.
        // If the schema already contains a column with value 'color', do nothing to avoid duplicates.
        // If it is missing, dynamically insert the column right after the 'partname' column.
        // If 'partname' is not found in the headers, add the color column at the end as a fallback.
        /* eslint-enable max-len */

        if (!headers.find((h) => h.value === 'color')) {
          const partIndex = headers.findIndex(
            (h) => h.value === 'partname',
          );

          const colorColumn = {
            text: 'Color Name',
            value: 'color',
            display: true,
          };

          if (partIndex !== -1) {
            headers.splice(partIndex + 1, 0, colorColumn);
          } else {
            headers.push(colorColumn); // fallback safe
          }
        }

        if (!headers.find((h) => h.value === 'color')) {
          const partIndex = headers.findIndex(
            (h) => h.value === 'partname',
          );

          const colorColumn = {
            text: 'Color Name',
            value: 'color',
            display: true,
          };

          if (partIndex !== -1) {
            headers.splice(partIndex + 1, 0, colorColumn);
          } else {
            headers.push(colorColumn); // fallback safe
          }
        }
        headers = schemaDetails[0].productionHeaders.filter((item) => item.display);
      } else {
        headers = [
          { text: 'Plan', value: 'planid', display: true },
          {
            text: 'Part',
            value: 'partname',
            width: '25%',
            display: true,
          },
          { text: 'Color Name', value: 'color', display: true },
          { text: 'Production start', value: 'firstcycle', display: true },
          { text: 'Production end', value: 'lastcycle', display: true },
          { text: 'Produced', value: 'produced', display: true },
          { text: 'Accepted', value: 'accepted', display: true },
          { text: 'Rejected', value: 'rejected', display: true },
          { text: 'Rework', value: 'rework', display: true },
          { text: 'Scrap (In Kg)', value: 'scrap', display: true },
        ];

        const updatedAppSchema = [...this.appSchema];
        const payload = {
          assetId: this.assetId,
          productionHeaders: headers,
        };

        updatedAppSchema.push(payload);

        this.updateAppSchema({
          appSchema: updatedAppSchema,
          saveForAll: true,
        });
      }

      return headers;
    },
    // Rejection type for data show houlry or shiftwise in rejection dialog (houlry/shiftwise)
    rejectiontypeIsHourly() {
      let rejectiontype = false;
      const schemaDetails = this.appSchema.filter(
        (schema) => schema.assetId === this.assetId,
      );

      if (
        schemaDetails
        && schemaDetails.length
        && schemaDetails[0].productionDataConfig
        && schemaDetails[0].productionDataConfig.length
      ) {
        const dataConfig = schemaDetails[0].productionDataConfig.find(
          (item) => item.value === 'rejectiontypeshift',
        );
        if (dataConfig) {
          rejectiontype = dataConfig.display;
        }
      }

      return rejectiontype;
    },
  },
  methods: {
    ...mapActions('productionLog', ['fetchProductionList']),
    ...mapActions('webApp', ['getAppSchema', 'updateAppSchema']),

  },
  created() {
    this.fetchProductionList();
  },
};
</script>
