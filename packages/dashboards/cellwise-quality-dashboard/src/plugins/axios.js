/* eslint-disable import/no-extraneous-dependencies */
import axios from 'axios';

const baseDomain = '';
const baseURL = `${baseDomain}`;

export default axios.create({
  baseURL,
});
