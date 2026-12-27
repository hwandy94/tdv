(function initRepoConfig() {
  const fallback = { owner: 'YOUR_GITHUB_USERNAME', repo: 'tdv', branch: 'main' };
  let owner = fallback.owner;
  let repo = fallback.repo;
  try {
    const host = window.location.hostname || '';
    if (host.endsWith('.github.io')) {
      owner = host.replace(/\.github\.io$/i, '');
      const seg = (window.location.pathname || '/').split('/').filter(Boolean)[0];
      if (seg) repo = seg;
    }
  } catch (e) {}
  window.BIBLE_REPO_CONFIG = {
    owner, repo, branch: fallback.branch,
    editUrl(filePath) { return `https://github.com/${this.owner}/${this.repo}/edit/${this.branch}/${filePath}`; },
    issueUrl(title, body) {
      const params = new URLSearchParams({ template: 'translation-fix.yml', title, body });
      return `https://github.com/${this.owner}/${this.repo}/issues/new?${params.toString()}`;
    }
  };
})();
