import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { ScrollArea } from '@/components/ui/scroll-area.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { 
  Filter, 
  Search, 
  Calendar,
  MessageCircle,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  MoreHorizontal
} from 'lucide-react'

// 活动类型图标映射
const getActivityIcon = (type) => {
  switch (type) {
    case 'auto_post': return <TrendingUp className="w-4 h-4 text-green-500" />
    case 'message': return <MessageCircle className="w-4 h-4 text-blue-500" />
    case 'sync': return <CheckCircle className="w-4 h-4 text-orange-500" />
    case 'error': return <AlertTriangle className="w-4 h-4 text-red-500" />
    default: return <Clock className="w-4 h-4 text-gray-500" />
  }
}

// 活动类型中文名称映射
const getActivityTypeName = (type) => {
  const typeMap = {
    'auto_post': '自动发笔记',
    'message': '消息发送',
    'sync': '账号同步',
    'error': '异常提醒',
    'login': '账号登录',
    'logout': '账号登出'
  }
  return typeMap[type] || '未知活动'
}

// 单个活动项组件
const ActivityItem = ({ activity, onClick }) => {
  return (
    <div
      className="flex items-center justify-between p-3 bg-white rounded-full border border-gray-200 hover:shadow-sm transition-all cursor-pointer group"
      onClick={() => onClick && onClick(activity)}
    >
      <div className="flex items-center gap-3">
        {getActivityIcon(activity.type)}
        <div className="flex-1">
          <div className="text-sm font-medium">{activity.name}</div>
          {activity.description && (
            <div className="text-xs text-gray-500 mt-1">{activity.description}</div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-500">{activity.timestamp}</span>
        <Button
          variant="ghost"
          size="sm"
          className="w-6 h-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <MoreHorizontal className="w-3 h-3" />
        </Button>
      </div>
    </div>
  )
}

export const Workbench = ({ activities, onActivityClick, onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [dateRange, setDateRange] = useState('all')

  // 过滤活动
  const filteredActivities = activities.filter(activity => {
    const matchesSearch = activity.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = typeFilter === 'all' || activity.type === typeFilter
    
    // 简单的日期过滤（这里可以扩展为更复杂的日期范围）
    let matchesDate = true
    if (dateRange === 'today') {
      const today = new Date().toDateString()
      const activityDate = new Date().toDateString() // 这里应该使用实际的活动日期
      matchesDate = today === activityDate
    }
    
    return matchesSearch && matchesType && matchesDate
  })

  // 获取唯一的活动类型
  const uniqueTypes = [...new Set(activities.map(activity => activity.type))]

  return (
    <Card className="col-span-3 flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">工作台</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={onRefresh}
            className="w-8 h-8 p-0"
          >
            <Clock className="w-4 h-4" />
          </Button>
        </div>
        <div className="text-sm text-gray-600">最近活动</div>
        
        {/* 搜索和筛选 */}
        <div className="space-y-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="搜索活动..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-8 text-sm"
            />
          </div>
          
          <div className="flex gap-2">
            {/* 类型筛选 */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs"
            >
              <option value="all">所有类型</option>
              {uniqueTypes.map(type => (
                <option key={type} value={type}>
                  {getActivityTypeName(type)}
                </option>
              ))}
            </select>
            
            {/* 时间筛选 */}
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs"
            >
              <option value="all">所有时间</option>
              <option value="today">今天</option>
              <option value="week">本周</option>
              <option value="month">本月</option>
            </select>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-full px-4">
          {filteredActivities.length > 0 ? (
            <div className="space-y-3 py-2">
              {filteredActivities.map(activity => (
                <ActivityItem
                  key={activity.id}
                  activity={activity}
                  onClick={onActivityClick}
                />
              ))}
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500 py-8">
              {searchTerm || typeFilter !== 'all' || dateRange !== 'all' 
                ? '没有找到匹配的活动' 
                : '暂无最近活动'
              }
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

