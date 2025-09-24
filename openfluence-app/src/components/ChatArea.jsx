import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { ScrollArea } from '@/components/ui/scroll-area.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu.jsx'
import { 
  Send, 
  TrendingUp, 
  Users, 
  BarChart3,
  Clock,
  CheckCircle,
  XCircle,
  MoreHorizontal,
  Copy,
  Trash2,
  Reply,
  Flag,
  RefreshCw
} from 'lucide-react'

// 消息状态图标组件
const MessageStatusIcon = ({ status }) => {
  switch (status) {
    case 'sending': return <Clock className="w-3 h-3 text-yellow-500" />
    case 'delivered': return <CheckCircle className="w-3 h-3 text-green-500" />
    case 'failed': return <XCircle className="w-3 h-3 text-red-500" />
    default: return null
  }
}

// 单个消息组件
const MessageItem = ({ message, onRetry, onCopy, onDelete, onReply }) => {
  const [showMenu, setShowMenu] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(message.text)
    onCopy && onCopy(message)
    setShowMenu(false)
  }

  const handleDelete = () => {
    onDelete && onDelete(message.id)
    setShowMenu(false)
  }

  const handleReply = () => {
    onReply && onReply(message)
    setShowMenu(false)
  }

  const handleRetry = () => {
    onRetry && onRetry(message.id)
    setShowMenu(false)
  }

  return (
    <div className={`flex ${message.from === 'me' ? 'justify-end' : 'justify-start'} group`}>
      <div className={`max-w-[70%] ${message.from === 'me' ? 'order-2' : 'order-1'}`}>
        <div
          className={`px-4 py-2 rounded-2xl relative ${
            message.from === 'me'
              ? 'bg-blue-500 text-white rounded-br-sm'
              : 'bg-gray-100 text-gray-800 rounded-bl-sm'
          }`}
        >
          {/* 消息内容 - 支持简单的富文本 */}
          <div className="whitespace-pre-wrap break-words">
            {message.text.split('\n').map((line, index) => (
              <div key={index}>
                {line.split(/(https?:\/\/[^\s]+)/g).map((part, partIndex) => 
                  /^https?:\/\//.test(part) ? (
                    <a 
                      key={partIndex} 
                      href={part} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="underline hover:no-underline"
                    >
                      {part}
                    </a>
                  ) : (
                    <span key={partIndex}>{part}</span>
                  )
                )}
              </div>
            ))}
          </div>

          {/* 消息菜单 */}
          <DropdownMenu open={showMenu} onOpenChange={setShowMenu}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className={`absolute -top-2 -right-2 w-6 h-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity ${
                  message.from === 'me' ? 'text-white hover:bg-blue-600' : 'text-gray-600 hover:bg-gray-200'
                }`}
              >
                <MoreHorizontal className="w-3 h-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleCopy}>
                <Copy className="w-4 h-4 mr-2" />
                复制
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleReply}>
                <Reply className="w-4 h-4 mr-2" />
                回复
              </DropdownMenuItem>
              {message.status === 'failed' && (
                <DropdownMenuItem onClick={handleRetry}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  重发
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={handleDelete} className="text-red-600">
                <Trash2 className="w-4 h-4 mr-2" />
                删除
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Flag className="w-4 h-4 mr-2" />
                标记
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        {/* 消息时间和状态 */}
        <div className={`flex items-center gap-1 mt-1 text-xs text-gray-500 ${
          message.from === 'me' ? 'justify-end' : 'justify-start'
        }`}>
          <span>{message.timestamp}</span>
          {message.from === 'me' && <MessageStatusIcon status={message.status} />}
        </div>
      </div>
    </div>
  )
}

export const ChatArea = ({ 
  selectedAccount, 
  messages, 
  onSendMessage, 
  onLoadMoreMessages,
  hasMoreMessages = false,
  isLoadingMore = false 
}) => {
  const [messageInput, setMessageInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const scrollAreaRef = useRef(null)
  const messagesEndRef = useRef(null)

  // 自动滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // 发送消息
  const handleSendMessage = async () => {
    if (!messageInput.trim() || !selectedAccount || isLoading) return

    setIsLoading(true)
    try {
      await onSendMessage(messageInput)
      setMessageInput('')
    } catch (error) {
      console.error('发送消息失败:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // 插入快捷标签
  const insertTag = (tag) => {
    setMessageInput(prev => prev + `「${tag}」`)
  }

  // 处理键盘事件
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  // 处理上滑加载更多
  const handleScroll = (e) => {
    const { scrollTop } = e.target
    if (scrollTop === 0 && hasMoreMessages && !isLoadingMore) {
      onLoadMoreMessages && onLoadMoreMessages()
    }
  }

  return (
    <Card className="col-span-6 flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">
          {selectedAccount ? `与 ${selectedAccount.nickname} 的对话` : '对话'}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-0">
        {/* 消息区域 */}
        <ScrollArea 
          className="flex-1 px-4" 
          ref={scrollAreaRef}
          onScrollCapture={handleScroll}
        >
          {/* 加载更多指示器 */}
          {isLoadingMore && (
            <div className="flex justify-center py-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <RefreshCw className="w-4 h-4 animate-spin" />
                加载更多消息...
              </div>
            </div>
          )}

          {selectedAccount && messages && messages.length > 0 ? (
            <div className="space-y-4 py-4">
              {messages.map(message => (
                <MessageItem
                  key={message.id}
                  message={message}
                  onCopy={(msg) => console.log('复制消息:', msg.text)}
                  onDelete={(id) => console.log('删除消息:', id)}
                  onReply={(msg) => setMessageInput(`回复 @${msg.from}: `)}
                  onRetry={(id) => console.log('重发消息:', id)}
                />
              ))}
              <div ref={messagesEndRef} />
            </div>
          ) : selectedAccount ? (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              还没有消息
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              请先从左侧选择一个账号开始对话
            </div>
          )}
        </ScrollArea>

        {/* 输入区域 */}
        {selectedAccount && (
          <div className="border-t p-4 space-y-3">
            {/* 快捷标签 */}
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => insertTag('数字趋势')}
              >
                <TrendingUp className="w-4 h-4 mr-1" />
                数字趋势
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => insertTag('数字员工')}
              >
                <Users className="w-4 h-4 mr-1" />
                数字员工
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => insertTag('社群状况')}
              >
                <BarChart3 className="w-4 h-4 mr-1" />
                社群状况
              </Button>
            </div>

            {/* 输入框 */}
            <div className="flex gap-2">
              <Textarea
                placeholder="输入消息... (Shift+Enter 换行)"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 min-h-[40px] max-h-[120px] resize-none"
                disabled={isLoading}
              />
              <Button 
                onClick={handleSendMessage} 
                disabled={!messageInput.trim() || isLoading}
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

