<template>
  <v-dialog
    v-model="dialog"
    scrollable
    persistent
    max-width="500px"
    transition="dialog-transition"
  >
    <v-card>
      <v-card-title class="title font-weight-regular justify-space-between">
        Authenticate
        <v-btn small icon @click="dialog = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>
       <validation-observer #default="{ handleSubmit }" ref="loginForm">
          <v-form @submit.prevent="handleSubmit(onLogin)" v-model="isValid">
            <v-card-text>
              <identifier-input
                id="identifier_input"
                :loading="loading"
                v-model="identifier"
                @on-update="setIdentifier"
              />
              <validation-provider
                rules="required"
                name="password"
                #default="{ errors }"
              >
                <v-text-field
                  id="password_input"
                  type="password"
                  v-model="password"
                  :disabled="loading"
                  hide-details="auto"
                  :error-messages="errors"
                  :label="$t('login.password')"
                  autocomplete="new-password"
                  prepend-icon="$password"
                ></v-text-field>
              </validation-provider>
              <div class="pa-2" v-if="notAuthorizedError">
                <span style="color: red; padding: 10px;"> {{ notAuthorizedError }}</span>
              </div>
            </v-card-text>
            <v-card-actions>
              <v-btn
                block
                rounded
                id="login_btn"
                type="submit"
                color="primary"
                class="text-none"
                :loading="loading"
                :disabled="!isValid"
              >
                <v-icon
                  left
                  v-text="'$login'"
                ></v-icon>
                  Authenticate
              </v-btn>
            </v-card-actions>
          </v-form>
        </validation-observer>
    </v-card>
  </v-dialog>
</template>
<script>
import { mapActions } from 'vuex';
import IdentifierInput from '@shopworx/ui-components/widgets/Auth/IdentifierInput.vue';

export default {
  name: 'AuthByRole',
  props: {
    openAuthDialog: {
      type: Boolean,
    },
    role: {
      type: String,
      required: true,
      default: 'ADMINISTRATOR',
    },
  },
  computed: {
    dialog: {
      get() {
        return this.openAuthDialog;
      },
      set(val) {
        this.$emit('updateOpenAuthDialog', val);
      },
    },
  },
  components: {
    IdentifierInput,
  },
  data() {
    return {
      prefix: '',
      password: '',
      identifier: '',
      loading: false,
      isMobile: false,
      isValid: false,
      notAuthorizedError: null,
    };
  },
  watch: {
    password() {
      this.$refs.loginForm.validate();
    },
  },
  methods: {
    ...mapActions('auth', ['authenticate']),
    ...mapActions('user', ['getUserDetails']),
    // resetPassword() {
    //   this.$router.push({ name: 'forgot-password' });
    // },
    setIdentifier({ isMobile, prefix }) {
      this.notAuthorizedError = null;
      this.isMobile = isMobile;
      this.prefix = prefix;
    },
    async onLogin() {
      this.notAuthorizedError = null;
      this.loading = true;
      const payload = {
        identifier: this.isMobile
          ? `${this.prefix}${this.identifier}`
          : this.identifier,
        password: this.password,
      };
      const authenticated = await this.authenticate(payload);
      if (authenticated) {
        const { results } = await this.getUserDetails();
        if (results.role.roleName.toUpperCase() === this.role) {
          this.$emit('success', results.user);
          this.dialog = false;
        } else {
          this.notAuthorizedError = `Error: Only ${this.role} is Authorized for this action.`;
        }
      }
      this.loading = false;
    },
  },
};
</script>
