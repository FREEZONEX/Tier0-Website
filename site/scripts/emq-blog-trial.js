// The mobile CMS variant omits the article's closing call to action.
function restoreTrialLink() {
  const articleEnd = Array.from(document.querySelectorAll('p')).find(
    paragraph => paragraph.textContent.startsWith('对于探索工业AI的制造商来说'),
  );
  const article = articleEnd?.parentElement;
  if (!article || Array.from(article.querySelectorAll('a')).some(
    link => link.textContent.trim() === '开始 Tier0 试用',
  )) return;

  const paragraph = document.createElement('p');
  paragraph.className = articleEnd.className;
  const trial = document.createElement('a');
  trial.className = 'framer-text framer-styles-preset-lt0vr8';
  trial.href = 'https://studio.tier0.cn/login';
  trial.target = '_blank';
  trial.rel = 'noopener noreferrer';
  trial.textContent = '开始 Tier0 试用';
  paragraph.append(trial);
  articleEnd.after(paragraph);
}

restoreTrialLink();
new MutationObserver(restoreTrialLink).observe(document.body, {
  childList: true,
  subtree: true,
});
