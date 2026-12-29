import { createContentLoader } from 'vitepress'
export default createContentLoader('notes/**/*.md', {
  transform(pages) {
    return pages.map(({ url, frontmatter: meta }) => ({
      url, title: meta.title || decodeURIComponent(url.split('/').pop()).replace(/\.html$/, ''),
      date: String(meta.date || '').slice(0,10), category: meta.category || '学习笔记',
      section: meta.section, description: meta.description
    })).sort((a, b) => b.date.localeCompare(a.date))
  }
})
