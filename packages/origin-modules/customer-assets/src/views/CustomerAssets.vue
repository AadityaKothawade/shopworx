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
        <v-row no-gutters class="mt-4 textLabel">
          <v-col cols="4">
            Status
          </v-col>
          <v-col cols="4">
            Total Licensed Assets
          </v-col>
          <v-col cols="4">
            Assets Configured
          </v-col>
        </v-row>
        <v-row no-gutters class="textValue mt-4">
          <v-col cols="4" style="color: #21C77C">
            {{ licenseData.status }}
          </v-col>
          <v-col cols="4" style="color: #0172CA">
            {{ licenseData.totalAssetCount }}
          </v-col>
          <v-col cols="4" style="color: #354493">
            {{ licenseData.currentAssetCount }}
          </v-col>
        </v-row>
        <v-row no-gutters class="mt-4 textLabel"></v-row>
        <v-row no-gutters class="mt-4 textLabel">
          <v-col cols="4">
            License From
          </v-col>
          <v-spacer></v-spacer>
          <v-col cols="4">
            License Till
          </v-col>
        </v-row>
        <v-row no-gutters class="textValue mt-4">
          <v-col cols="4" style="color: #21C77C">
            {{ new Date(licenseData.beginDate).toDateString() }}
          </v-col>
          <v-spacer></v-spacer>
          <v-col cols="4" style="color: #FF5252">
            {{ new Date(licenseData.expiryDate).toDateString() }}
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
  font-size: 30px;
}
</style>
