<template>
  <v-row class="mb-0">
    <v-col
      cols="12"
      style="height: 100%; padding: 12px 16px;"
      class="d-flex justify-space-between align-center"
    >
      <img
        src="@/assets/shopworx-dark.png"
        contain
        alt="logo"
        style="height: 100%;"
        v-if="$vuetify.theme.dark"
      />
      <img
        src="@/assets/shopworx-light.png"
        contain
        alt="logo"
        style="height: 100%;"
        v-else
      />
      <div :style="`font-size: calc(${scale} * 40px);`">
        {{ dashboardTitle }}
      </div>
      <img
        contain
        alt="logo"
        style="height: 90%; margin-right: 4px;"
        src="/server/media/image/customerlogo.jpg"
      />
    </v-col>
  </v-row>
</template>

<script>
export default {
  name: 'Header',
  props: {
    dashboardTitle: {
      type: String,
      default: 'Dashboard',
    },
    scale: {
      type: Number,
      default: 1,
    },
  },
};
</script>
