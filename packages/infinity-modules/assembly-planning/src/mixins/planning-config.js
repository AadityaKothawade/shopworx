const LEGACY_PLAN_SELECTOR_MODE = 'modelVariantCustomerLine';
const LINE_PART_MOLD_CUSTOMER_MODE = 'linePartMoldCustomer';

const getPlanningSchema = (store) => {
  const appSchema = store.state.webApp.appSchema || [];
  const licensedAssets = store.getters['user/licensedAssets'] || [];
  const licensedAssetIds = licensedAssets.map(String);
  return appSchema.filter((schema) => licensedAssetIds.includes(String(schema.assetId)));
};

const resolvePlanSelectorMode = (planningSchema) => {
  const schemaWithSelectorMode = planningSchema.find(
    (schema) => schema.planSelectorMode || schema.planSelectionMode,
  );
  if (schemaWithSelectorMode) {
    return schemaWithSelectorMode.planSelectorMode
      || schemaWithSelectorMode.planSelectionMode;
  }

  const moldBasedSchema = planningSchema.find((schema) => {
    const composition = (schema.partMatrixComposition || []).map((value) => value.toLowerCase());
    return composition.includes('mold') || composition.includes('tool');
  });
  if (moldBasedSchema) {
    return LINE_PART_MOLD_CUSTOMER_MODE;
  }

  return LEGACY_PLAN_SELECTOR_MODE;
};

export const fetchPartMatrixRecords = async (store) => {
  const records = await store.dispatch(
    'element/getRecords',
    {
      elementName: 'partmatrix',
    },
    { root: true },
  );

  if (records && records.length) {
    return records.map((matrix) => ({
      ...matrix,
      equipmentname: matrix.moldname || matrix.toolname || '-',
    }));
  }

  return [];
};

export default {
  computed: {
    planSelectorMode() {
      return resolvePlanSelectorMode(getPlanningSchema(this.$store));
    },
    isLinePartMoldCustomerMode() {
      return this.planSelectorMode === LINE_PART_MOLD_CUSTOMER_MODE;
    },
    isPlanImportEnabled() {
      return true;
    },
  },
};
