import axios from "axios"; // Import the axios library for making HTTP requests

const axiosInstance = axios.create({ // Create a new axios instance with custom configuration
  baseURL: import.meta.env.VITE_API_URL, // Set the base URL for all requests from environment variables
  withCredentials: true, // by adding this field browser will send the cookies to server automatically, on every single req
}); // End of axios instance configuration

export default axiosInstance; // Export the axios instance for use throughout the application

