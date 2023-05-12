<template>
  <v-flex>
    <v-card class="pa-1">
      <v-card-title>
        <strong>{{ title }}</strong>
        </v-card-title>
      <v-divider></v-divider>
      <v-card-text>
        <v-row>
          <v-col>
            <v-carousel cycle
            hide-delimiter-background
            interval="5000"
            height="325px">
              <v-carousel-item
                v-for="(image, index) in imageList"
                :key="index"
                contain
                :src="image">
              </v-carousel-item>
            </v-carousel>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-flex>
</template>

<script>

export default {
  name: 'sop',
  components: {
  },
  props: {
    title: String,
    imageList: Array,
  },
};
</script>
