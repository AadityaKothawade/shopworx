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
            v-text="'$origin'"
          ></v-icon>
        </v-list-item-icon>
        <v-list-item-title>
          <img
            :src="require(`@shopworx/assets/logo/${logoName}.png`)"
            contain
            height="52"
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
    <perfect-scrollbar :style="`height: calc(100% - ${scrollbarHeight}px);`">
      <v-list
        nav
        dense
        :rounded="expandOnHover"
        :shaped="!expandOnHover"
      >
        <template v-for="(item, index) in items">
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
          <v-list-group
            v-else-if="item.children"
            :key="index"
            :value="true"
            no-action
            :prepend-icon="item.icon"
            :color="$vuetify.theme.dark ? 'primary' : 'secondary'"
          >
            <template #activator>
              <v-list-item-content>
                <v-list-item-title v-text="$t(`modules.${item.group}`)">
                </v-list-item-title>
              </v-list-item-content>
            </template>
            <v-list-item
              link
              :class="j === item.children.length - 1 ? 'mb-1' : ''"
              v-for="(child, j) in item.children"
              :key="`child-${j}`"
              :to="{ name: child.title }"
              :title="$t(`modules.${child.title}`)"
              :color="$vuetify.theme.dark ? 'primary' : 'secondary'"
            >
              <!-- <v-list-item-icon>
                <v-icon v-text="child.icon"></v-icon>
              </v-list-item-icon> -->
              <v-list-item-title>
                {{ $t(`modules.${child.title}`) }}
              </v-list-item-title>
              <v-list-item-action v-if="child.comingSoon">
                <v-tooltip bottom>
                  <template #activator="{ on, attrs }">
                    <v-icon
                      small
                      v-on="on"
                      v-bind="attrs"
                      class="mb-1"
                      color="accent"
                    >
                      mdi-timer-outline
                    </v-icon>
                  </template>
                  <span>Coming soon!</span>
                </v-tooltip>
              </v-list-item-action>
            </v-list-item>
            <v-divider
              :key="index"
              class="my-2"
            ></v-divider>
          </v-list-group>
          <v-list-item
            link
            v-else
            :key="index"
            :title="$t(`modules.${item.title}`)"
            :color="$vuetify.theme.dark ? 'primary' : 'secondary'"
          >
            <v-list-item-icon>
              <v-icon v-text="item.icon"></v-icon>
            </v-list-item-icon>
            <v-list-item-title>
              {{ $t(`modules.${item.title}`) }}
            </v-list-item-title>
            <v-list-item-action v-if="item.comingSoon">
              <v-tooltip bottom>
                <template #activator="{ on, attrs }">
                  <v-icon
                    small
                    v-on="on"
                    v-bind="attrs"
                    class="mb-1"
                    color="accent"
                  >
                    mdi-timer-outline
                  </v-icon>
                </template>
                <span>Coming soon!</span>
              </v-tooltip>
            </v-list-item-action>
          </v-list-item>
        </template>
      </v-list>
    </perfect-scrollbar>
    <template v-if="adminItems && adminItems.length">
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
          v-for="item in adminItems"
          :color="$vuetify.theme.dark ? 'primary' : 'secondary'"
        >
          <v-list-item-icon>
            <v-icon v-text="item.icon"></v-icon>
          </v-list-item-icon>
          <v-list-item-title>
            {{ $t(`modules.${item.title}`) }}
          </v-list-item-title>
          <v-list-item-action v-if="item.comingSoon">
            <v-tooltip bottom>
              <template #activator="{ on, attrs }">
                <v-icon
                  small
                  v-on="on"
                  v-bind="attrs"
                  class="mb-1"
                  color="accent"
                >
                  mdi-timer-outline
                </v-icon>
              </template>
              <span>Coming soon!</span>
            </v-tooltip>
          </v-list-item-action>
          <v-list-item-action v-if="item.external">
            <v-icon small class="mb-1">mdi-open-in-new</v-icon>
          </v-list-item-action>
        </v-list-item>
      </v-list>
    </template>
  </v-navigation-drawer>
</template>

<script>
export default {
  name: 'OriginDrawer',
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
    canHover() {
      return this.expandOnHover && this.$vuetify.breakpoint.lgAndUp;
    },
    isMini() {
      return this.miniVariant && this.$vuetify.breakpoint.lgAndUp;
    },
    logoName() {
      return this.$vuetify.theme.dark
        ? 'shopworx-dark'
        : 'shopworx-dark';
    },
    drawer: {
      get() {
        return this.showDrawer;
      },
      set(val) {
        this.$emit('set-drawer', val);
      },
    },
    scrollbarHeight() {
      // 64 - height of toolbar
      let totalHeight = 64;
      if (this.adminItems && this.adminItems.length) {
        // 40 - height of one admin item
        // 16 - list padding
        totalHeight += (40 * this.adminItems.length + 16 + 16 + 2);
      }
      return totalHeight;
    },
  },
  methods: {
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
  },
};
</script>
