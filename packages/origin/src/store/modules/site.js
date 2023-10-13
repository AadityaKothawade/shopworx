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
  },
});
