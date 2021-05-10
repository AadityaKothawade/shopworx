<template>
  <v-card flat class="transparent">
    <perfect-scrollbar>
      <div style="max-height: calc(100vh - 104px)">
        <v-tabs v-model="tab" background-color="transparent" grow>
          <v-tab class="text-none"> Standard dashboard </v-tab>
          <v-tab class="text-none"> Custom dashboard </v-tab>
        </v-tabs>
        <v-tabs-items v-model="tab">
          <v-tab-item>
            <v-card flat>
              <v-card-text>
                <v-text-field
                  dense
                  outlined
                  single-line
                  hide-details
                  v-model="search"
                  autocomplete="off"
                  label="Filter dashboard"
                  append-icon="mdi-magnify"
                ></v-text-field>
                <v-data-table
                  :items="dashboards.standard"
                  :search="search"
                  :headers="headers"
                  :loading="fetchingDashboards"
                  hide-default-footer
                  disable-pagination
                  :custom-filter="filterDashboards"
                >
                  <template #loading> Fetching dashboards... </template>
                  <template #no-data> No dashboard available </template>
                  <template #no-results>
                    No matching dashboard found for '{{ search }}'
                  </template>
                  <template #item="{ item }">
                    <tr>
                      <td>
                        <v-icon left v-text="item.icon"></v-icon>
                        {{ $t(`dashboards.${item.title}`) }}
                      </td>
                      <td>
                        <v-btn
                          color="primary"
                          small
                          text
                          class="text-none"
                          :to="{ name: item.title }"
                        >
                          Open
                        </v-btn>
                      </td>
                    </tr>
                  </template>
                </v-data-table>
              </v-card-text>
            </v-card>
          </v-tab-item>
          <v-tab-item>
            <v-card flat>
              <v-card-text>
                <v-row align="center">
                  <v-col>
                    <v-btn
                      dense
                      color="primary"
                      class="text-none ml-5 py-4"
                      :to="{ name: 'newDashboard' }"
                    >
                      Create new dashboard
                    </v-btn>
                  </v-col>
                  <v-col>
                    <v-text-field
                      dense
                      outlined
                      single-line
                      hide-details
                      v-model="search"
                      autocomplete="off"
                      label="Filter dashboard"
                      append-icon="mdi-magnify"
                    />
                  </v-col>
                </v-row>
                <v-data-table
                  :items="dashboards.custom"
                  :search="search"
                  :headers="headers"
                  :loading="fetchingDashboards"
                  hide-default-footer
                  disable-pagination
                  :custom-filter="filterDashboards"
                >
                  <template #loading> Fetching dashboards... </template>
                  <template #no-data> No dashboard available </template>
                  <template #no-results>
                    No matching dashboard found for '{{ search }}'
                  </template>
                  <template #item="{ item }">
                    <tr>
                      <td>
                        <v-icon left v-text="item.icon"></v-icon>
                        {{ item.description }}
                      </td>
                      <td>
                        <v-btn
                          color="primary"
                          small
                          text
                          class="text-none"
                          :to="{
                            name: 'customDashboard',
                            params: { id: toKebabCase(item.description) }
                          }"
                        >
                          Open
                        </v-btn>
                        <v-btn
                          color="primary"
                          small
                          text
                          class="text-none mx-2"
                          @click="deleteItem(item.id)"
                        >
                          Delete
                        </v-btn>
                      </td>
                    </tr>
                  </template>
                </v-data-table>
              </v-card-text>
            </v-card>
          </v-tab-item>
        </v-tabs-items>
      </div>
    </perfect-scrollbar>
  </v-card>
</template>

<script>
import { mapMutations, mapActions, mapGetters } from 'vuex';

export default {
  name: 'DashboardList',
  data() {
    return {
      tab: null,
      search: '',
      dashId: null,
      fetchingDashboards: false,
      headers: [
        { text: 'Dashboard', value: 'title' },
        {
          text: 'Actions',
          value: 'actions',
          sortable: false,
          filterable: false,
        },
      ],
      dashboards: {
        standard: [],
        custom: [],
      },
    };
  },
  async created() {
    this.fetchingDashboards = true;
    await this.getMySolutions();
    this.dashboards.standard = this.myDashboards.filter((d) => d.to.includes('/#/d'));
    this.dashboards.custom = this.myDashboards.filter((d) => d.to.includes('/#/custom'));
    this.fetchingDashboards = false;
  },
  computed: {
    ...mapGetters('user', ['myDashboards']),
  },
  methods: {
    ...mapMutations('helper', ['setAlert']),
    ...mapActions('user', ['getMySolutions']),
    ...mapActions('dashboard', ['deleteDashboard']),

    filterDashboards(value, search, item) {
      return (
        this.$i18n
          .t(`dashboards.${item.title}`)
          .toLowerCase()
          .indexOf(search.toLowerCase()) > -1
      );
    },

    async deleteItem(id) {
      this.dashId = id;
      if (await this.$root.$confirm.open(
        'Delete dashboard',
        'Are you sure. You want to delete this dashboard?',
      )) {
        const response = await this.deleteDashboard(this.dashId);
        if (response) {
          this.setAlert({
            show: true,
            type: 'success',
            message: 'DASHBOARD_DELETED',
          });
        }
        await this.getMySolutions();
        this.dashboards.custom = this.myDashboards.filter((d) => d.to.includes('/#/custom'));
      }
    },

    toKebabCase(str) {
      return str.split(/[_\s]/).join('-').toLowerCase();
    },
  },
};
</script>
