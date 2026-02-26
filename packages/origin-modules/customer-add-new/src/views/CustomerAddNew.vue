<template>
  <v-app>
    <v-app-bar
      app
      short
      elevate-on-scroll
      :color="$vuetify.theme.dark ? '#121212' : 'white'"
    >
      <v-container class="py-0 fill-height">
        <img
          :src="require(`@shopworx/assets/logo/${logoName}.png`)"
          contain
          height="52"
        />
        <v-toolbar-title
          :class="$vuetify.breakpoint.mdAndUp
            ? 'headline font-weight-medium'
            : 'title pl-0'"
        >
          <span class="ml-4">
            On-board new customer
          </span>
        </v-toolbar-title>
        <v-spacer></v-spacer>
        <v-btn
          class="text-none"
          color="secondary"
          @click="exit"
        >
          Exit & return to Origin
        </v-btn>
      </v-container>
    </v-app-bar>
    <v-main :class="$vuetify.theme.dark ? '#121212' : 'grey lighten-4'">
      <customer-container />
    </v-main>
  </v-app>
</template>

<script>
import { mapMutations } from 'vuex';
import CustomerContainer from './CustomerContainer.vue';

export default {
  name: 'CustomerAddNew',
  components: {
    CustomerContainer,
  },
  computed: {
    logoName() {
      return this.$vuetify.theme.dark
        ? 'shopworx-dark'
        : 'shopworx-light';
    },
  },
  methods: {
    ...mapMutations('newCustomer', ['setCustomerData', 'setOnboardingSteps']),
    async exit() {
      if (await this.$root.$confirm.open(
        'Exit on-boarding',
        `Are you sure you want to exit customer on-boarding?
        This will delete the saved data.`,
      )) {
        const customerData = {
          1: {
            data: null,
            isComplete: false,
          },
          2: {
            data: null,
            isComplete: false,
          },
          3: {
            data: null,
            isComplete: false,
          },
        };
        const onboardingSteps = [{
          name: 'SMS settings',
          component: 'sms',
          isComplete: false,
          isLoading: false,
        }, {
          name: 'Web apps',
          component: 'apps',
          isComplete: false,
          isLoading: false,
        }, {
          name: 'Reports',
          component: 'reports',
          isComplete: false,
          isLoading: false,
        }, {
          name: 'Report views',
          component: 'report-views',
          isComplete: false,
          isLoading: false,
        }, {
          name: 'Insights',
          component: 'insight-views',
          isComplete: false,
          isLoading: false,
        }, {
          name: 'Roles & access',
          component: 'roles',
          isComplete: false,
          isLoading: false,
        }];
        this.setCustomerData(customerData);
        this.setOnboardingSteps(onboardingSteps);
        localStorage.removeItem('onboarding-steps');
        this.$router.push({ name: 'customerAssets' });
      }
    },
  },
};
</script>
