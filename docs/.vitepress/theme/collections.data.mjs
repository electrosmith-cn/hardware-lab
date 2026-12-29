import { createContentLoader } from 'vitepress'

export default createContentLoader('*/index.md', {
  transform(pages) {
    return pages
      .filter(page => page.frontmatter.collectionOrder != null)
      .sort((a, b) => a.frontmatter.collectionOrder - b.frontmatter.collectionOrder)
      .map(({ url, frontmatter }) => ({ url, title: frontmatter.title }))
  }
})
