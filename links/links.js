/* 3MOR: every address on 3mor.co.uk/links/ lives here. Change one line, all four languages follow. */
var LINKS = {
  telegram: 'https://t.me/the3mor_ent',
  discord: 'https://discord.gg/8FMdzcv2wb',
  mirror_appstore: 'https://apps.apple.com/app/id6850829770',
  mirror_googleplay: 'https://play.google.com/store/apps/details?id=com.tremor.mirror',
  tiktok: 'https://www.tiktok.com/@3mor.entertainment',
  youtube: 'https://www.youtube.com/@3mor.entertainment',
  instagram: 'https://www.instagram.com/3mor.entertainment',
  threads: 'https://www.threads.com/@3mor.entertainment',
  x: 'https://x.com/3mor_ent',
  reddit: 'https://www.reddit.com/user/3MOR_Entertainment'
};
document.querySelectorAll('[data-link]').forEach(function (a) {
  if (LINKS[a.dataset.link]) a.href = LINKS[a.dataset.link];
});
