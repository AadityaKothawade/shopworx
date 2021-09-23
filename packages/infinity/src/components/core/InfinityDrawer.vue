<template>
  <v-navigation-drawer
    app
    dark
    floating
    color="#212121"
    v-model="drawer"
    :mini-variant="isMini"
    :expand-on-hover="canHover"
    @transitionend="toggleMini"
  >
    <v-list
      shaped
      class="py-1"
    >
      <v-list-item>
        <v-list-item-icon>
          <v-icon
            :color="$vuetify.theme.dark ? 'primary': 'secondary'"
            v-text="'$infinity'"
          ></v-icon>
        </v-list-item-icon>
        <v-list-item-title>
          <img
            :src="`/assets/logo/${logoName}.png`"
            contain
            :alt="altText"
            :height="logoSize"
          />
        </v-list-item-title>
        <v-list-item-action v-if="$vuetify.breakpoint.mdAndUp">
          <v-btn
            icon
            x-small
            class="ml-auto"
            @click="toggleExpand"
          >
            <v-icon
              v-if="!expandOnHover"
              :color="$vuetify.theme.dark ? 'primary': 'secondary'"
              v-text="'$radioMarked'"
            ></v-icon>
            <v-icon
              v-else
              :color="$vuetify.theme.dark ? 'primary': 'secondary'"
              v-text="'$radioBlank'"
            ></v-icon>
          </v-btn>
        </v-list-item-action>
      </v-list-item>
    </v-list>
    <v-list
      nav
      dense
      v-if="isIos"
      :rounded="expandOnHover"
      :shaped="!expandOnHover"
    >
      <template v-for="(item, index) in drawerItems">
        <v-subheader
          :key="index"
          v-if="item.header && !expandOnHover"
          class="text-uppercase"
          v-text="$t(`modules.${item.header}`)"
        ></v-subheader>
        <v-divider
          :key="index"
          class="my-1"
          v-else-if="item.header && expandOnHover"
        ></v-divider>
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
          :key="index"
          v-else-if="item.external"
          target="_blank"
          :href="item.to"
          :title="$t(`modules.${item.title}`)"
          :color="$vuetify.theme.dark ? 'primary' : 'secondary'"
        >
          <v-list-item-icon>
            <v-icon v-text="item.icon"></v-icon>
          </v-list-item-icon>
          <v-list-item-title v-text="$t(`modules.${item.title}`)"></v-list-item-title>
          <v-list-item-action v-if="item.external">
            <v-icon small class="mb-1">mdi-open-in-new</v-icon>
          </v-list-item-action>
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
    <perfect-scrollbar
      :style="`height: calc(100% - ${scrollbarHeight}px);`"
      v-else
    >
      <v-list
        nav
        dense
        :rounded="expandOnHover"
        :shaped="!expandOnHover"
      >
        <template v-for="(item, index) in drawerItems">
          <v-subheader
            :key="index"
            v-if="item.header && !expandOnHover"
            class="text-uppercase"
            v-text="$t(`modules.${item.header}`)"
          ></v-subheader>
          <v-divider
            :key="index"
            class="my-1"
            v-else-if="item.header && expandOnHover"
          ></v-divider>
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
            :key="index"
            v-else-if="item.external"
            target="_blank"
            :href="item.to"
            :title="item.to.toLowerCase().includes('custom')
              ? item.description
              : $t(`modules.${item.title}`)"
            :color="$vuetify.theme.dark ? 'primary' : 'secondary'"
          >
            <v-list-item-icon>
              <v-icon v-text="item.icon"></v-icon>
            </v-list-item-icon>
            <v-list-item-title v-text="item.to.toLowerCase().includes('custom')
              ? item.description
              : $t(`modules.${item.title}`)"></v-list-item-title>
            <v-list-item-action v-if="item.external">
              <v-icon small class="mb-1">mdi-open-in-new</v-icon>
            </v-list-item-action>
          </v-list-item>
          <v-list-item
            link
            :key="index"
            v-else-if="item.http"
            target="_blank"
            :href="item.to"
            :title="item.description"
            :color="$vuetify.theme.dark ? 'primary' : 'secondary'"
          >
            <v-list-item-icon>
              <v-icon v-text="item.icon"></v-icon>
            </v-list-item-icon>
            <v-list-item-title v-text="item.description"></v-list-item-title>
            <v-list-item-action>
              <v-icon small class="mb-1">mdi-open-in-new</v-icon>
            </v-list-item-action>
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
    <template v-if="drawerAdminItems && drawerAdminItems.length">
      <v-divider
        class="mt-2"
      ></v-divider>
      <v-list
        nav
        dense
        :rounded="expandOnHover"
        :shaped="!expandOnHover"
      >
        <v-list-item
          :key="item.title"
          :to="{ name: item.title }"
          v-for="item in drawerAdminItems"
          :color="$vuetify.theme.dark ? 'primary' : 'secondary'"
        >
          <v-list-item-icon>
            <v-icon v-text="item.icon"></v-icon>
          </v-list-item-icon>
          <v-list-item-title v-text="$t(`modules.${item.title}`)"></v-list-item-title>
        </v-list-item>
      </v-list>
    </template>
  </v-navigation-drawer>
</template>

<script>
import { mapMutations, mapGetters } from 'vuex';

export default {
  name: 'InfinityDrawer',
  props: {
    showDrawer: {
      default: null,
    },
    items: {
      type: Array,
      required: true,
    },
    adminItems: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      expandOnHover: false,
      miniVariant: false,
    };
  },
  computed: {
    ...mapGetters('helper', ['isIos']),
    ...mapGetters('helper', ['primaryLogo', 'primaryText']),
    logoName() {
      return this.$vuetify.theme.dark
        ? `${this.primaryLogo.name}-dark`
        : `${this.primaryLogo.name}-dark`;
    },
    logoSize() {
      return this.primaryLogo.size;
    },
    altText() {
      return `${this.primaryLogo.name} logo`;
    },
    isMobile() {
      return this.$vuetify.breakpoint.xsOnly;
    },
    canHover() {
      return this.expandOnHover && this.$vuetify.breakpoint.lgAndUp;
    },
    isMini() {
      return this.miniVariant && this.$vuetify.breakpoint.lgAndUp;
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
    drawerAdminItems() {
      return this.isMobile ? [] : this.adminItems;
    },
    scrollbarHeight() {
      // 64 - height of toolbar
      let totalHeight = 64;
      if (this.drawerAdminItems && this.drawerAdminItems.length) {
        // 40 - height of one admin item
        // 16 - list padding
        totalHeight += (40 * this.drawerAdminItems.length + 16 + 16 + 1);
      }
      return totalHeight;
    },
  },
  created() {
    const appId = localStorage.getItem('appId');
    this.setActiveAppId(appId ? JSON.parse(appId) : null);
  },
  methods: {
    ...mapMutations('webApp', ['setActiveAppId']),
    toggleExpand() {
      this.expandOnHover = !this.expandOnHover;
      if (!this.expandOnHover) {
        this.miniVariant = this.expandOnHover;
      }
    },
    toggleMini() {
      if (this.expandOnHover) {
        this.miniVariant = this.expandOnHover;
      }
    },
    setActiveApp(item) {
      this.setActiveAppId(item.id);
      localStorage.setItem('appId', item.id);
    },
  },
};
</script>
