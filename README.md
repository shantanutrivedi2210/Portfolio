# Shantanu Trivedi — Work Base / Portfolio

Public-safe hiring portfolio for Senior Technical Writer+ roles.

Modeled after a docs-as-code style multi-page site (Impact → Approach → Skills → Work → Journey).

## Preview locally

```bash
cd shantanu-portfolio
python3 -m http.server 8765
# open http://localhost:8765
```

Or open `index.html` directly in a browser.

## Publish on GitHub Pages

Target URL: **https://shantanutrivedi2210.github.io/Portfolio/**

Your Chargebee GitHub EMU accounts cannot create personal repos. From a machine logged into **personal** `shantanutrivedi2210`:

```bash
cd /Users/shantanutrivedi/work/shantanu-portfolio
gh auth login   # choose personal shantanutrivedi2210
gh repo create shantanutrivedi2210/Portfolio --public --source=. --remote=origin --push
# Settings → Pages → Deploy from branch: main / root
```

Or create the empty public `Portfolio` repo on github.com, then:

```bash
git remote add origin git@github.com:shantanutrivedi2210/Portfolio.git
git push -u origin main
```

## What’s intentionally excluded

Private Slack DMs, internal emails, customer PII, proprietary skill source code, and internal Notion/Jira links are **not** published. Impact is framed as Problem → Built → ROI with links to **live public** Chargebee docs.

## Contact

- Email: shantanutrivedi2210@gmail.com
- LinkedIn: https://www.linkedin.com/in/shantanu-trivedi-994148109/
