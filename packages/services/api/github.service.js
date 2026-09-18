/**
 * GitHub Service
 * Pushes report files (.vm and .xml) to the swxreleases/reports repository.
 * Target: https://github.com/swxreleases/reports/tree/5.x/4.x
 *
 * Usage:
 *   1. Set token: GitHubService.setToken('ghp_xxxxx')
 *   2. Push report: GitHubService.pushReport({ reportName, reportXml, reportVm })
 *
 * The GitHub PAT requires 'repo' scope and is stored in localStorage.
 */

const GITHUB_REPO_OWNER = 'swxreleases';
const GITHUB_REPO_NAME = 'reports';
const GITHUB_BRANCH = '5.x';
const GITHUB_BASE_PATH = '4.x';
const STORAGE_KEY = 'github_pat';

class GitHubService {
  getToken() {
    return localStorage.getItem(STORAGE_KEY) || '';
  }

  setToken(token) {
    if (token) {
      localStorage.setItem(STORAGE_KEY, token);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  hasToken() {
    return !!this.getToken();
  }

  /**
   * Get the SHA of an existing file (needed for updates).
   * Returns null if file doesn't exist.
   */
  async getFileSha(filePath) {
    const token = this.getToken();
    try {
      const url = `https://api.github.com/repos/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/contents/${filePath}?ref=${GITHUB_BRANCH}`;
      const res = await fetch(url, {
        headers: {
          Authorization: `token ${token}`,
          Accept: 'application/vnd.github.v3+json',
        },
      });
      if (res.status === 200) {
        const data = await res.json();
        return data.sha;
      }
      // 404 = file doesn't exist yet, which is fine
      return null;
    } catch (e) {
      // Network error — skip SHA check, try to create fresh
      return null;
    }
  }

  /**
   * Create or update a file in the GitHub repository.
   */
  async pushFile(filePath, content, commitMessage) {
    const token = this.getToken();

    // First check if file exists (to get SHA for update)
    let sha = null;
    try {
      sha = await this.getFileSha(filePath);
    } catch (e) {
      // Ignore — will create as new file
    }

    // Base64 encode the content
    const encoded = btoa(unescape(encodeURIComponent(content)));

    const body = {
      message: commitMessage,
      content: encoded,
      branch: GITHUB_BRANCH,
    };

    if (sha) {
      body.sha = sha;
    }

    const url = `https://api.github.com/repos/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/contents/${filePath}`;
    const res = await fetch(url, {
      method: 'PUT',
      headers: {
        Authorization: `token ${token}`,
        Accept: 'application/vnd.github.v3+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errText = await res.text();
      let errMsg = `GitHub PUT failed (${res.status})`;
      try {
        const errJson = JSON.parse(errText);
        errMsg = errJson.message || errMsg;
      } catch (e) {
        errMsg = errText || errMsg;
      }
      throw new Error(errMsg);
    }

    return res.json();
  }

  /**
   * Push both .vm and .xml files for a report.
   * Files land at: 4.x/{reportName}.vm and 4.x/{reportName}.xml
   * @param {Object} params
   * @param {string} params.reportName - Report identifier (used as filename)
   * @param {string} params.reportXml - XML pipeline content
   * @param {string} params.reportVm - Velocity template content
   * @returns {Promise<{ vm: Object, xml: Object }>}
   */
  async pushReport({ reportName, reportXml, reportVm }) {
    if (!this.hasToken()) {
      throw new Error('GitHub token not configured.');
    }

    const safeName = reportName.replace(/[^a-zA-Z0-9_-]/g, '_');
    const commitMsg = `Add/Update report: ${safeName}`;

    const vmResult = await this.pushFile(
      `${GITHUB_BASE_PATH}/${safeName}.vm`,
      reportVm,
      commitMsg,
    );

    const xmlResult = await this.pushFile(
      `${GITHUB_BASE_PATH}/${safeName}.xml`,
      reportXml,
      commitMsg,
    );

    return { vm: vmResult, xml: xmlResult };
  }
}

export default new GitHubService();
