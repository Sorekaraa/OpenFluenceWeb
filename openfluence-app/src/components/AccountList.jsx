import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { ScrollArea } from '@/components/ui/scroll-area.jsx'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx'
import { Search, Plus, Settings, CheckCircle } from 'lucide-react'
import { PlatformIcon } from './PlatformIcon'

export const AccountList = ({ 
  accounts, 
  selectedAccountId, 
  onSelectAccount, 
  searchTerm, 
  onSearchChange,
  platformFilter,
  onPlatformFilterChange,
  onAddAccount 
}) => {
  const [isAddAccountOpen, setIsAddAccountOpen] = useState(false)
  const [isManageMode, setIsManageMode] = useState(false)

  // 过滤账号
  const filteredAccounts = accounts.filter(account => {
    const matchesSearch = account.nickname.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesPlatform = platformFilter === 'all' || account.platform === platformFilter
    return matchesSearch && matchesPlatform
  })

  // 获取唯一平台列表
  const uniquePlatforms = [...new Set(accounts.map(acc => acc.platform))]

  const handleAddPlatform = (platform) => {
    onAddAccount(platform)
    setIsAddAccountOpen(false)
  }

  return (
    <Card className="col-span-3 flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">账号列表</CardTitle>
          <div className="flex gap-2">
            <Dialog open={isAddAccountOpen} onOpenChange={setIsAddAccountOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline">
                  <Plus className="w-4 h-4 mr-1" />
                  添加
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>账号管理</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-4 py-4">
                  {['小红书', 'Twitter', 'Instagram', 'Lemon8', 'TikTok'].map(platform => (
                    <Button
                      key={platform}
                      variant="outline"
                      className="h-16 flex flex-col items-center gap-2"
                      onClick={() => handleAddPlatform(platform)}
                    >
                      <PlatformIcon platform={platform} size={24} />
                      <span className="text-sm">{platform}</span>
                    </Button>
                  ))}
                </div>
                <Button className="w-full" onClick={() => setIsAddAccountOpen(false)}>
                  点此创建多平台账号
                </Button>
              </DialogContent>
            </Dialog>
            <Button 
              size="sm" 
              variant={isManageMode ? "default" : "outline"}
              onClick={() => setIsManageMode(!isManageMode)}
            >
              <Settings className="w-4 h-4 mr-1" />
              {isManageMode ? '完成' : '管理'}
            </Button>
          </div>
        </div>
        
        {/* 搜索和筛选 */}
        <div className="space-y-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="搜索账号..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={platformFilter}
            onChange={(e) => onPlatformFilterChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="all">所有平台</option>
            {uniquePlatforms.map(platform => (
              <option key={platform} value={platform}>{platform}</option>
            ))}
          </select>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-full px-4">
          <div className="space-y-2">
            {filteredAccounts.length > 0 ? (
              filteredAccounts.map(account => (
                <div
                  key={account.id}
                  onClick={() => !isManageMode && onSelectAccount(account.id)}
                  className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                    selectedAccountId === account.id 
                      ? 'bg-blue-100 border-2 border-blue-300' 
                      : 'hover:bg-gray-50'
                  } ${isManageMode ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  <PlatformIcon platform={account.platform} />
                  <div className="flex-1">
                    <div className="font-medium">{account.nickname}</div>
                    <div className="text-xs text-gray-500">{account.platform}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {/* 账号状态指示器 */}
                    <div className={`w-2 h-2 rounded-full ${
                      account.status === 'online' ? 'bg-green-500' :
                      account.status === 'error' ? 'bg-red-500' : 'bg-gray-400'
                    }`} />
                    
                    {/* 管理模式下的操作按钮 */}
                    {isManageMode && (
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" className="h-6 px-2 text-xs">
                          编辑
                        </Button>
                        <Button size="sm" variant="destructive" className="h-6 px-2 text-xs">
                          删除
                        </Button>
                      </div>
                    )}
                    
                    {/* 选中状态指示器 */}
                    {selectedAccountId === account.id && !isManageMode && (
                      <CheckCircle className="w-4 h-4 text-blue-500" />
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-500 py-8">
                {searchTerm || platformFilter !== 'all' ? '没有找到匹配的账号' : '暂无账号'}
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

