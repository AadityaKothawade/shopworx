<template>
  <v-menu
    bottom
    offset-y
    z-index="9999"
    transition="slide-y-transition"
  >
    <template #activator="{ on: menu }">
      <v-tooltip bottom>
        <template #activator="{ on: tooltip }">
          <v-btn
            icon
            v-on="{ ...tooltip, ...menu }"
          >
            <avatar
              :name="fullName"
              :variant="currentAvatar"
            />
          </v-btn>
        </template>
        <span class="text-center">
          <div class="font-weight-medium">{{ fullName }}</div>
          <div>{{ role }}</div>
          <div>{{ customer }}, {{ currentSite }}</div>
        </span>
      </v-tooltip>
    </template>
    <v-list dense>
      <template v-for="(item, index) in items">
        <v-subheader
          :key="index"
          v-if="item.header"
          class="mb-0 pb-0 text-uppercase"
          v-text="$t(`account.${item.header}`)"
        ></v-subheader>
        <v-divider
          :key="index"
          class="pb-1"
          v-else-if="item.divider"
        ></v-divider>
        <v-list-item
          v-else
          :key="index"
          @click="action(item.action)"
        >
          <v-list-item-title
            v-text="$t(`account.${item.title}`)"
          ></v-list-item-title>
        </v-list-item>
      </template>
    </v-list>
  </v-menu>
</template>

<script>
import {
  mapState,
  mapMutations,
  mapActions,
  mapGetters,
} from 'vuex';
import Avatar from '@shopworx/ui-components/avatars/Avatar.vue';

export default {
  name: 'InfinityAccount',
  components: {
    Avatar,
  },
  computed: {
    ...mapState('helper', ['isDark', 'currentAvatar']),
    ...mapState('user', ['activeSite']),
    ...mapGetters('user', ['fullName', 'currentSite', 'customer', 'role']),
    items() {
      const items = [
        {
          header: 'account',
        },
        {
          title: 'profile',
          icon: '$profile',
          action: 'goToUserProfile',
        },
        { divider: true },
        {
          title: 'logout',
          icon: '$logout',
          action: 'logout',
        },
      ];
      let additionalItems = [];
      if (this.isDark) {
        additionalItems = [{
          title: 'lightMode',
          icon: '$lightMode',
          action: 'toggleDarkMode',
        }];
      } else {
        additionalItems = [{
          title: 'darkMode',
          icon: '$darkMode',
          action: 'toggleDarkMode',
        }];
      }
      const index = items.findIndex((item) => item.title === 'profile');
      items.splice(index + 1, 0, ...additionalItems);
      return items;
    },
  },
  methods: {
    ...mapActions('auth', ['logoutUser']),
    ...mapMutations('helper', ['toggleIsDark']),
    action(actionName) {
      this[`${actionName}`]();
    },
    goToUserProfile() {
      this.$router.push({ name: 'user' });
    },
    async logout() {
      const success = await this.logoutUser();
      if (success) {
        /** IDAP logout redirect */
        const src = this.$route.query?.src_url;
        if (typeof src === 'string' && src.toLowerCase() === 'idap') {
          window.location.href = 'https://idap.infinite-uptime.com/';
        } else {
          this.$router.replace({ name: 'login' });
        }
      }
    },
    toggleDarkMode() {
      this.toggleIsDark();
    },
  },
};
</script>
