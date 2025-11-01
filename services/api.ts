import axios from 'axios';

const API_BASE_URL = process.env.NODE_ENV === 'development' || __DEV__
  ? 'http://localhost:3000/api'
  : 'http://10.0.2.2:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface RegisterRequest {
  faceImage: string;
  name: string;
  email?: string;
  phone?: string;
  notes?: string;
}

export interface VerifyResponse {
  success: boolean;
  message?: string;
  user?: {
    id: number;
    name: string;
    email?: string;
    phone?: string;
    notes?: string;
  };
  confidence?: number;
  threshold?: number;
  error?: string;
}

export const registerFace = async (data: RegisterRequest): Promise<void> => {
  try {
    const response = await api.post('/auth/register', data);
    return response.data;
  } catch (error: any) {
    if (error.response) {
      throw new Error(error.response.data.error || 'Registration failed');
    } else if (error.request) {
      throw new Error('Unable to connect to server. Please check your network connection.');
    } else {
      throw new Error('An unexpected error occurred');
    }
  }
};

export const verifyFace = async (faceImage: string): Promise<VerifyResponse> => {
  try {
    const response = await api.post('/auth/verify', { faceImage });
    return response.data;
  } catch (error: any) {
    if (error.response) {
      throw new Error(error.response.data.error || 'Verification failed');
    } else if (error.request) {
      throw new Error('Unable to connect to server. Please check your network connection.');
    } else {
      throw new Error('An unexpected error occurred');
    }
  }
};

