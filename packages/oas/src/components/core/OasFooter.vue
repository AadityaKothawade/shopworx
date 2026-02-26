<template>
  <v-footer
    app
    dark
    padless
  >
    <div
      class="d-flex justify-space-between align-center py-1 mx-2"
      style="width:100%"
    >
      <div
        class="d-inline-block"
      >
        <v-chip
          label
          v-if="footer.display"
          class="transparent mr-2"
          style="font-size:18px"
          v-html="footer.text"
        ></v-chip>
        <v-chip
          :color="color"
          label
          class="font-weight-medium"
        >
          <img v-if="customerLogo !== null"
            :src="require(`@shopworx/assets/logo/${logoName}.png`)"
            contain
            class="mr-4"
            height="38"
          />
          <span v-else> {{ text }}</span>
        </v-chip>
        <v-chip
          label
          class="font-weight-medium transparent ml-2"
          style="font-size:18px"
        >
          {{ date }}
          <span class="warning--text ml-4">{{ shiftName }}</span>
        </v-chip>
      </div>
      <div>
        <span class="mr-3">
          Site: {{ currentSite }}
        </span>
        |
        <oas-account />
      </div>
    </div>
  </v-footer>
</template>

<script>
import {
  mapState, mapActions, mapMutations, mapGetters,
} from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';
import OasAccount from '../util/OasAccount.vue';

export default {
  name: 'OasFooter',
  components: {
    OasAccount,
  },
  data() {
    return {
      icon: '',
      text: '',
      color: '',
      timeout: null,
      timer: null,
      date: null,
      shiftName: '',
    };
  },
  computed: {
    ...mapState('calendar', ['businessTime']),
    ...mapState('helper', ['isConnected', 'isSessionValid', 'customerLogo']),
    ...mapGetters('helper', ['locale', 'footer', 'primaryLogo']),
    ...mapGetters('user', ['fullName', 'sites', 'currentSite', 'customer', 'role']),
    logoName() {
      return `${this.primaryLogo.name}-dark`;
    },
  },
  watch: {
    isSessionValid(val) {
      if (!val) {
        clearTimeout(this.timeout);
      }
    },
  },
  methods: {
    ...mapMutations('helper', ['setIsConnected']),
    ...mapActions('helper', ['getServerTime']),
    ...mapActions('calendar', ['getBusinessTime']),
    async getConnectionStatus() {
      clearTimeout(this.timeout);
      await this.getServerTime();
      if (this.isConnected) {
        this.icon = 'mdi-cloud-outline';
        this.text = 'Server connected';
        this.color = 'success';
        await this.getBusinessTime();
        this.shiftName = this.businessTime?.shiftName;
      } else {
        this.icon = 'mdi-cloud-off-outline';
        this.text = 'Server disconnected';
        this.color = 'error';
      }
      const timeout = this.isConnected ? 60 * 1000 : 4 * 1000;
      if (navigator.onLine) {
        this.timeout = setTimeout(() => {
          this.getConnectionStatus();
        }, timeout);
      }
    },
  },
  created() {
    this.getConnectionStatus();
  },
  mounted() {
    this.timer = setInterval(() => {
      this.date = formatDate(
        new Date(),
        'PPp',
        { locale: this.locale },
      );
    }, 1000);
    window.addEventListener('offline', () => this.getConnectionStatus());
    window.addEventListener('online', () => this.getConnectionStatus());
  },
  beforeDestroy() {
    clearTimeout(this.timeout);
    clearInterval(this.timer);
  },
};
</script>
