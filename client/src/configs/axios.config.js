import axios from "axios";
import useUserStore from "../stores/userStore";

const api = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
  withCredentials:true
});


api.interceptors.request.use(
  (config) => {
    const token = useUserStore.getState().token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error(error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    console.error("interceptors error",error.response.status)
    const originalRequest = error.config;
    if(error?.response?.status === 401 && originalRequest.url !== "auth/refresh-token") {
      
     try{
      const res = await api.get("auth/refresh-token")
      const newAccessToken = res.data.token
      useUserStore.setState({
        token: newAccessToken
      })
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return api(originalRequest);
      console.log(res)
     } catch(error) {
      useUserStore.setState({
        user:null,
        token:null
      })
      return Promise.reject(error)
    }
  }
  return Promise.reject(error);
}
);

export default api;
