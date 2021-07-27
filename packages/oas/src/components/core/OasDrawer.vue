<template>
  <v-navigation-drawer
    app
    dark
    right
    temporary
    color="#212121"
    v-model="drawer"
  >
    <v-list
      shaped
      class="py-1"
    >
      <v-list-item>
        <v-list-item-title>
          All apps
        </v-list-item-title>
        <v-list-item-action>
          <v-btn
            icon
            small
            class="ml-auto"
            @click="$emit('set-drawer', false)"
          >
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-list-item-action>
      </v-list-item>
    </v-list>
    <perfect-scrollbar
      :style="`height: calc(100% - ${scrollbarHeight}px);`"
    >
      <v-list
        nav
        dense
      >
        <template v-for="(item, index) in drawerItems">
          <v-subheader
            :key="index"
            v-if="item.header"
            class="text-uppercase"
            v-text="$t(`modules.${item.header}`)"
          ></v-subheader>
          <v-list-item
            exact
            :key="index"
            v-else-if="item.to === 'reports'"
            :title="$t(`modules.${item.title}`)"
            :to="{ name: item.to, query: { id: item.title } }"
            :color="$vuetify.theme.dark ? 'primary' : 'secondary'"
          >
            <v-list-item-icon>
              <v-icon v-text="item.icon"></v-icon>
            </v-list-item-icon>
            <v-list-item-title v-text="$t(`modules.${item.title}`)"></v-list-item-title>
          </v-list-item>
          <v-list-item
            link
            v-else
            :key="index"
            :to="{ name: item.title }"
            @click="setActiveApp(item)"
            :title="$t(`modules.${item.title}`)"
            :color="$vuetify.theme.dark ? 'primary' : 'secondary'"
          >
            <v-list-item-icon>
              <v-icon v-text="item.icon"></v-icon>
            </v-list-item-icon>
            <v-list-item-title v-text="$t(`modules.${item.title}`)"></v-list-item-title>
          </v-list-item>
        </template>
      </v-list>
    </perfect-scrollbar>
  </v-navigation-drawer>
</template>

<script>
import { mapMutations, mapGetters } from 'vuex';

export default {
  name: 'OasDrawer',
  props: {
    showDrawer: {
      default: null,
    },
    items: {
      type: Array,
      required: true,
    },
  },
  computed: {
    ...mapGetters('helper', ['isIos']),
    isMobile() {
      return this.$vuetify.breakpoint.xsOnly;
    },
    drawer: {
      get() {
        return this.showDrawer;
      },
      set(val) {
        this.$emit('set-drawer', val);
      },
    },
    drawerItems() {
      let items = [...this.items];
      if (this.isMobile) {
        items = this.items.filter((i) => {
          const isReportHeader = i.header === 'reports';
          const areReportItems = i.to && i.to.includes('reports');
          return !isReportHeader && !areReportItems;
        });
      }
      return items;
    },
    scrollbarHeight() {
      // 64 - height of toolbar
      const totalHeight = 64;
      return totalHeight;
    },
  },
  created() {
    const appId = localStorage.getItem('appId');
    this.setActiveAppId(appId ? JSON.parse(appId) : null);
  },
  methods: {
    ...mapMutations('webApp', ['setActiveAppId']),
    setActiveApp(item) {
      this.setActiveAppId(item.id);
      localStorage.setItem('appId', item.id);
    },
  },
};
</script>
