const axios = require('axios');

const apiCall = async (method, url, data = null, token = null) => {
  try {
    const config = {
      method,
      url,
      headers: {},
    };

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || error.message,
      status: error.response?.status || 500,
    };
  }
};

module.exports = { apiCall };
