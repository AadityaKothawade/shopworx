<template>
  <v-card class="transparent" flat>
    <user-avatar />
    <validation-observer #default="{ handleSubmit }">
      <v-form @submit.prevent="handleSubmit(onUpdateProfile)">
        <v-card-text class="py-0 pt-2">
          <v-row>
            <v-col cols="12" sm="6" class="py-0">
              <validation-provider
                rules="required"
                name="firstName"
                #default="{ errors }"
              >
                <v-text-field
                  filled
                  type="text"
                  id="firstName"
                  v-model="firstName"
                  :disabled="loading"
                  :error-messages="errors"
                  autocomplete="given-name"
                  prepend-icon="$identifier"
                  :label="$t('user.profile.firstName')"
                ></v-text-field>
              </validation-provider>
            </v-col>
            <v-col cols="12" sm=6 class="py-0">
              <validation-provider
                rules="required"
                name="lastName"
                #default="{ errors }"
              >
                <v-text-field
                  filled
                  type="text"
                  id="lastName"
                  v-model="lastName"
                  :disabled="loading"
                  :error-messages="errors"
                  autocomplete="family-name"
                  :class="$vuetify.breakpoint.xsOnly ? 'ml-8' : ''"
                  :label="$t('user.profile.lastName')"
                ></v-text-field>
              </validation-provider>
            </v-col>
          </v-row>
          <validation-provider
            name="email"
            :rules="emailRules"
            #default="{ errors }"
          >
            <v-text-field
              id="email"
              filled
              type="email"
              v-model="email"
              :disabled="loading"
              autocomplete="email"
              :error-messages="errors"
              prepend-icon="$email"
              :label="$t('user.profile.email')"
            ></v-text-field>
          </validation-provider>
          <validation-provider
            name="phone"
            :rules="phoneRules"
            #default="{ errors }"
          >
            <div class="d-flex align-center">
              <country-selection
                :countryCode="prefix"
                @on-select="onSelectFlag"
                styles="margin-right: 10px; margin-top: -1rem;"
              />
              <v-text-field
                filled
                type="tel"
                id="phone"
                v-model="phone"
                autocomplete="tel"
                :disabled="loading"
                :error-messages="errors"
                prepend-icon="$phone"
                :prefix="prefix"
                :label="$t('user.profile.phone')"
              ></v-text-field>
            </div>
          </validation-provider>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn
            type="submit"
            color="primary"
            class="text-none"
            id="updateAccount"
            :loading="loading"
          >
            <v-icon
              left
              v-text="'$updateAccount'"
            ></v-icon>
            {{ $t('user.profile.update') }}
          </v-btn>
        </v-card-actions>
      </v-form>
    </validation-observer>
  </v-card>
</template>

<script>
import { mapState, mapActions, mapMutations } from 'vuex';
import UserAvatar from '@/components/user/settings/UserAvatar.vue';
import countries from '@shopworx/assets/countries';
import CountrySelection from '@shopworx/ui-components/widgets/Auth/CountrySelection.vue';

export default {
  name: 'UserProfile',
  components: {
    UserAvatar,
    CountrySelection,
  },
  data() {
    return {
      email: '',
      phone: '',
      lastName: '',
      firstName: '',
      prefix: '+91',
      loading: false,
    };
  },
  created() {
    if (this.me && this.me.user) {
      this.assignUser(this.me.user);
    }
  },
  watch: {
    me() {
      this.assignUser(this.me.user);
    },
  },
  computed: {
    ...mapState('user', ['me']),
    emailRules() {
      return this.phone ? 'email' : 'required|email';
    },
    phoneRules() {
      if (this.phone) {
        return [
          v => /^[0-9]{4,15}$/.test(v) || 'Phone must be valid',
        ];
      }
      if (!this.email && !this.phone) {
        return [
          v => !!v || 'Phone or email is required',
        ];
      }
    },
  },
  methods: {
    ...mapActions('user', ['updateUser']),
    ...mapMutations('helper', ['setAlert']),
    getPhoneParts(phoneNumber) {
      if (!phoneNumber) {
        return {
          prefix: '+91',
          phone: phoneNumber,
        };
      }
      const country = countries
        .slice()
        .sort((a, b) => b.code.length - a.code.length)
        .find(item => phoneNumber.startsWith(item.code.slice(1)));
      if (country) {
        return {
          prefix: country.code,
          phone: phoneNumber.substring(country.code.length - 1),
        };
      }
      return {
        prefix: '+91',
        phone: phoneNumber,
      };
    },
    assignUser(user) {
      this.firstName = user.firstname;
      this.lastName = user.lastname;
      this.email = user.emailId;
      const { prefix, phone } = this.getPhoneParts(user.phoneNumber);
      this.prefix = prefix;
      this.phone = phone;
    },
    async onUpdateProfile() {
      this.loading = true;
      const payload = {
        userId: this.me.user.id,
        emailId: this.email,
        phoneNumber: this.phone ? `${this.prefix.slice(1)}${this.phone}` : null,
        lastname: this.lastName,
        firstname: this.firstName,
      };
      const updated = await this.updateUser(payload);
      if (updated) {
        this.setAlert({
          show: true,
          type: 'success',
          message: 'UPDATED',
        });
      }
      this.loading = false;
    },
    onSelectFlag(country) {
      this.prefix = country.code;
      this.phone = this.phone + ' ';
      this.$nextTick(() => {
        this.phone = this.phone.trim();
      });
    },
  },
};
</script>
