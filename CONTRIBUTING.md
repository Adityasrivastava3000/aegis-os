# Contributing to Aegis OS

Thank you for your interest in contributing to **Aegis OS**! We welcome community contributions to strengthen digital public safety infrastructure.

---

## 1. Code of Conduct

By participating in this project, you agree to abide by our [Code of Conduct](CODE_OF_CONDUCT.md). Please report any unacceptable behavior to security@aegis.gov.in.

---

## 2. How to Contribute

### Reporting Bugs
* Search existing issues to ensure the bug hasn't already been reported.
* Open a new issue using our Bug Report template.
* Include detailed steps to reproduce the issue, along with logs and environment details.

### Submitting Pull Requests
1. Fork the repository and create your feature branch (`git checkout -b feature/my-feature`).
2. Ensure your changes build without errors:
   ```bash
   npm run build:citizen && npm run build:police && npm run build:admin && npm run build:bank
   ```
3. Format code using Prettier:
   ```bash
   npx prettier --write "apps/*/app/**/*.tsx" "apps/*/app/**/*.ts" "packages/**/*.ts"
   ```
4. Commit your changes following conventional commit syntax (`git commit -m 'feat: add feature'`).
5. Push to your branch and submit a Pull Request.

---

## 3. Security Vulnerability Reporting

Please do **NOT** report security vulnerabilities via public GitHub issues. Review our [Security Policy](SECURITY.md) for instructions on submitting security advisories.
