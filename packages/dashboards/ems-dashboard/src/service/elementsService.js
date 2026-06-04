// import Service from '../plugins/axios';

// const reqConfig = { };

// export default {
//   getRecords(elementName, customerId, userId, queryParams = '') {
//     try {
//       const query = queryParams || '';
//       const url =
//  `/server/elements/${elementName}/records?customerid=${customerId}&userid=${userId}${query}`;
//       return Service.get(url, reqConfig);
//     } catch (e) {
//       throw new Error(e);
//     }
//   },

//   executeReport(reportName, customerId, userId, payload) {
//     try {
//       const url =
//  `/server/executereport/${reportName}?customerid=${customerId}&userid=${userId}&all=false`;
//       return Service.post(url, payload, reqConfig);
//     } catch (e) {
//       throw new Error(e);
//     }
//   },

//   getCurrentShift(customerId, userId) {
//     try {
//       const url =
//  `/server/shiftfortimestamp?customerid=${customerId}&userid=${userId}`;
//       return Service.get(url, reqConfig);
//     } catch (e) {
//       throw new Error(e);
//     }
//   },

//   serverTime(customerId, userId) {
//     try {
//       const url =
//  `/server/servertime?customerid=${customerId}&userid=${userId}`;
//       return Service.get(url, reqConfig);
//     } catch (e) {
//       throw new Error(e);
//     }
//   },

//   createRecord(elementName, customerId, userId, postData) {
//     try {
//       const url =
//  `/server/elements/${elementName}/records?customerid=${customerId}&userid=${userId}`;
//       return Service.post(url, postData, reqConfig);
//     } catch (e) {
//       throw new Error(e);
//     }
//   },

//   createRecordV2(elementName, customerId, userId, postData) {
//     try {
//       const url =
//  `/server/elements/${elementName}/records/v2?customerid=${customerId}&userid=${userId}`;
//       return Service.post(url, postData, reqConfig);
//     } catch (e) {
//       throw new Error(e);
//     }
//   },

//   updateRecord(elementName, id, customerId, userId, postData) {
//     try {
//       const url =
//  `/server/elements/${elementName}/records/${id}?customerid=${customerId}&userid=${userId}`;
//       return Service.put(url, postData, reqConfig);
//     } catch (e) {
//       throw new Error(e);
//     }
//   },

//   getJson(filename) {
//     try {
//       return Service.get(`/assets/${filename}`);
//     } catch (e) {
//       throw new Error(e);
//     }
//   },
// };
