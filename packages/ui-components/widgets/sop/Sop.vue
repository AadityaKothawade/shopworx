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
            <v-row  class="slideshow-container mySlides fade"
              v-for="image in imageList" :key="image">
                <v-img :src=image  style="aspect-ratio: 27 / 10;"></v-img>
              </v-row>
            <div style="text-align: center;">
              <span v-for="index in imageList" :key="index" class="dot"></span>
            </div>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-flex>
</template>

<script>

export default {
  name: 'sop',
  props: {
    title: String,
    imageList: Array,
  },
  data() {
    return {
      slideIndex: 0,
    };
  },
  async created() {
    setTimeout(this.showSlides, 2000);
  },
  methods: {
    showSlides() {
      let i;
      const slides = document.getElementsByClassName('mySlides');
      const dots = document.getElementsByClassName('dot');
      for (i = 0; i < slides.length; i += 1) {
        slides[i].style.display = 'none';
      }
      this.slideIndex += 1;
      if (this.slideIndex > slides.length) { this.slideIndex = 1; }
      for (i = 0; i < dots.length; i += 1) {
        dots[i].className = dots[i].className.replace(' active', '');
      }
      slides[this.slideIndex - 1].style.display = 'block';
      dots[this.slideIndex - 1].className += ' active';
      setTimeout(this.showSlides, 5000);
    },
  },
};
</script>

<style scoped>

.mySlides {display: none;}

img {vertical-align: middle;}

.slideshow-container {
  max-width: 1000px;
  position: relative;
  margin: auto;
}

.dot {
  height: 10px;
  width: 10px;
  margin: 0 2px;
  background-color: #bbb;
  border-radius: 50%;
  display: inline-block;
  transition: background-color 0.6s ease;
}

.active {
  background-color: #717171;
}

.fade {
  animation-name: fade;
  animation-duration: 1.5s;
}

@keyframes fade {
  from {opacity: .4}
  to {opacity: 1}
}

</style>
