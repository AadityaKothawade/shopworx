<template>
  <v-responsive max-height="200" min-height="200" min-width="411">
    <!-- <a
      :href="`http://localhost:8081/#/custom/parameter-dashboard?substationid=${machine.name}`"
      style="text-decoration: none;"
    > -->
    <router-link
      style="text-decoration: none;"
      :to="{
        name: 'showDashboard',
        params: { id: 'parameter-dashboard' },
        query: { substationid: `${machine.id}`}
      }"
    >
    <v-card
      flat
      outlined
      class="flex"
      height="100%"
      rounded="lg"
      v-if="machine"
      dark
      color="#2F4C59"
    >
      <v-card-title class="title font-weight-medium justify-space-between pb-0">
        {{ machine.name }}
      </v-card-title>
      <v-card-text>
        <v-row>
          <v-col style="border-right: 1px solid #ADC9CD;" class="d-flex justify-center">
            <v-progress-circular
              :rotate="300"
              :size="100"
              :width="15"
              :value="machine.performance"
              color="#ADC9CD"
            >
              {{ machine.performance }}
            </v-progress-circular>
          </v-col>
          <v-col>
          <div class="d-flex flex-column">
            <table>
              <tr>
                <td>Last days</td>
                <td>
                  <v-avatar
                    :color="machine.status.lastDay"
                    size="22"
                  />
                </td>
              </tr>
              <tr>
                <td class="py-2">Last 7 days</td>
                <td class="py-2">
                  <v-avatar
                    :color="machine.status.week"
                    size="22"
                  />
                </td>
              </tr>
              <tr>
                <td>Last 30 days</td>
                <td>
                  <v-avatar
                    :color="machine.status.month"
                    size="22"
                  />
                </td>
              </tr>
            </table>
          </div>
          </v-col>
        </v-row>
      </v-card-text>
      <v-card-actions style="position: absolute; bottom: 0;">
        <div class="caption">
          Last update a min ago
        </div>
      </v-card-actions>
    </v-card>
    <!-- </a> -->
    </router-link>
  </v-responsive>
</template>

<script>
export default {
  name: 'MachineCard',
  props: {
    machine: {
      type: Object,
    },
  },
};
</script>
