import { defineConfig } from 'vitepress'

export default defineConfig({
  base: '/hardware-lab/',

  markdown: {
    math: true
  },
  lang: 'zh-CN',
  title: '硬件手记',
  description: '从电路原理到桌面实验，记录硬件学习过程。',
  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '全部笔记', link: '/#notes' },
      { text: 'ai收集知识解惑', link: '/ai-qa/' }
    ],
    search: { provider: 'local', options: { translations: {
      button: { buttonText: '搜索笔记', buttonAriaLabel: '搜索笔记' },
      modal: { noResultsText: '没有匹配的笔记', resetButtonTitle: '清空',
        footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' } }
    }}},
    outline: { label: '文章目录', level: [2, 3] },
    returnToTopLabel: '回到顶部',
    darkModeSwitchLabel: '切换深色模式',
    sidebarMenuLabel: '菜单'
  }
})
