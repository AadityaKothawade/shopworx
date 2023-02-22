<template>
  <div style="height:100%">
    <portal to="app-header">
      <span>{{ $t('planning') }}</span>
    </portal>
    <portal to="app-extension">
      <v-toolbar
        flat
        dense
        :color="$vuetify.theme.dark ? '#121212': ''"
      >
      <span class="title">Production Orders</span>
      <v-spacer></v-spacer>
      <v-btn
        small
        color="primary"
        class="text-none"
        :to="{ name: 'create-new' }"
      >
        Create New
      </v-btn>
      </v-toolbar>
    </portal>
    <v-row class="pt-4 px-4">
      <v-col cols="12" xl="9" class="text-justify">
        <base-loading v-if="loading"></base-loading>
        <no-result v-if="false"></no-result>
        <v-form @submit.prevent="search">
          <div class="d-flex">
            <v-text-field
              label="PO Number"
              placeholder="Enter PO Number"
              outlined
              v-model="searchquery"
              hide-details
            ></v-text-field>
            <v-btn
              color="primary"
              x-large
              depressed
              type="submit"
              style="height: 56px; position: absolute; right: 16px; top: 16px;"
            >
              Search
            </v-btn>
          </div>
        </v-form>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import { mapActions, mapMutations } from 'vuex';
import BaseLoading from '../components/base/loading.vue';
import NoResult from '../components/base/NoResult.vue';
import { sales } from '../components/salesform.json';

export default {
  name: 'Home',
  components: {
    BaseLoading,
    NoResult,
  },
  data() {
    return {
      headers: [],
      salesData: {},
      loading: false,
      searchquery: '',
    };
  },
  computed: {
  },
  mounted() {
    this.setHeader();
    // this.fetchData();
    // this.setExtendedHeader(true);
  },
  methods: {
    ...mapActions('planning', ['getRecords']),
    ...mapMutations('helper', ['setExtendedHeader']),
    async search() {
      const query = `?query=ponumber=="${this.searchquery}"`;
      this.salesData = await this.getRecords({ element: 'sales', queryparam: query })[0];
    },
    setHeader() {
      const filteredData = sales.fields.filter((v) => !v.hidefromtable);
      this.headers = filteredData.map((v) => ({
        text: v.lable,
        value: v.key,
        sortable: false,
      }));
    },
  },
};
</script>

<style lang="scss" scoped>
.border-round {
  border-radius: 10px;
}
#home-container {
  height: calc(100vh - 220px);
  overflow: auto;
}
</style>
