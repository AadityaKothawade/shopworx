<template>
  <v-card flat class="transparent">
    <v-card-title class="display-1 font-weight-medium justify-space-between primary--text">
      Available dashboards
    </v-card-title>
    <v-tabs
      v-model="tab"
      background-color="transparent"
      grow
    >
      <v-tab>
        standard
      </v-tab>
      <v-tab>
        custom
      </v-tab>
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
              <template #loading>
                Fetching dashboards...
              </template>
              <template #no-data>
                No dashboard available
              </template>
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
              :items="dashboards.custom"
              :search="search"
              :headers="headers"
              :loading="fetchingDashboards"
              hide-default-footer
              disable-pagination
              :custom-filter="filterDashboards"
            >
            <template #loading>
              Fetching dashboards...
            </template>
            <template #no-data>
              No dashboard available
            </template>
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
  </v-tabs-items>
</v-card>
</template>

<script>
import { mapActions, mapGetters } from 'vuex';

export default {
  name: 'DashboardList',
  data() {
    return {
      tab: null,
      fetchingDashboards: false,
      search: '',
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
    ...mapActions('user', ['getMySolutions']),
    filterDashboards(value, search, item) {
      return this.$i18n.t(`dashboards.${item.title}`)
        .toLowerCase()
        .indexOf(search.toLowerCase()) > -1;
    },
  },
};
</script>
