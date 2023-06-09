const routes = [
  {
    path: 'quality-gate',
    name: 'qualityGate',
    component: () => import('./views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
