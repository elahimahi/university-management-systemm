import axios, { AxiosInstance, AxiosError } from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

class ApiClient {
  private client: AxiosInstance

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    })

    this.setupInterceptors()
  }

  private setupInterceptors() {
    // Request interceptor - attach token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('auth_token')
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error) => Promise.reject(error)
    )

    // Response interceptor - handle 401
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('auth_token')
          localStorage.removeItem('user')
          window.location.href = '/login'
        }
        return Promise.reject(error)
      }
    )
  }

  get<T>(url: string, config = {}) {
    return this.client.get<T>(url, config)
  }

  post<T>(url: string, data?: unknown, config = {}) {
    return this.client.post<T>(url, data, config)
  }

  put<T>(url: string, data?: unknown, config = {}) {
    return this.client.put<T>(url, data, config)
  }

  patch<T>(url: string, data?: unknown, config = {}) {
    return this.client.patch<T>(url, data, config)
  }

  delete<T>(url: string, config = {}) {
    return this.client.delete<T>(url, config)
  }
}

export const apiClient = new ApiClient()

// Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }),
  register: (data: { name: string; email: string; password: string }) =>
    apiClient.post('/auth/register', data),
  me: () => apiClient.get('/auth/me'),
  logout: () => apiClient.post('/auth/logout', {}),
}

// Admin API
export const adminAPI = {
  getUsers: (page = 1, per_page = 15) =>
    apiClient.get(`/admin/users?page=${page}&per_page=${per_page}`),
  getDepartments: () =>
    apiClient.get('/admin/departments'),
  createDepartment: (data: { name: string; description?: string }) =>
    apiClient.post('/admin/departments', data),
  getSemesters: () =>
    apiClient.get('/admin/semesters'),
  createSemester: (data: { name: string; start_date: string; end_date: string }) =>
    apiClient.post('/admin/semesters', data),
  getAuditLogs: (page = 1) =>
    apiClient.get(`/admin/audit-logs?page=${page}`),
  getStats: () =>
    apiClient.get('/admin/stats'),
}

// Student API
export const studentAPI = {
  getProfile: () =>
    apiClient.get('/students/profile'),
  updateProfile: (data: unknown) =>
    apiClient.put('/students/profile', data),
  getEnrollments: () =>
    apiClient.get('/students/enrollments'),
  getOfferings: () =>
    apiClient.get('/offerings'),
  enroll: (offering_id: number) =>
    apiClient.post(`/students/enroll/${offering_id}`, {}),
  getResults: () =>
    apiClient.get('/students/results'),
}

// Teacher API
export const teacherAPI = {
  getProfile: () =>
    apiClient.get('/teachers/profile'),
  getOfferings: () =>
    apiClient.get('/teachers/offerings'),
  createOffering: (data: unknown) =>
    apiClient.post('/teachers/offerings', data),
  getEnrolledStudents: (offering_id: number) =>
    apiClient.get(`/offerings/${offering_id}/enrollments`),
  submitResult: (enrollment_id: number, data: { marks: number; grade: string }) =>
    apiClient.post(`/teachers/results/${enrollment_id}`, data),
}

// Course API
export const courseAPI = {
  getCourses: () =>
    apiClient.get('/courses'),
  createCourse: (data: unknown) =>
    apiClient.post('/courses', data),
  updateCourse: (id: number, data: unknown) =>
    apiClient.put(`/courses/${id}`, data),
}

// Offering API
export const offeringAPI = {
  getOfferings: () =>
    apiClient.get('/offerings'),
  getOffering: (id: number) =>
    apiClient.get(`/offerings/${id}`),
  createOffering: (data: unknown) =>
    apiClient.post('/offerings', data),
}

// Department API
export const departmentAPI = {
  getDepartments: () =>
    apiClient.get('/departments'),
  getDepartment: (id: number) =>
    apiClient.get(`/departments/${id}`),
  getCoursesInDepartment: (id: number) =>
    apiClient.get(`/departments/${id}/courses`),
}
