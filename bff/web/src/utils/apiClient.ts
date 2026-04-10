import axios, { Method, AxiosRequestConfig } from 'axios';

interface ApiResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  status?: number;
}

export const apiCall = async <T = any>(
  method: Method,
  url: string,
  data: any = null,
  token: string | null = null
): Promise<ApiResult<T>> => {
  try {
    const config: AxiosRequestConfig = {
      method,
      url,
      headers: {} as Record<string, string>,
    };

    if (token) {
      (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
    }

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    return { success: true, data: response.data };
  } catch (error: any) {
    return {
      success: false,
      error: error.response?.data?.message || error.message,
      status: error.response?.status || 500,
    };
  }
};
