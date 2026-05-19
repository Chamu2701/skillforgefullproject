import axios from "axios";

const API_URL = "https://skillforge-backend-6jrp.onrender.com/api/auth/";

const register = (username, email, password) => {
  return axios.post(API_URL + "signup", {
    username,
    email,
    password,
  });
};

const login = (username, password) => {
  return axios
    .post(API_URL + "signin", {
      username,
      password,
    })
    .then((response) => {
      if (response.data.accessToken) {
        // This is where we save the token for later use!
        localStorage.setItem("user", JSON.stringify(response.data));
      }
      return response.data;
    });
};

const logout = () => {
  localStorage.removeItem("user");
};

const getCurrentUser = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  if (user && !user.roles) {
    user.roles = []; // Ensure roles always exists as an array
  }
  return user;
};

export default {
  register,
  login,
  logout,
  getCurrentUser,
};