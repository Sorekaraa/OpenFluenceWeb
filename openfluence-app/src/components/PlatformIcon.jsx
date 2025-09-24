// 导入平台 logo 图标
import tiktokLogo from '../assets/tiktok-logo.png'
import instagramLogo from '../assets/instagram-logo.png'
import twitterLogo from '../assets/twitter-logo.png'
import lemon8Logo from '../assets/lemon8-logo.png'
import xiaohongshuLogo from '../assets/xiaohongshu-logo.png'

// 获取平台颜色
const getPlatformColor = (platform) => {
  const colorMap = {
    'TikTok': '#000000',
    'Instagram': '#E1306C',
    'Twitter': '#1DA1F2',
    'Lemon8': '#FFD700',
    '小红书': '#FF2442',
    'YouTube': '#FF0000',
    'Facebook': '#1877F2'
  }
  return colorMap[platform] || '#6B7280'
}

// 平台图标组件
export const PlatformIcon = ({ platform, size = 32 }) => {
  const iconMap = {
    'TikTok': tiktokLogo,
    'Instagram': instagramLogo, 
    'Twitter': twitterLogo,
    'Lemon8': lemon8Logo,
    '小红书': xiaohongshuLogo,
    'YouTube': '📺',
    'Facebook': '👥'
  }
  
  const logoSrc = iconMap[platform]
  
  // 如果有真实 logo 图片，使用图片
  if (logoSrc && typeof logoSrc === 'string' && logoSrc.includes('.png')) {
    return (
      <img 
        src={logoSrc}
        alt={`${platform} logo`}
        className="rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    )
  }
  
  // 否则使用 emoji 图标
  return (
    <div 
      className={`flex items-center justify-center rounded-full text-white font-bold`}
      style={{ 
        width: size, 
        height: size, 
        fontSize: size * 0.5,
        backgroundColor: getPlatformColor(platform)
      }}
    >
      {logoSrc || '📱'}
    </div>
  )
}

