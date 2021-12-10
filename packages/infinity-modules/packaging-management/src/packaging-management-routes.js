const routes = [
  {
    path: 'packaging-management',
    name: 'packagingManagement',
    component: () => import(/* webpackChunkName: "parameter-configuration" */ './views/PackagingManagement.vue'),
    meta: {
      // permissionRequired: true,
    },
  },
  // {
  //   path: 'packaging-management',
  //   name: 'packagingManagement',
  //   component: () => import(/* webpackChunkName: "parameter-configuration" */ './views/PackagingManagementEB07.vue'),
  //   meta: {
  //     // permissionRequired: true,
  //   },
  // },
];

export default routes;
