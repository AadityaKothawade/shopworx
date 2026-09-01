<template>
  <div class="d-flex align-center">
    <div class="d-flex mr-2">
      <country-selection
        v-if="prefix"
        :countryCode="prefix"
        @on-select="onSelectFlag"
        styles="margin-right: 2px; margin-top: 4px;"
      />
      <span v-else>
        <v-icon>
          {{'$identifier'}}
        </v-icon>
      </span>
    </div>

    <validation-provider
      vid="identifier"
      #default="{ errors }"
      :name="identifierField"
      :rules="identifierValidationRules"
    >
      <v-text-field
        :id="id"
        autofocus
        type="email"
        ref="username"
        :prefix="prefix"
        :disabled="loading"
        v-model="identifier"
        autocomplete="username"
        :error-messages="errors"
        :label="$t('login.identifier')"
        prepend-icon="$identifier"
      ></v-text-field>
    </validation-provider>
  </div>
</template>

<script>
import CountrySelection from '@shopworx/ui-components/widgets/Auth/CountrySelection.vue';

export default {
  name: 'IdentifierInput',
  props: {
    value: {
      type: String,
      required: true,
    },
    id: {
      type: String,
      default: 'identifier',
    },
    loading: {
      type: Boolean,
      default: false,
    },
  },
  components: {
    CountrySelection,
  },
  data() {
    return {
      countryCode: '+91',
    };
  },
  computed: {
    isMobileNumber() {
      return this.isNumberic(this.identifier);
    },
    prefix() {
      return this.isMobileNumber ? this.countryCode : '';
    },
    identifierField() {
      return this.isMobileNumber
        ? 'phone'
        : 'email';
    },
    identifierValidationRules() {
      if (this.isMobileNumber) {
        return [
          v => !!v || this.$t('auth.phoneRequired'),
          v => /^[0-9]{4,15}$/.test(v) || this.$t('auth.phoneInvalid'),
        ];
      }
      return [
        v => !!v || this.$t('auth.emailRequired'),
        v => /.+@.+\..+/.test(v) || this.$t('auth.emailInvalid'),
      ];
    },
    identifier: {
      get() {
        return this.value;
      },
      set(val) {
        this.$emit('input', val);
      },
    },
  },
  watch: {
    identifier() {
      this.$emit('on-update', {
        isMobile: this.isMobileNumber,
        prefix: this.prefix.slice(1),
      });
    },
  },
  methods: {
    isNumberic(candidate) {
      if (typeof (candidate) === 'number') return Number.isFinite(candidate);
      if (typeof (candidate) === 'string') {
        return (candidate.trim() !== '') && Number.isFinite(Number(candidate));
      }
      return false;
    },
    onSelectFlag(country) {
      this.countryCode = country.code;
      this.$nextTick(() => {
        if (this.$refs.username) {
          this.$refs.username.validate();
        }
        this.$emit('on-update', {
          isMobile: this.isMobileNumber,
          prefix: this.prefix.slice(1),
        });
      });
    },
  },
};
</script>
