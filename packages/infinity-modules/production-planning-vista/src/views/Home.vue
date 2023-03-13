<template>
  <div style="height:100%">
    <portal to="app-header">
      <span>{{ $t('productionplanningvista') }}</span>
    </portal>
    <portal to="app-extension">
      <v-toolbar
        flat
        dense
        :color="$vuetify.theme.dark ? '#121212': ''"
      >
      <span class="title">{{ $t('plans') }}</span>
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
        <no-result v-if="!planData.length && !loading"></no-result>
        <v-data-table
          :headers="headers"
          :items="planData"
          hide-default-footer
          disable-pagination
          v-if="!loading && planData.length"
        >
        <template v-slot:item.actions="{ item }">
          <v-tooltip bottom>
            <template #activator="{ on, attrs }">
              <v-btn
                icon
                v-on="on"
                v-bind="attrs"
                @click="$router.push({
                  name: 'edit',
                  params: { id: item._id },
                })"
                :disabled="item.status === 'aborted' || item.status === 'completed'"
              >
                <v-icon>mdi-pencil-outline</v-icon>
              </v-btn>
            </template>
              Edit
          </v-tooltip>
          <v-tooltip bottom>
            <template #activator="{ on, attrs }">
              <v-btn
                icon
                v-on="on"
                v-bind="attrs"
                @click="AbortPlan(item)"
                :disabled="item.status !== 'inProgress'"
              >
                <v-icon color="error">mdi-close-octagon-outline</v-icon>
              </v-btn>
            </template>
              Abort Plan
          </v-tooltip>
          <v-tooltip bottom>
            <template #activator="{ on, attrs }">
              <v-btn
                icon
                v-on="on"
                v-bind="attrs"
                @click="deletePlan(item)"
                :disabled="item.status !== 'notStarted'"
              >
                <v-icon color="error">mdi-delete-outline</v-icon>
              </v-btn>
            </template>
              Delete
          </v-tooltip>
        </template>
      </v-data-table>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import { mapActions, mapMutations } from 'vuex';
import BaseLoading from '../components/base/loading.vue';
import NoResult from '../components/base/NoResult.vue';
import { newform } from '../components/planform.json';

export default {
  name: 'Home',
  components: {
    BaseLoading,
    NoResult,
  },
  data() {
    return {
      headers: [],
      planData: [],
      loading: false,
    };
  },
  computed: {
    element() {
      return newform.elementName;
    },
  },
  mounted() {
    this.setHeader();
    this.fetchData();
    this.setExtendedHeader(true);
  },
  methods: {
    ...mapActions('productionPlanningVista', ['getRecords', 'updateRecordById', 'deleteRecordById']),
    ...mapMutations('helper', ['setExtendedHeader']),
    async fetchData() {
      this.loading = true;
      const res = await this.getRecords({ elementName: 'planning' });
      if (res) {
        this.planData = res;
      }
      this.loading = false;
    },
    async AbortPlan(record) {
      const currentTime = new Date().getTime();
      await this.updateRecordById({
        elementName: 'planning',
        payload: {
          status: 'aborted',
          actualend: currentTime,
        },
        id: record._id,
      });
      this.fetchData();
    },
    async deletePlan(item) {
      const res = await this.getRecords({ elementName: 'receivingdataentry' });
      if (res) {
        res.map(async (resObj) => {
          if (item.lotnumber.includes(resObj.lotnumber)) {
            await this.updateRecordById({
              elementName: 'receivingdataentry',
              payload: { status: false },
              id: resObj._id,
            });
          }
          return {};
        });
      }
      await this.deleteRecordById({ elementName: 'planning', id: item._id });
      this.fetchData();
    },
    setHeader() {
      const filteredData = newform.fields.filter((v) => !v.hidefromtable);
      this.headers = filteredData.map((v) => ({
        text: v.lable,
        value: v.key,
        sortable: false,
      }));
      this.headers = [
        ...this.headers,
        {
          text: '',
          value: 'actions',
          sortable: false,
        }];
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
