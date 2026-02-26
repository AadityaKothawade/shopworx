import SiteService from '@shopworx/services/api/site.service';

export default ({
  actions: {
    updateSiteDetails: async (_, { siteId, payload }) => {
      try {
        const { data } = await SiteService.updateSiteDetails(siteId, payload);
        if (data) {
          return data;
        }
      } catch (e) {
        return false;
      }
      return false;
    },
    getLicense: async (_, { customerId, siteId }) => {
      try {
        const { data } = await SiteService.getLicense(customerId, siteId);
        if (data) {
          return data;
        }
      } catch (e) {
        return false;
      }
      return false;
    },
  },
});
