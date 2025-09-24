import { useState, useEffect } from 'react'
import { AccountList } from './components/AccountList'
import { ChatArea } from './components/ChatArea'
import { Workbench } from './components/Workbench'
import { accountsAPI, messagesAPI, activitiesAPI } from './services/api'
import './App.css'

function App() {
  // 状态管理
  const [accounts, setAccounts] = useState([])
  const [selectedAccountId, setSelectedAccountId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [platformFilter, setPlatformFilter] = useState('all')
  const [messages, setMessages] = useState([])
  const [activities, setActivities] = useState([])
  const [hasMoreMessages, setHasMoreMessages] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // 获取当前选中账号
  const selectedAccount = accounts.find(acc => acc.id === selectedAccountId)

  // 初始化数据加载
  useEffect(() => {
    loadInitialData()
  }, [])

  // 当选中账号变化时，加载对应的消息
  useEffect(() => {
    if (selectedAccountId) {
      loadMessages(selectedAccountId)
    } else {
      setMessages([])
    }
  }, [selectedAccountId])

  // 加载初始数据
  const loadInitialData = async () => {
    try {
      setIsLoading(true)
      
      // 并行加载账号和活动数据
      const [accountsResponse, activitiesResponse] = await Promise.all([
        accountsAPI.getAccounts(),
        activitiesAPI.getActivities({ limit: 20 })
      ])

      if (accountsResponse.success) {
        setAccounts(accountsResponse.data)
      }

      if (activitiesResponse.success) {
        setActivities(activitiesResponse.data)
      }
    } catch (error) {
      console.error('加载初始数据失败:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // 加载消息
  const loadMessages = async (accountId, page = 1) => {
    try {
      const response = await messagesAPI.getMessages(accountId, { page, limit: 50 })
      
      if (response.success) {
        setMessages(response.data)
        setHasMoreMessages(response.pagination.has_more)
      }
    } catch (error) {
      console.error('加载消息失败:', error)
    }
  }

  // 发送消息处理
  const handleSendMessage = async (messageText) => {
    if (!selectedAccountId) return

    try {
      // 发送消息到后端
      const response = await messagesAPI.sendMessage(selectedAccountId, {
        text: messageText
      })

      if (response.success) {
        // 重新加载消息列表以获取最新状态
        await loadMessages(selectedAccountId)
        
        // 创建活动记录
        await activitiesAPI.createActivity({
          name: `消息发送: ${messageText.substring(0, 10)}...`,
          type: 'message',
          description: `发送给 ${selectedAccount?.nickname}`,
          account_id: selectedAccountId
        })

        // 刷新活动列表
        await refreshActivities()
      }
    } catch (error) {
      console.error('发送消息失败:', error)
      throw error
    }
  }

  // 加载更多消息
  const handleLoadMoreMessages = async () => {
    if (!selectedAccountId || isLoadingMore) return

    setIsLoadingMore(true)
    
    try {
      // 计算下一页
      const nextPage = Math.floor(messages.length / 50) + 1
      const response = await messagesAPI.getMessages(selectedAccountId, { 
        page: nextPage, 
        limit: 50 
      })

      if (response.success && response.data.length > 0) {
        setMessages(prev => [...response.data, ...prev]) // 新消息插入到前面
        setHasMoreMessages(response.pagination.has_more)
      }
    } catch (error) {
      console.error('加载更多消息失败:', error)
    } finally {
      setIsLoadingMore(false)
    }
  }

  // 添加账号处理
  const handleAddAccount = async (platform) => {
    const nickname = prompt(`请输入 ${platform} 账号昵称:`)
    if (!nickname) return

    try {
      const response = await accountsAPI.createAccount({
        platform: platform,
        nickname: nickname
      })

      if (response.success) {
        // 重新加载账号列表
        const accountsResponse = await accountsAPI.getAccounts()
        if (accountsResponse.success) {
          setAccounts(accountsResponse.data)
        }

        // 创建活动记录
        await activitiesAPI.createActivity({
          name: `添加新账号: ${nickname}`,
          type: 'sync',
          description: `${platform} 平台`,
          account_id: response.data.id
        })

        // 刷新活动列表
        await refreshActivities()
      }
    } catch (error) {
      console.error('添加账号失败:', error)
      alert('添加账号失败，请重试')
    }
  }

  // 刷新活动列表
  const refreshActivities = async () => {
    try {
      const response = await activitiesAPI.getActivities({ limit: 20 })
      if (response.success) {
        setActivities(response.data)
      }
    } catch (error) {
      console.error('刷新活动列表失败:', error)
    }
  }

  // 活动点击处理
  const handleActivityClick = async (activity) => {
    console.log('点击活动:', activity)
    
    // 如果活动关联了账号，可以自动选中该账号
    if (activity.account_id && activity.account_id !== selectedAccountId) {
      setSelectedAccountId(activity.account_id)
    }
  }

  // 如果正在加载，显示加载状态
  if (isLoading) {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">正在加载 OpenFluence...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-blue-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* 标题 */}
        <h1 className="text-2xl font-bold text-gray-800 mb-6">OpenFluence</h1>
        
        <div className="grid grid-cols-12 gap-4 h-[calc(100vh-120px)]">
          {/* 左侧账号列表 */}
          <AccountList
            accounts={accounts}
            selectedAccountId={selectedAccountId}
            onSelectAccount={setSelectedAccountId}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            platformFilter={platformFilter}
            onPlatformFilterChange={setPlatformFilter}
            onAddAccount={handleAddAccount}
          />

          {/* 中间对话区域 */}
          <ChatArea
            selectedAccount={selectedAccount}
            messages={messages}
            onSendMessage={handleSendMessage}
            onLoadMoreMessages={handleLoadMoreMessages}
            hasMoreMessages={hasMoreMessages}
            isLoadingMore={isLoadingMore}
          />

          {/* 右侧工作台 */}
          <Workbench
            activities={activities}
            onActivityClick={handleActivityClick}
            onRefresh={refreshActivities}
          />
        </div>
      </div>
    </div>
  )
}

export default App

