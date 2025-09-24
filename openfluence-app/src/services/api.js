// API 基础配置
const API_BASE_URL = '/api'

// 通用请求函数
const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  }

  try {
    const response = await fetch(url, config)
    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`)
    }
    
    return data
  } catch (error) {
    console.error('API request failed:', error)
    throw error
  }
}

// 账号相关 API
export const accountsAPI = {
  // 获取所有账号
  getAccounts: (params = {}) => {
    const queryString = new URLSearchParams(params).toString()
    return apiRequest(`/accounts${queryString ? `?${queryString}` : ''}`)
  },

  // 获取单个账号
  getAccount: (accountId) => {
    return apiRequest(`/accounts/${accountId}`)
  },

  // 创建账号
  createAccount: (accountData) => {
    return apiRequest('/accounts', {
      method: 'POST',
      body: JSON.stringify(accountData),
    })
  },

  // 更新账号
  updateAccount: (accountId, accountData) => {
    return apiRequest(`/accounts/${accountId}`, {
      method: 'PUT',
      body: JSON.stringify(accountData),
    })
  },

  // 删除账号
  deleteAccount: (accountId) => {
    return apiRequest(`/accounts/${accountId}`, {
      method: 'DELETE',
    })
  },

  // 获取平台列表
  getPlatforms: () => {
    return apiRequest('/accounts/platforms')
  },
}

// 消息相关 API
export const messagesAPI = {
  // 获取账号消息
  getMessages: (accountId, params = {}) => {
    const queryString = new URLSearchParams(params).toString()
    return apiRequest(`/messages/${accountId}${queryString ? `?${queryString}` : ''}`)
  },

  // 发送消息
  sendMessage: (accountId, messageData) => {
    return apiRequest(`/messages/${accountId}`, {
      method: 'POST',
      body: JSON.stringify(messageData),
    })
  },

  // 删除消息
  deleteMessage: (accountId, messageId) => {
    return apiRequest(`/messages/${accountId}/${messageId}`, {
      method: 'DELETE',
    })
  },

  // 重发消息
  retryMessage: (accountId, messageId) => {
    return apiRequest(`/messages/${accountId}/${messageId}/retry`, {
      method: 'POST',
    })
  },

  // 获取最新消息
  getLatestMessages: (accountId, since) => {
    const params = since ? { since } : {}
    const queryString = new URLSearchParams(params).toString()
    return apiRequest(`/messages/${accountId}/latest${queryString ? `?${queryString}` : ''}`)
  },
}

// 活动相关 API
export const activitiesAPI = {
  // 获取活动列表
  getActivities: (params = {}) => {
    const queryString = new URLSearchParams(params).toString()
    return apiRequest(`/activities${queryString ? `?${queryString}` : ''}`)
  },

  // 获取单个活动
  getActivity: (activityId) => {
    return apiRequest(`/activities/${activityId}`)
  },

  // 创建活动
  createActivity: (activityData) => {
    return apiRequest('/activities', {
      method: 'POST',
      body: JSON.stringify(activityData),
    })
  },

  // 删除活动
  deleteActivity: (activityId) => {
    return apiRequest(`/activities/${activityId}`, {
      method: 'DELETE',
    })
  },

  // 获取活动类型
  getActivityTypes: () => {
    return apiRequest('/activities/types')
  },

  // 获取活动统计
  getActivityStats: () => {
    return apiRequest('/activities/stats')
  },
}

// 导出默认 API 对象
export default {
  accounts: accountsAPI,
  messages: messagesAPI,
  activities: activitiesAPI,
}

