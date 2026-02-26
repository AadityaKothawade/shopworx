<template>
  <v-dialog
    persistent
    scrollable
    v-model="dialog"
    max-width="900px"
    transition="dialog-transition"
  >
    <template #activator="{ on, attrs }">
      <v-btn
        outlined
        v-on="on"
        v-bind="attrs"
        class="text-none white--text"
      >
        View temperature specification
      </v-btn>
    </template>
    <v-card>
      <v-card-title class="title font-weight-regular justify-space-between">
        PID parameters
        <v-btn icon @click="dialog = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>
      <v-card-text>
        <v-data-table
          :items="parameters"
          :headers="headers"
          :loading="loading"
          hide-default-footer
          disable-pagination
          item-key="_id"
        >
          <template #body="{ items }">
            <tr
              v-for="(item, index) in items"
              :key="index"
              class="text-center subheading"
              :class="item.highlight ? 'success': ''"
            >
              <td>
                {{ item.minstartingtemp }}
              </td>
              <td>
                {{ item.settingtemp }}
              </td>
              <td>
                {{ item.airpressure }}
              </td>
              <td>
                {{ item.nonsteamctblack }}
              </td>
              <td>
                {{ item.nonsteamctnm }}
              </td>
              <td>
                {{ item.steampressure }}
              </td>
              <td>
                {{ item.steaminjectiontime }}
              </td>
              <td>
                {{ item.steamctblack }}
              </td>
              <td>
                {{ item.steamctnm }}
              </td>
            </tr>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapActions } from 'vuex';

export default {
  name: 'ViewParameters',
  props: ['plan'],
  data() {
    return {
      dialog: false,
      loading: false,
      parameters: [],
      headers: [
        {
          text: 'Minimum starting temp. (°C)',
          value: 'minstartingtemp',
          sortable: false,
          align: 'center',
        },
        {
          text: 'Setting temp. (°C)',
          value: 'settingtemp',
          sortable: false,
          align: 'center',
        },
        {
          text: 'Air pressure (Bar)',
          value: 'airpressure',
          sortable: false,
          align: 'center',
        },
        {
          text: 'NS Curing CT Black (Hrs)',
          value: 'nonsteamctblack',
          sortable: false,
          align: 'center',
        },
        {
          text: 'NS Curing CT NM (Hrs)',
          value: 'nonsteamctnm',
          sortable: false,
          align: 'center',
        },
        {
          text: 'Steam pressure (Bar)',
          value: 'steampressure',
          sortable: false,
          align: 'center',
        },
        {
          text: 'Steam injection time (mins)',
          value: 'steaminjectiontime',
          sortable: false,
          align: 'center',
        },
        {
          text: 'ST Curing CT Black (Hrs)',
          value: 'steamctblack',
          sortable: false,
          align: 'center',
        },
        {
          text: 'ST Curing CT NM (Hrs)',
          value: 'steamctnm',
          sortable: false,
          align: 'center',
        },
      ],
    };
  },
  methods: {
    ...mapActions('curing', ['fetchParameters']),
  },
  watch: {
    async dialog(val) {
      if (val) {
        this.loading = true;
        this.parameters = await this.fetchParameters(this.plan.partnumber);
        this.loading = false;
      }
    },
  },
};
</script>
