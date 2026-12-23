// Shared controls. Each page can also be opened directly from a local folder.
const $ = (id) => document.getElementById(id);
const root = document.documentElement;
const theme = $('themeToggle');
function syncTheme() {
  const label = root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  theme.setAttribute('aria-label', label);
  theme.title = label;
}
syncTheme();
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('jm-theme', root.dataset.theme); } catch {}
  syncTheme();
});
window.addEventListener('pageshow', () => {
  try { root.dataset.theme = localStorage.getItem('jm-theme') || 'light'; } catch {}
  syncTheme();
});
const menu = $('menu');
function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Hide navigation' : 'Show navigation');
  $('navigation').classList.toggle('open', open);
}
menu.addEventListener('click', e => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  showMenu(open);
  if (open && !e.detail) $('navigation').querySelector('a').focus();
});
document.addEventListener('click', e => { if (!menu.contains(e.target)) showMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    showMenu(false);
    menu.focus();
  }
});
let clearStatus;
$('copy').addEventListener('click', async () => {
  const address = document.querySelector('.email-box a');
  try {
    await navigator.clipboard.writeText(address.textContent);
    $('copy-result').textContent = 'Email copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(address);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    $('copy-result').textContent = 'Email selected. Use Copy to save it.';
  }
  clearTimeout(clearStatus);
  clearStatus = setTimeout(() => $('copy-result').textContent = '', 3500);
});

function node(tag, label, cls) {
  const el = document.createElement(tag);
  if (label) el.textContent = label;
  if (cls) el.className = cls;
  return el;
}

// Aggregated from jadyn7up23/nfl-team-analysis/data/nfl_team_stats_cleaned.csv.
// Each pair contains total wins and sample count for the turnover range.
if ($('season')) {
  const seasons = {"2003":[[0,0],[13,1],[83,8],[67,10],[63,9],[30,4]],"2004":[[0,0],[34,3],[66,7],[93,11],[24,3],[39,8]],"2005":[[0,0],[52,4],[59,7],[69,8],[48,7],[28,6]],"2006":[[0,0],[39,4],[56,6],[74,9],[57,8],[30,5]],"2007":[[0,0],[29,2],[88,9],[46,7],[58,8],[35,6]],"2008":[[23,2],[45,4],[59,8],[59,9],[62,8],[7,1]],"2009":[[0,0],[47,4],[67,7],[65,8],[65,11],[12,2]],"2010":[[24,2],[41,4],[46,5],[58,8],[60,8],[27,5]],"2011":[[28,2],[30,3],[97,12],[46,7],[38,5],[17,3]],"2012":[[10,1],[80,7],[57,7],[73,10],[23,4],[12,3]],"2013":[[11,1],[69,6],[56,7],[70,10],[42,7],[7,1]],"2014":[[36,3],[20,2],[118,14],[47,8],[24,4],[10,1]],"2015":[[12,1],[88,9],[85,11],[26,4],[45,7],[0,0]],"2016":[[44,4],[88,9],[57,7],[52,9],[8,2],[5,1]],"2017":[[36,3],[61,7],[102,12],[52,8],[5,1],[0,1]],"2018":[[10,1],[128,14],[80,10],[17,3],[14,3],[5,1]],"2019":[[26,2],[92,10],[81,10],[25,4],[19,4],[12,2]],"2020":[[24,2],[118,13],[66,9],[36,6],[11,2],[0,0]],"2021":[[28,3],[58,6],[115,13],[66,9],[4,1],[0,0]],"2022":[[0,0],[76,7],[159,19],[30,5],[4,1],[0,0]],"2023":[[10,1],[112,12],[50,7],[62,7],[27,4],[11,1]],"All seasons":[[322,28],[1320,131],[1647,195],[1133,160],[701,107],[287,51]]};
  const labels = ['0–14', '15–19', '20–24', '25–29', '30–34', '35+'];
  function drawChart() {
    const key = $('season').value;
    const groups = seasons[key];
    const count = groups.reduce((sum, [,n]) => sum+n, 0);
    $('sample-size').textContent = (key === 'All seasons' ? '2003–2023' : key) + ' · ' + count + ' team records';
    $('chart').replaceChildren();
    groups.forEach(([total,n], i) => {
      const average = n ? total/n : 0;
      const column = node('div', '', 'column');
      const text = n ? average.toFixed(1) : '–';
      const desc = labels[i] + ' turnovers, ' + (n ? text+' average wins across '+n+' records' : 'no records');
      column.setAttribute('role', 'listitem');
      column.setAttribute('aria-label', desc);
      column.title = desc;
      const bar = node('div', '', 'bar');
      bar.style.height = Math.max(1, average / 17 * 100)+'%';
      bar.classList.toggle('empty', !n);
      bar.append(node('strong', text));
      column.append(bar, node('span',labels[i]));
      $('chart').append(column);
    });
  }
  $('season').addEventListener('change', drawChart);
  drawChart();
}

// Small, read-only previews. The example records are from each project's seed data.
if ($('jobs')) {
  const jobs = [
    ['Cedar Tech','Web Developer Intern','Interested'],
    ['Maple Street Library','IT Assistant','Applied'],
    ['Northside Community Center','Web Assistant','Interviewing'],
    ['Summit Design Studio','Junior Frontend Developer','Offered'],
    ['Riverbank Credit Union','Support Analyst','Rejected'],
    ['Oak Grove Foods','IT Intern','Withdrawn']
  ];
  for (const [, ,status] of jobs) $('stage').add(new Option(status,status));
  function showJobs() {
    const query = $('search').value.trim().toLowerCase();
    const matches = jobs.filter(([company,role,status]) =>
      ($('stage').selectedIndex === 0 || status === $('stage').value) &&
      (company+' '+role).toLowerCase().includes(query));
    $('jobs').replaceChildren();
    $('job-count').textContent = matches.length + (matches.length === 1 ? ' match' : ' matches');
    for (const [company,role,status] of matches) {
      const row=node('div','','row');
      const text=node('div');
      text.append(node('strong',company),node('span',role,'meta'));
      row.append(text,node('span',status,'status '+status.toLowerCase()));
      $('jobs').append(row);
    }
    if (!matches.length) {
      const reset = node('button','Clear filters','simple-link');
      reset.onclick = () => { $('stage').selectedIndex=0; $('search').value=''; showJobs(); $('search').focus(); };
      $('jobs').append(node('p','No matching applications.'),reset);
    }
  }
  $('search').addEventListener('input',showJobs);
  $('stage').addEventListener('change',showJobs);
  showJobs();
}

// This switch only changes the example in the project description.
const previewButtons = document.querySelectorAll('[data-mode]');
for (const button of previewButtons) {
  button.addEventListener('click', () => {
    $('sample-site').dataset.preview = button.dataset.mode;
    for (const option of previewButtons) option.setAttribute('aria-pressed', String(option === button));
  });
}
document.addEventListener('focusin', e => {
  if (!menu.contains(e.target) && !$('navigation').contains(e.target)) showMenu(false);
});

// Show the résumé without depending on a PDF plugin or opening a new tab.
// The regular site links still open the PDF when JavaScript is unavailable.
const resumeDialog = document.getElementById('resume');
if (resumeDialog) {
  const savePDF = resumeDialog.querySelector('a[download]');
  const source = savePDF.getAttribute('href');
  // The portable preview carries one copy of the PDF. Only its URL is encoded.
  if (source.startsWith('data:application/pdf;base64,')) {
    try {
      const binary = atob(source.slice(source.indexOf(',') + 1));
      const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
      const pdf = new Blob([bytes], { type: 'application/pdf' });
      savePDF.href = URL.createObjectURL(pdf);
    } catch {
      // Keep the embedded data link in browsers without Blob URL support.
    }
  }
  if (typeof resumeDialog.showModal === 'function') {
    for (const link of document.querySelectorAll('[data-open-resume]')) {
      link.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault();
        resumeDialog.showModal();
        resumeDialog.querySelector('.resume-body').scrollTop = 0;
      });
    }
    resumeDialog.querySelector('[data-dismiss]').addEventListener('click', e => {
      if (!resumeDialog.open) return;
      e.preventDefault();
      resumeDialog.close();
    });
    resumeDialog.addEventListener('click', e => {
      if (e.target === resumeDialog) resumeDialog.close();
    });
  }
}
