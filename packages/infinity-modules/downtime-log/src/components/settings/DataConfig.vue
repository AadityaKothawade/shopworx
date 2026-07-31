<template>
  <div>
    <v-data-table
      dense
      item-key="_id"
      class="transparent mt-2"
      :items="dataConfiguration"
      :headers="headers"
      disable-pagination
      hide-default-footer
      :loading="loading"
    >
      <template #loading>
        Loading
      </template>
      <template #item.display="{ item, index }">
        <v-switch
          hide-details
          v-model="item.display"
          @change="ignoreColumn(item, index)"
          label="Hourly/ShiftWise"
          class="my-2"
        ></v-switch>
      </template>
    </v-data-table>
  </div>
</template>

<script>
import { mapActions, mapMutations, mapState } from 'vuex';

export default {
  name: 'DataConfig',
  data() {
    return {
      loading: false,
      headers: [
        {
          text: this.$t('production.column'),
          value: 'text',
          width: '60%',
        },
        {
          text: '',
          value: 'display',
        },
      ],
    };
  },
  computed: {
    ...mapState('webApp', ['appSchema', 'activeAppId']),
    ...mapState('downtimeLog', [
      'assetId',
    ]),
    dataConfiguration() {
      let columns = [];
      const schemaDetails = this.appSchema || [];
      if (schemaDetails && schemaDetails.length && schemaDetails[0].downtimeDataConfig
        && schemaDetails[0].downtimeDataConfig.length) {
        columns = schemaDetails[0].downtimeDataConfig;
      }
      const downtimetypeavailable = columns.filter((c) => c.value === 'downtimetypeshift');
      if (downtimetypeavailable.length === 0) {
        columns.push({ text: 'Downtime Type', value: 'downtimetypeshift', display: false });
      }
      return columns;
    },
  },
  methods: {
    ...mapMutations('productionLog', ['setLoading']),
    ...mapActions('webApp', ['getAppSchema', 'updateAppSchema']),
    async ignoreColumn(item, index) {
      const updatedSchema = [...this.appSchema];
      const schemaLength = updatedSchema.length;
      // eslint-disable-next-line
      for (let i = 0; i < schemaLength; i++) {
        if (!updatedSchema[i].downtimeDataConfig) {
          updatedSchema[i].downtimeDataConfig = [];
        }
        updatedSchema[i].downtimeDataConfig[index] = item;
      }
      if (schemaLength === 0) {
        updatedSchema.push({ downtimeDataConfig: [item] });
      }
      this.setLoading(true);
      await this.updateAppSchema({ appSchema: updatedSchema, saveForAll: false });
      await this.getAppSchema();
      this.setLoading(false);
    },
  },
};
</script>
