'use strict';

// Set verified to true only after checking the provider record or certificate.
// Required fields: verified, title, issuer, completedOn (YYYY-MM-DD), category.
// Certificate stems refer to matching PDF and WebP files in portfolio-assets/credentials.
const paths = 'Learning paths';
const management = 'Project & product management';
const python = 'Machine learning & Python';
const engineering = 'Data engineering & DevOps';
const search = 'Search engine optimisation';
const content = 'Content, UX writing & communication';

// Completion records from LinkedIn Learning history and supplied certificates.
const completedCredentials = [
  {
    verified:true, category:paths, title:'Atlassian Agile Project Management Professional Certificate',
    subject:'Agile Project Management', certificate:'atlassian-agile',
    issuer:'Atlassian and LinkedIn', completedOn:'2026-12-29', duration:'7h 51m',
    description:'I learnt to use Kanban boards in Jira to spot where work slows down. For Around the World, I could track each artefact from research to publication and flag overdue reviews before they delay a whole batch.',
    pathUrl:'https://www.linkedin.com/learning/paths/atlassian-agile-project-management-professional-certificate'
  },
  {
    verified:false, category:paths, title:'Aha! Product Management Professional Certificate',
    subject:'Product Management', certificateImage:'aha-product-management.png',
    issuer:'Aha! and LinkedIn', completedOn:'2026-10-16', duration:'5h 37m',
    dateDisputed:true,
    description:'I learnt how to turn a product strategy into a roadmap by prioritising the problems users need to solve. For the Cite Them Right citation generator, I could test whether guided questions help students avoid common mistakes before adding more source types.',
    pathUrl:'https://www.linkedin.com/learning/paths/aha-product-management-professional-certificate'
  },
  {
    verified:false, category:paths, title:'Career Essentials in Business Analysis by Microsoft and LinkedIn',
    subject:'Business Analysis', certificateImage:'microsoft-business-analysis.png',
    issuer:'Microsoft and LinkedIn', completedOn:'2026-10-01', duration:'12h 59m',
    pathUrl:'https://www.linkedin.com/learning/paths/career-essentials-in-business-analysis-by-microsoft-and-linkedin'
  },
  {
    // The supplied image and earlier PDF disagree on the completion date.
    verified:false, category:paths, title:'Customer Success Foundations Professional Certificate by ChurnZero',
    subject:'Customer Success Foundations', certificateImage:'churnzero-customer-success.png',
    issuer:'ChurnZero and LinkedIn', completedOn:'2026-08-31', duration:'5h 55m',
    pathUrl:'https://www.linkedin.com/learning/paths/customer-success-foundations-professional-certificate-by-churnzero'
  },
  {
    verified:false, category:paths, title:'Change Management Professional Certificate by LinkedIn Learning',
    subject:'Change Management', certificateImage:'linkedin-change-management.png',
    issuer:'LinkedIn Learning', completedOn:'2026-08-28', duration:'7h 12m',
    pathUrl:'https://www.linkedin.com/learning/paths/change-management-professional-certificate-by-linkedin-learning'
  },
  {
    verified:false, category:paths, title:'Machine Learning with Python Professional Certificate by Anaconda',
    subject:'Machine Learning with Python', certificateImage:'anaconda-machine-learning.png',
    issuer:'Anaconda and LinkedIn', completedOn:'2026-12-30', duration:'7h 48m',
    description:'I learnt to use logistic regression in Python to estimate how likely an outcome is. With simulated booking data from my Picturehouse concept, I could explore whether customers who see prices earlier are more likely to complete checkout.',
    pathUrl:'https://www.linkedin.com/learning/paths/machine-learning-with-python-professional-certificate-by-anaconda'
  },
  {
    verified:false, category:paths, title:'Data Engineering Professional Certificate by Snowflake',
    subject:'Data Engineering', certificateImage:'snowflake-data-engineering.png',
    issuer:'Snowflake and LinkedIn', completedOn:'2026-12-30', duration:'10h',
    description:'I learnt how to build pipelines that keep a Snowflake data warehouse up to date. For Cite Them Right, I could combine GA4 events with page metadata to compare how often students start a ‘You Try’ activity across different source types.',
    pathUrl:'https://www.linkedin.com/learning/paths/data-engineering-professional-certificate-by-snowflake'
  },
  {
    // Keep the learning history date separate from the date printed on the supplied image.
    verified:false, category:paths, title:'DevOps Professional Certificate by PagerDuty and LinkedIn',
    subject:'DevOps', certificateImage:'pagerduty-devops.png',
    issuer:'PagerDuty and LinkedIn', completedOn:'2026-12-30', duration:'7h 33m',
    description:'I learnt how to set up continuous integration so tests run automatically when I change the code. On this portfolio, I can use those checks to catch broken links and keyboard navigation issues before publishing an update.',
    pathUrl:'https://www.linkedin.com/learning/paths/devops-professional-certificate-by-pagerduty-and-linkedin'
  },
  {
    verified:false, category:paths, title:'Search Engine Optimization Professional Certificate by Moz',
    subject:'Search Engine Optimisation', certificateImage:'moz-seo.png',
    issuer:'Moz and LinkedIn', completedOn:'2026-12-30', duration:'4h 52m',
    description:'I learnt how keyword research reveals the questions people ask in their own words. For Skills for Study, I could use the language students search for to write clearer article titles and headings on topics such as managing exam stress.',
    pathUrl:'https://www.linkedin.com/learning/paths/search-engine-optimization-professional-certificate-by-moz'
  },
  {
    verified:true, category:paths, title:'Advance as a Digital Marketing Specialist',
    subject:'Digital Marketing Specialist', certificate:'digital-marketing-specialist',
    issuer:'LinkedIn Learning', completedOn:'2026-12-31', duration:'10h 48m',
    description:'I learnt how to use marketing analytics to compare what people do after they click a link. For Skills for Study, I could compare the proportion of students who start an activity after finding an article through search or an email campaign.',
    pathUrl:'https://www.linkedin.com/learning/paths/advance-as-a-digital-marketing-specialist'
  },
  {
    // The supplied PNG and learning history show 10 November. The earlier PDF showed 31 December.
    verified:false, category:paths, title:'Digital Marketing Professional Certificate by Content Marketing Institute',
    subject:'Digital Marketing', certificateImage:'cmi-digital-marketing.png',
    issuer:'Content Marketing Institute and LinkedIn', completedOn:'2026-11-10', duration:'8h 22m',
    description:'I learnt how to adapt the same content for search and email campaigns. For Cite Them Right, I could turn a common referencing question into a searchable guide and use a worked example in an email to invite students to try it themselves.',
    pathUrl:'https://www.linkedin.com/learning/paths/digital-marketing-professional-certificate-by-content-marketing-institute'
  },

  {verified:true, category:management, title:'Project Management Foundations (2025)', id:'project-management', issuer:'LinkedIn Learning', instructor:'Bonnie Biafore', completedOn:'2026-12-29', duration:'4h 1m'},
  {verified:true, category:management, title:'Agile Foundations (March 2026)', id:'agile-foundations', issuer:'LinkedIn Learning', instructor:'Doug Rose', completedOn:'2026-12-29', duration:'2h'},
  {verified:true, category:management, title:'Scrum: The Basics', id:'scrum-basics', issuer:'LinkedIn Learning', instructor:"Kelley O’Connell", completedOn:'2026-12-29', duration:'1h 10m'},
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
  {verified:true, category:python, title:'Machine Learning with Python: k-Means Clustering', id:'k-means-clustering', issuer:'LinkedIn Learning', instructor:'Frederick Nwanganga', completedOn:'2026-12-30', duration:'50m'},
  {verified:true, category:python, title:'Machine Learning with Python: Logistic Regression', id:'logistic-regression', issuer:'LinkedIn Learning', instructor:'Frederick Nwanganga', completedOn:'2026-12-30', duration:'1h 19m'},
  {verified:true, category:python, title:'Machine Learning with Python: Decision Trees', certificate:'decision-trees', issuer:'LinkedIn Learning', instructor:'Frederick Nwanganga', completedOn:'2026-12-30', duration:'1h 14m'},
  {verified:true, category:python, title:'Processing Text with Python Essential Training', id:'processing-text-python', issuer:'LinkedIn Learning', instructor:'Kumaran Ponnambalam', completedOn:'2026-12-30', duration:'33m'},

  {verified:true, category:engineering, title:'Intro to Snowflake for Devs, Data Scientists, Data Engineers', certificate:'snowflake-intro', issuer:'LinkedIn Learning', instructor:'Snowflake, Inc', completedOn:'2026-12-30', duration:'5h 27m'},
  {verified:true, category:engineering, title:'Introduction to Modern Data Engineering with Snowflake', id:'snowflake-modern-data-engineering', issuer:'LinkedIn Learning', instructor:'Snowflake, Inc', completedOn:'2026-12-30', duration:'2h 59m'},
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
  {verified:true, category:content, title:'UX Writing Fundamentals: A Comprehensive Guide to UX Writing', id:'ux-writing', issuer:'LinkedIn Learning', instructor:'EverCourse', completedOn:'2026-12-29', duration:'59m'}
];

// Keep dated evidence separate from the selection shown on the page. A curriculum
// describes a provider's pathway and does not supply individual completion records.
const pathwayBySubject = new Map(completedCredentials
  .filter(item => item.category === paths)
  .map(item => [item.subject, item]));

// Reuse individual course titles where the learning history already contains them.
function courseTitles(ids) {
  return ids.map(id => completedCredentials.find(item => (item.id || item.certificate) === id).title);
}

const professionalDevelopment = {
  categories: {
    'Product & Delivery': [
      'Product Management', 'Business Analysis', 'Agile Project Management', 'Change Management'
    ],
    'Customer & Marketing': [
      'Customer Success Foundations', 'Digital Marketing', 'Digital Marketing Specialist', 'Search Engine Optimisation'
    ],
    'Technology & Data': ['DevOps', 'Machine Learning with Python', 'Data Engineering']
  },
  pathways: [
    {
      ...pathwayBySubject.get('Product Management'),
      provider: 'Aha!', logo: 'aha',
      summary: 'I learnt to turn customer feedback into product priorities and explain what to tackle first in a roadmap.',
      skills: ['Product strategy', 'Roadmapping', 'Discovery'],
      courses: [
        'Product Management First Steps',
        'Technical Product Management',
        'Product Management: Building a Product Strategy',
        'Product Management: Building a Product Roadmap',
        'Product Management: Customer Development'
      ]
    },
    {
      ...pathwayBySubject.get('Business Analysis'),
      provider: 'Microsoft and LinkedIn', logo: 'microsoft',
      summary: 'I can map a process, spot bottlenecks and use data to compare the costs and benefits of proposed changes.',
      skills: ['Process mapping', 'Data analysis', 'Microsoft 365'],
      courses: [
        'Business Benefits Realization Foundations',
        'Business Analysis Foundations: Business Process Modeling',
        'Modern Project Management in Microsoft 365',
        'Managing Data with Microsoft 365',
        'Business Analysis: Essential Tools and Techniques',
        'Introduction to Business Analysis',
        'Generative AI for Business Analysts',
        'Agentic AI for Business Analysis',
        'The Role of Business Analysis in Data Analytics'
      ]
    },
    {
      ...pathwayBySubject.get('Customer Success Foundations'),
      provider: 'ChurnZero', logo: 'churnzero',
      summary: 'Mapping the customer journey helps me spot where new customers get stuck and plan support at those points.',
      skills: ['Onboarding', 'Journey mapping', 'Retention'],
      courses: [
        'Move into a Customer Success Career',
        'Developing a Service Mindset',
        'Building Rapport with Customers',
        'Customer Success Foundations',
        'Onboard New Customers for Loyalty, Engagement, and Expansion',
        'Customer Experience: Journey Mapping',
        'Customer Retention',
        'Customer Experience Leadership'
      ]
    },
    {
      ...pathwayBySubject.get('Digital Marketing'),
      provider: 'Content Marketing Institute', logo: 'cmi',
      summary: 'I can adapt a message for search, email and social media, then compare which versions lead to sign-ups.',
      skills: ['Technical SEO', 'Email marketing', 'Conversion'],
      courses: [
        'Marketing Foundations',
        'Content Marketing Foundations',
        'Technical SEO',
        "A Beginner's Guide to Email Marketing",
        'Strategic Content Marketing: Grow Your Reach on Social Media',
        'Marketing Foundations: Ecommerce',
        'Marketing Analytics Foundations',
        'Marketing: Conversion Rate Optimization'
      ]
    },
    {
      ...pathwayBySubject.get('Digital Marketing Specialist'),
      provider: 'LinkedIn Learning', logo: 'linkedin',
      summary: 'I learnt to plan campaigns around the questions customers ask as they discover, compare and choose products.',
      skills: ['Campaigns', 'Customer journeys', 'Analytics'],
      courses: [
        'Digital Marketing Foundations',
        'Marketing Foundations',
        'SEO Foundations',
        'Social Media Marketing Foundations',
        'Content Marketing Foundations',
        'Email and Newsletter Marketing Foundations',
        'Marketing Analytics Foundations',
        'Marketing Foundations: Ecommerce',
        'Marketing Foundations: Customer Decision Journey'
      ]
    },
    {
      ...pathwayBySubject.get('Change Management'),
      provider: 'LinkedIn Learning', logo: 'linkedin',
      summary: 'I learnt to plan a rollout, explain what will change for each team and measure how well new practices take hold.',
      skills: ['Planning', 'Communication', 'Adoption'],
      courses: [
        'Change Management Foundations',
        'Change Management: Plan on a Page',
        'Change Management: Roadmap to Planning',
        'Change Management: Roadmap to Execution',
        'Managing Organizational Change for Managers',
        'Communicating Change in an Enterprise-Wide Transformation',
        'Implementing Change Effectively',
        'Driving Measurable, Sustainable Change',
        'Creating a Culture of Change'
      ]
    },
    {
      ...pathwayBySubject.get('Agile Project Management'),
      provider: 'Atlassian', logo: 'atlassian',
      summary: 'I can break a project into tasks in Jira and use a Kanban board to spot delays before they affect the next release.',
      skills: ['Jira', 'Scrum', 'Kanban'],
      courses: courseTitles([
        'agile-foundations', 'scrum-basics', 'jira-cloud-projects', 'jira-cloud-processes',
        'jira-cloud-advanced', 'agile-management-mistakes'
      ])
    },
    {
      ...pathwayBySubject.get('DevOps'),
      provider: 'PagerDuty', logo: 'pagerduty',
      summary: 'I learnt to automate testing and deployment. On this portfolio, each update runs through browser checks before it goes live.',
      skills: ['CI/CD', 'Automated testing', 'Infrastructure as code'],
      courses: courseTitles(['devops-foundations', 'devops-infrastructure-as-code', 'devops-ci-cd'])
    },
    {
      ...pathwayBySubject.get('Machine Learning with Python'),
      provider: 'Anaconda', logo: 'anaconda',
      summary: 'I can use Python to group customers by behaviour and test which factors predict whether they complete a booking.',
      skills: ['Python', 'Clustering', 'Logistic regression'],
      courses: courseTitles([
        'ai-foundations-machine-learning', 'machine-learning-python-foundations', 'decision-trees',
        'logistic-regression', 'k-means-clustering', 'processing-text-python'
      ])
    },
    {
      ...pathwayBySubject.get('Search Engine Optimisation'),
      provider: 'Moz', logo: 'moz',
      summary: 'I can use keyword research to write article titles that reflect how students search for help with exam stress.',
      skills: ['AI for marketing', 'SEO', 'SEO copywriting'],
      courses: courseTitles([
        'seo-foundations', 'seo-content-writing', 'technical-seo', 'youtube-seo', 'ai-seo-assistant'
      ])
    },
    {
      ...pathwayBySubject.get('Data Engineering'),
      provider: 'Snowflake', logo: 'snowflake',
      summary: 'I can combine GA4 events with page metadata in Snowflake to compare how often students start a ‘You Try’ activity on different pages.',
      skills: ['Snowflake', 'Data pipelines', 'Data warehousing'],
      courses: courseTitles(['snowflake-intro', 'snowflake-modern-data-engineering', 'snowflake-advanced'])
    }
  ]
};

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

const viewer = document.getElementById('certificate-viewer');
const viewerPage = document.getElementById('viewer-page');
const zoom = viewer.querySelector('.viewer-zoom');

viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});

function openDocument({certificate, certificateImage, title, verified}) {
  const file = certificateImage || certificate + '.webp';
  const label = verified ? 'LinkedIn Learning certificate of completion for Harry Pape' : 'Certificate image supplied by Harry Pape';
  const preview = illustration('./portfolio-assets/credentials/' + file, label + ' — ' + title);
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

function certificateButton(course) {
  const button = element('button', 'View certificate');
  button.className = 'see-certificate';
  button.type = 'button';
  button.setAttribute('aria-label', 'View certificate for ' + course.title);
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-controls', viewer.id);
  button.addEventListener('click', () => {
    button.focus({preventScroll:true});
    openDocument(course);
  });
  return button;
}

function overview(pathways) {
  const titles = new Set(pathways.flatMap(path => path.courses).map(title => title.trim().toLowerCase()));
  const stats = element('ul');
  stats.className = 'learning-stats';
  for (const [value, label] of [
    [titles.size, 'Distinct courses'],
    [pathways.length, 'Learning pathways']
  ]) {
    const item = element('li');
    item.append(element('strong', value), element('span', label));
    stats.append(item);
  }
  return stats;
}

function pathwayCard(path) {
  const card = element('article');
  card.className = 'learning-card';
  const provider = element('p');
  provider.className = 'learning-provider';
  const logo = illustration('./portfolio-assets/credentials/providers/' + path.logo + '.png', '');
  logo.width = logo.height = 32;
  provider.append(logo, path.provider);

  const skills = element('ul');
  skills.className = 'learning-skills';
  for (const skill of path.skills) skills.append(element('li', skill));

  const actions = element('div');
  actions.className = 'learning-actions';
  if (path.certificate || path.certificateImage) actions.append(certificateButton(path));
  const link = element('a', 'View curriculum');
  link.href = path.pathUrl;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', 'View curriculum for ' + path.title + ' (opens in a new tab)');
  const arrow = element('span', '↗');
  arrow.setAttribute('aria-hidden', 'true');
  link.append(arrow);
  actions.append(link);

  const details = element('details');
  const summary = element('summary', path.courses.length + ' courses');
  const context = element('span', ' in ' + path.title);
  context.className = 'sr';
  summary.append(context);
  const courses = element('ol');
  for (const title of path.courses) courses.append(element('li', title));
  details.append(summary, courses);

  const body = element('div');
  body.className = 'learning-body';
  body.append(provider, element('h4', path.title), element('p', path.summary), skills, actions);
  card.append(body, details);
  return card;
}

const credentials = document.getElementById('credentials');
const {pathways, categories} = professionalDevelopment;
const stats = element('div');
stats.setAttribute('aria-live', 'polite');
stats.setAttribute('aria-atomic', 'true');
const filters = element('div');
filters.className = 'learning-filters';
filters.setAttribute('role', 'group');
filters.setAttribute('aria-label', 'Filter learning pathways');
const grid = element('div');
grid.id = 'learning-pathways';
grid.className = 'credential-grid';

// Keep the original cards so expanded curricula survive category changes.
const cards = new Map(pathways.map(path => [path.subject, pathwayCard(path)]));
function showPathways(subjects) {
  stats.replaceChildren(overview(pathways.filter(path => subjects.includes(path.subject))));
  grid.replaceChildren(...subjects.map(subject => cards.get(subject)));
}

const allSubjects = [...cards.keys()];
for (const [label, subjects] of Object.entries({All: allSubjects, ...categories})) {
  const button = element('button', label);
  button.type = 'button';
  button.setAttribute('aria-controls', grid.id);
  button.setAttribute('aria-pressed', String(subjects === allSubjects));
  button.addEventListener('click', () => {
    const active = filters.querySelector('[aria-pressed="true"]');
    if (active === button) return;
    active.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    showPathways(subjects);
    if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      grid.animate([
        {opacity: .65, transform: 'translateY(5px)'},
        {opacity: 1, transform: 'translateY(0)'}
      ], {duration: 200, easing: 'ease-out'});
    }
  });
  filters.append(button);
}
showPathways(allSubjects);
credentials.append(stats, element('h3', 'Featured learning pathways'), filters, grid);
