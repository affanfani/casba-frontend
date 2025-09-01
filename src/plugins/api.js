const { default: Axios } = require("axios");

// Connect with Vistim API
const api = Axios.create({
  baseURL: 'TBD',
  headers: {
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
    'Content-Type': 'application/json',
  }
});
// Add authorization

export default api;