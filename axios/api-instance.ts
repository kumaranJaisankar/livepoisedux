import axios from "axios";
import { getSession } from "next-auth/react";

// --------Spring API Axios Instance--------//

export const springApiInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_SPRING_API_BASE_URL, // Replace with your backend URL
});

springApiInstance.interceptors.request.use(async (config) => {
  const session = await getSession();

  if (config.url && config.url.includes("/auth/register")) {
    return config;
  }

  if (session?.accessToken) {
    config.headers.Authorization = `Bearer ${session.accessToken}`;
  }
  return config;
});

//------- FastAPI Axios Instance-----------//

export const fastApiInstance = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_FAST_API_BASE_URL ||
    "https://livepoised.vannadev.com/fastapi",
  withCredentials: true,
});

fastApiInstance.interceptors.request.use((config) => {
  ///as of now no need access token for this api
  //   const auth = useAuth();
  //   //   const token = auth.getToken();
  //   //   console.log("API Interceptor Token:", token);
  //   if (config.url && config.url.includes("/auth/register")) {
  //     return config;
  //   }
  //   const token = localStorage.getItem("access_token");
  //   if (token) config.headers.Authorization = `Bearer ${token}`;
  //   //   const token = localStorage.getItem("token");
  //   //  config.headers.Authorization = `Bearer SNxKHkIHc1BfluPnAIY/3WNK2SbrpN6T3R/31hAG0WOs=`;
  return config;
});
