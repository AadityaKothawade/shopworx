const routes = [
  {
    path: 'logoUpload',
    name: 'customerLogoUpload',
    component: () => import(/* webpackChunkName: "customer-logo-upload" */ './views/CustomerLogoUpload.vue'),
  },
];

export default routes;
