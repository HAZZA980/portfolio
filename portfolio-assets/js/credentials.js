'use strict';

// Set verified to true only after checking the provider record or certificate.
// Required fields: verified, title, issuer, completedOn (YYYY-MM-DD), category.
// Optional fields: duration, instructor, logo, image (local paths), verificationUrl (public HTTPS).
const paths = 'Learning paths';
const management = 'Project & product management';
const python = 'Machine learning & Python';
const engineering = 'Data engineering & DevOps';
const search = 'Search engine optimisation';
const content = 'Content, UX writing & communication';

// Transcribed from the completed entries in LinkedIn Learning's learning history.
const completedCredentials = [
  {
    verified:true, category:paths, title:'Atlassian Agile Project Management Professional Certificate',
    subject:'Agile Project Management', certificate:'atlassian-agile',
    issuer:'Atlassian and LinkedIn', completedOn:'2026-12-29', duration:'7h 51m',
    description:'I learnt to use Kanban boards in Jira to spot where work slows down. For Around the World, I could track each artefact from research to publication and flag overdue reviews before they delay a whole batch.',
    pathUrl:'https://www.linkedin.com/learning/paths/atlassian-agile-project-management-professional-certificate'
  },
  {
    verified:true, category:paths, title:'Machine Learning with Python Professional Certificate by Anaconda',
    subject:'Machine Learning with Python',
    issuer:'Anaconda and LinkedIn', completedOn:'2026-12-30', duration:'7h 48m',
    description:'I learnt to use logistic regression in Python to estimate how likely an outcome is. With simulated booking data from my Picturehouse concept, I could explore whether customers who see prices earlier are more likely to complete checkout.',
    pathUrl:'https://www.linkedin.com/learning/paths/machine-learning-with-python-professional-certificate-by-anaconda'
  },
  {
    verified:true, category:paths, title:'Data Engineering Professional Certificate by Snowflake',
    subject:'Data Engineering',
    issuer:'Snowflake and LinkedIn', completedOn:'2026-12-30', duration:'10h',
    description:'I learnt how to build pipelines that keep a Snowflake data warehouse up to date. For Cite Them Right, I could combine GA4 events with page metadata to compare how often students start a ‘You Try’ activity across different source types.',
    pathUrl:'https://www.linkedin.com/learning/paths/data-engineering-professional-certificate-by-snowflake'
  },
  {
    verified:true, category:paths, title:'DevOps Professional Certificate by PagerDuty and LinkedIn',
    subject:'DevOps',
    issuer:'PagerDuty and LinkedIn', completedOn:'2026-12-30', duration:'7h 33m',
    description:'I learnt how to set up continuous integration so tests run automatically when I change the code. On this portfolio, I can use those checks to catch broken links and keyboard navigation issues before publishing an update.',
    pathUrl:'https://www.linkedin.com/learning/paths/devops-professional-certificate-by-pagerduty-and-linkedin'
  },
  {
    verified:true, category:paths, title:'Search Engine Optimization Professional Certificate by Moz',
    subject:'Search Engine Optimisation',
    issuer:'Moz and LinkedIn', completedOn:'2026-12-30', duration:'4h 52m',
    description:'I learnt how keyword research reveals the questions people ask in their own words. For Skills for Study, I could use the language students search for to write clearer article titles and headings on topics such as managing exam stress.',
    pathUrl:'https://www.linkedin.com/learning/paths/search-engine-optimization-professional-certificate-by-moz'
  },

  {verified:true, category:management, title:'Project Management Foundations (2025)', certificate:'project-management', issuer:'LinkedIn Learning', instructor:'Bonnie Biafore', completedOn:'2026-12-29', duration:'4h 1m'},
  {verified:true, category:management, title:'Agile Foundations (March 2026)', certificate:'agile-foundations', issuer:'LinkedIn Learning', instructor:'Doug Rose', completedOn:'2026-12-29', duration:'2h'},
  {verified:true, category:management, title:'Scrum: The Basics', certificate:'scrum-basics', issuer:'LinkedIn Learning', instructor:"Kelley O’Connell", completedOn:'2026-12-29', duration:'1h 10m'},
  {verified:true, category:management, title:'Agile Project Management with Jira Cloud: 1 Projects, Boards, and Issues', certificate:'jira-cloud-projects', issuer:'LinkedIn Learning', instructor:'Atlassian University', completedOn:'2026-12-29', duration:'1h 13m'},
  {verified:true, category:management, title:'Agile Project Management with Jira Cloud: 2 Lean and Agile Processes', certificate:'jira-cloud-processes', issuer:'LinkedIn Learning', instructor:'Atlassian University', completedOn:'2026-12-29', duration:'1h 11m'},
  {verified:true, category:management, title:'Agile Project Management with Jira Cloud: 3 Advanced Topics', certificate:'jira-cloud-advanced', issuer:'LinkedIn Learning', instructor:'Atlassian University', completedOn:'2026-12-29', duration:'52m'},
  {verified:true, category:management, title:'Mistakes to Avoid in Agile Project Management', certificate:'agile-management-mistakes', issuer:'LinkedIn Learning', instructor:'Michael de la Maza and Madecraft', completedOn:'2026-12-29', duration:'1h 24m'},
  {
    verified:true, category:management, title:'Product Management First Steps',
    certificate:'product-management',
    issuer:'LinkedIn Learning', instructor:'Rich Winnie', completedOn:'2026-08-18', duration:'1h 36m'
  },

  {verified:true, category:python, title:'Artificial Intelligence Foundations: Machine Learning', certificate:'ai-foundations-machine-learning', issuer:'LinkedIn Learning', instructor:'Kesha Williams', completedOn:'2026-12-30', duration:'1h 56m'},
  {verified:true, category:python, title:'Machine Learning with Python: Foundations', certificate:'machine-learning-python-foundations', issuer:'LinkedIn Learning', instructor:'Frederick Nwanganga', completedOn:'2026-12-30', duration:'1h 54m'},
  {verified:true, category:python, title:'Machine Learning with Python: Association Rules', certificate:'association-rules', issuer:'LinkedIn Learning', instructor:'Frederick Nwanganga', completedOn:'2026-12-30', duration:'1h 27m'},
  {verified:true, category:python, title:'Machine Learning with Python: k-Means Clustering', certificate:'k-means-clustering', issuer:'LinkedIn Learning', instructor:'Frederick Nwanganga', completedOn:'2026-12-30', duration:'50m'},
  {verified:true, category:python, title:'Machine Learning with Python: Logistic Regression', certificate:'logistic-regression', issuer:'LinkedIn Learning', instructor:'Frederick Nwanganga', completedOn:'2026-12-30', duration:'1h 19m'},
  {verified:true, category:python, title:'Machine Learning with Python: Decision Trees', certificate:'decision-trees', issuer:'LinkedIn Learning', instructor:'Frederick Nwanganga', completedOn:'2026-12-30', duration:'1h 14m'},
  {verified:true, category:python, title:'Processing Text with Python Essential Training', certificate:'processing-text-python', issuer:'LinkedIn Learning', instructor:'Kumaran Ponnambalam', completedOn:'2026-12-30', duration:'33m'},

  {verified:true, category:engineering, title:'Intro to Snowflake for Devs, Data Scientists, Data Engineers', certificate:'snowflake-intro', issuer:'LinkedIn Learning', instructor:'Snowflake, Inc', completedOn:'2026-12-30', duration:'5h 27m'},
  {verified:true, category:engineering, title:'Introduction to Modern Data Engineering with Snowflake', certificate:'snowflake-modern-data-engineering', issuer:'LinkedIn Learning', instructor:'Snowflake, Inc', completedOn:'2026-12-30', duration:'2h 59m'},
  {verified:true, category:engineering, title:'Advanced Data Engineering with Snowflake', certificate:'snowflake-advanced', issuer:'LinkedIn Learning', instructor:'Snowflake, Inc', completedOn:'2026-12-30', duration:'2h 19m'},
  {verified:true, category:engineering, title:'DevOps Foundations', certificate:'devops-foundations', issuer:'LinkedIn Learning', instructor:'Ernest Mueller and James Wickett', completedOn:'2026-12-30', duration:'3h 9m'},
  {verified:true, category:engineering, title:'DevOps Foundations: Continuous Delivery/Continuous Integration', certificate:'devops-ci-cd', issuer:'LinkedIn Learning', instructor:'Ernest Mueller and James Wickett', completedOn:'2026-12-30', duration:'1h 54m'},
  {verified:true, category:engineering, title:'DevOps Foundations: Infrastructure as Code', certificate:'devops-infrastructure-as-code', issuer:'LinkedIn Learning', instructor:'Ernest Mueller and James Wickett', completedOn:'2026-12-30', duration:'2h 30m'},

  {verified:true, category:search, title:'SEO Foundations', certificate:'seo-foundations', issuer:'LinkedIn Learning', instructor:'David Booth', completedOn:'2026-12-30', duration:'1h 41m'},
  {verified:true, category:search, title:'Technical SEO', certificate:'technical-seo', issuer:'LinkedIn Learning', instructor:'Dana DiTomaso', completedOn:'2026-12-30', duration:'1h 11m'},
  {verified:true, category:search, title:'Using AI as Your SEO Assistant', certificate:'ai-seo-assistant', issuer:'LinkedIn Learning', instructor:'Dave Birss', completedOn:'2026-12-30', duration:'59m'},
  {verified:true, category:search, title:'Learning YouTube SEO', certificate:'youtube-seo', issuer:'LinkedIn Learning', instructor:'Ash Blodgett', completedOn:'2026-12-30', duration:'29m'},
  {verified:true, category:search, title:'Marketing Strategy: SEO Content Writing', certificate:'seo-content-writing', issuer:'LinkedIn Learning', instructor:'Kristina Azarenko', completedOn:'2026-12-30', duration:'30m'},

  {verified:true, category:content, title:'Content Creation: Strategy and Tools', certificate:'content-creation-strategy-tools', issuer:'LinkedIn Learning', instructor:'Joanna Yung', completedOn:'2026-12-30', duration:'58m'},
  {verified:true, category:content, title:'Content Strategy in the Age of AI', certificate:'content-strategy-ai', issuer:'LinkedIn Learning', instructor:'Amy Balliett', completedOn:'2026-12-30', duration:'2h 19m'},
  {verified:true, category:content, title:'Communication Foundations', certificate:'communication-foundations', issuer:'LinkedIn Learning', instructor:'Tatiana Kolovou and Brenda Bailey Hughes', completedOn:'2026-12-30', duration:'1h 13m'},
  {verified:true, category:content, title:'UX Writing Fundamentals: A Comprehensive Guide to UX Writing', certificate:'ux-writing', issuer:'LinkedIn Learning', instructor:'EverCourse', completedOn:'2026-12-29', duration:'59m'}
];

const disciplines = new Map();

function element(tag, text) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  return node;
}

function illustration(path, description) {
  const image = element('img');
  image.loading = 'lazy';
  image.alt = description;
  image.src = path;
  return image;
}

const certificateDialog = document.getElementById('certificate-dialog');
const viewer = document.getElementById('certificate-viewer');
const viewerPage = document.getElementById('viewer-page');
const zoom = viewer.querySelector('.viewer-zoom');

for (const dialog of [certificateDialog, viewer]) {
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}

function openDocument(file, title) {
  const base = './portfolio-assets/credentials/' + file;
  const label = 'LinkedIn Learning certificate of completion for Harry Pape — ' + title;
  const preview = illustration(base + '.webp', label);
  preview.loading = 'eager';
  viewerPage.replaceChildren(preview);
  zoom.textContent = 'Zoom in';
  viewerPage.classList.remove('enlarged');
  viewerPage.removeAttribute('tabindex');
  viewer.showModal();
}

zoom.addEventListener('click', () => {
  const enlarged = viewerPage.classList.toggle('enlarged');
  zoom.textContent = enlarged ? 'Fit page' : 'Zoom in';
  viewerPage.tabIndex = enlarged ? 0 : -1;
  viewerPage.scrollLeft = (viewerPage.scrollWidth - viewerPage.clientWidth) / 2;
  viewerPage.scrollTop = (viewerPage.scrollHeight - viewerPage.clientHeight) / 2;
});
viewer.addEventListener('close', () => viewerPage.replaceChildren());

function documentButton(title, file, programme = '') {
  const suffix = programme ? ' (' + programme + ')' : '';
  const button = element('button', 'See certificate' + suffix);
  button.className = 'text-link see-certificate';
  button.type = 'button';
  button.setAttribute('aria-label', button.textContent + ' for ' + title);
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-controls', viewer.id);
  button.addEventListener('click', () => {
    button.focus({preventScroll:true});
    openDocument(file, title + suffix);
  });
  return button;
}

function documentControls({title, certificate}) {
  if (typeof certificate === 'string') return documentButton(title, certificate);
  const options = element('div');
  options.className = 'certificate-options';
  for (const [programme, file] of Object.entries(certificate)) {
    options.append(documentButton(title, file, programme));
  }
  return options;
}

certificateDialog.addEventListener('close', () => {
  certificateDialog.querySelector('.certificate-actions > :is(.see-certificate,.certificate-options)')?.remove();
});

function certificateButton(course) {
  const button = element('button', course.subject || course.title);
  button.type = 'button';
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-controls', certificateDialog.id);
  button.addEventListener('click', () => {
    certificateDialog.querySelector('h2').textContent = course.title;
    const duration = course.duration?.replaceAll(' ', '\u00a0');
    certificateDialog.querySelector('.certificate-provider').textContent = [course.issuer, duration].filter(Boolean).join(' ·\u00a0');
    certificateDialog.querySelector('#certificate-description').textContent = course.description;
    const source = certificateDialog.querySelector('a');
    source.hidden = !course.pathUrl;
    if (course.pathUrl) source.href = course.pathUrl;
    if (course.certificate) source.before(documentControls(course));
    button.focus({preventScroll:true});
    certificateDialog.showModal();
  });
  return button;
}

for (const course of completedCredentials) {
  const {title, issuer, instructor, completedOn, duration, category, logo, image, verificationUrl} = course;
  const date = new Date(completedOn);
  if (course.verified !== true || !title || !issuer || !category || !completedOn || !Number.isFinite(date.getTime()) ||
      date > new Date() || date.toISOString().slice(0,10) !== completedOn) continue;

  if (!disciplines.has(category)) disciplines.set(category, []);
  const card = element(category === paths ? 'article' : 'li');
  card.className = 'credential';
  const provider = element('p');
  if (logo) provider.append(illustration(logo, ''));
  provider.append(instructor ? issuer + ' · ' + instructor : issuer);
  const heading = element('h4');
  heading.append(category === paths && course.description ? certificateButton(course) : title);
  card.append(provider, heading);
  if (course.certificate) card.append(documentControls(course));
  if (duration) {
    const length = element('span', duration);
    length.className = 'credential-duration';
    card.append(length);
  }
  if (image) card.append(illustration(image, 'Certificate for ' + title));
  if (/^https:\/\//i.test(verificationUrl) && URL.canParse(verificationUrl)) {
    const link = element('a', 'Verify credential');
    link.setAttribute('aria-label', 'Verify credential for ' + title);
    link.href = verificationUrl;
    card.append(link);
  }
  disciplines.get(category).push(card);
}

const credentials = document.getElementById('credentials');
if (disciplines.has(paths)) {
  const grid = element('div');
  grid.className = 'credential-grid';
  grid.append(...disciplines.get(paths));
  credentials.append(element('h3', 'Professional certificates'), grid);
  disciplines.delete(paths);
}

if (disciplines.size) {
  const courses = element('section');
  courses.id = 'completed-courses';
  const bar = element('div');
  bar.className = 'bar';
  const toggle = element('button', 'Expand all');
  toggle.className = 'toggle-all';
  toggle.hidden = true;
  bar.append(element('h3', 'Completed courses'), toggle);
  courses.append(bar);

  for (const [category, cards] of disciplines) {
    const group = element('details');
    group.id = 'course-group-' + courses.childElementCount;
    const summary = element('summary');
    summary.append(element('span', category), element('span', cards.length + (cards.length === 1 ? ' course' : ' courses')));
    const list = element('ul');
    list.append(...cards);
    group.append(summary, list);
    courses.append(group);
  }
  credentials.append(courses);
}
