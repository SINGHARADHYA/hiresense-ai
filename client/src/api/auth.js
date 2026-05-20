import API from './axios';

export const loginUser = async (credentials) => {
  const { data } = await API.post('/auth/login', credentials);
  return data;
};

export const signupUser = async (userData) => {
  const { data } = await API.post('/auth/signup', userData);
  return data;
};

export const getMe = async (token) => {
  const { data } = await API.get('/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};
