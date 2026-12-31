'use strict';

// Set verified to true only after checking the provider record or certificate.
// Required fields: verified, title, issuer, completedOn (YYYY-MM-DD), category.
// Optional fields: logo, image (local paths), verificationUrl (public HTTPS).
const completedCredentials = [];

const disciplines = new Map();
const dateFormat = new Intl.DateTimeFormat('en-GB', {dateStyle:'long', timeZone:'UTC'});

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

for (const course of completedCredentials) {
  const {title, issuer, completedOn, category, logo, image, verificationUrl} = course;
  const date = new Date(completedOn);
  if (course.verified !== true || !title || !issuer || !category || !completedOn || !Number.isFinite(date.getTime()) ||
      date > new Date() || date.toISOString().slice(0,10) !== completedOn) continue;

  if (!disciplines.has(category)) {
    const group = element('section');
    const grid = element('div');
    grid.className = 'credential-grid';
    group.append(element('h3', category), grid);
    document.getElementById('credentials').append(group);
    disciplines.set(category, grid);
  }
  const card = element('article');
  card.className = 'credential';
  const provider = element('p');
  if (logo) provider.append(illustration(logo, ''));
  provider.append(issuer);
  const time = element('time', dateFormat.format(date));
  time.dateTime = completedOn;
  card.append(provider, element('h4', title), time);
  if (image) card.append(illustration(image, 'Certificate for ' + title));
  if (/^https:\/\//i.test(verificationUrl) && URL.canParse(verificationUrl)) {
    const link = element('a', 'Verify credential');
    link.setAttribute('aria-label', 'Verify credential for ' + title);
    link.href = verificationUrl;
    card.append(link);
  }
  disciplines.get(category).append(card);
}
