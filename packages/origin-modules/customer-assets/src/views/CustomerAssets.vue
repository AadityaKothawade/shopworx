<template>
  <v-container fluid>
    <portal to="app-header">
      Assets & License
    </portal>
    <v-card
      flat
    >
      <v-card-title primary-title>
        License Info
      </v-card-title>
      <v-card-text>
        <v-row no-gutters class="pa-0 textLabel">
          <v-col cols="6">
            Total Assets
          </v-col>
          <v-col cols="6">
            Current Assets
          </v-col>
        </v-row>
        <v-row no-gutters class="ma-4 textValue">
          <v-col cols="6">
            {{ licenseData.totalAssetCount }}
          </v-col>
          <v-col cols="6">
            {{ licenseData.currentAssetCount }}
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import { mapState, mapActions } from 'vuex';

export default {
  name: 'CustomerAssets',
  data() {
    return {
      licenseData: null,
    };
  },
  computed: {
    ...mapState('user', ['me']),
    ...mapState('customer', ['selectedCustomer', 'selectedSite']),
  },
  async created() {
    const { customer, site } = this.me;
    const { id: customerId } = customer;
    const { id: siteId } = site[0];
    const { results } = await this.getLicense({ customerId, siteId });
    if (results && results.length) {
      [this.licenseData] = results;
    }
  },
  methods: {
    ...mapActions('site', ['getLicense']),
  },
};
</script>

<style scoped>
.textLabel{
  color: #000;
  font-size: 24px;
}
.textValue{
  color: #000;
  font-size: 18px;
}
</style>
