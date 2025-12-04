import { githubRequest } from './github.js';

export function searchUsers(query) {
  return githubRequest(`https://api.github.com/search/users?q=${query}&per_page=100`);
}

export function getUserDetails(username) {
  return githubRequest(`https://api.github.com/users/${username}`);
}

export function getUserRepos(username) {
  return githubRequest(`https://api.github.com/users/${username}/repos?per_page=100`);
}

export function getRepoCommits(username, repo) {
  return githubRequest(`https://api.github.com/repos/${username}/${repo}/commits?per_page=100`);
}
