(function initRepoConfig() {
  const fallback = {
    owner: 'hwandy94',
    repo: 'tdv',
    branch: 'main',
    siteUrl: 'https://hwandy94.github.io/tdv/'
  };
  let owner = fallback.owner;
  let repo = fallback.repo;
  let siteUrl = fallback.siteUrl;
  try {
    const proto = window.location.protocol || '';
    const host = window.location.hostname || '';
    const pathname = window.location.pathname || '/';
    if (host.endsWith('.github.io')) {
      owner = host.replace(/\.github\.io$/i, '');
      const seg = pathname.split('/').filter(Boolean)[0];
      if (seg) repo = seg;
    }
    const isLocal = !host || host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0' || host === '[::1]';
    if ((proto === 'http:' || proto === 'https:') && !isLocal) {
      let basePath = pathname.replace(/\/index\.html$/i, '');
      if (!basePath.endsWith('/')) basePath += '/';
      siteUrl = `${window.location.origin}${basePath}`;
    }
  } catch (e) {}
  window.BIBLE_REPO_CONFIG = {
    owner,
    repo,
    branch: fallback.branch,
    siteUrl,
    shareUrl(shortCode, chapter, verse) {
      if (!shortCode) return this.siteUrl;
      const hash = chapter
        ? `#${shortCode}-${chapter}${verse ? ':' + verse : ''}`
        : `#${shortCode}`;
      return `${this.siteUrl}${hash}`;
    },
    canonicalChapterUrl(bookSlug, chapter) {
      if (!bookSlug || !chapter) return this.siteUrl;
      return `${this.siteUrl}?b=${encodeURIComponent(bookSlug)}&c=${encodeURIComponent(chapter)}`;
    },
    editUrl(filePath) { return `https://github.com/${this.owner}/${this.repo}/edit/${this.branch}/${filePath}`; },
    issueUrl(title, body) {
      const params = new URLSearchParams({ template: 'translation-fix.yml', title, body });
      return `https://github.com/${this.owner}/${this.repo}/issues/new?${params.toString()}`;
    }
  };
})();
