const routes = [
  {
    path: 'eol-quality-gate',
    name: 'eolQualityGate',
    component: () => import('./views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
