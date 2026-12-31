'use strict';

// Without JavaScript each response and its reflection can be read together.
function setupSimulation(panel) {
  const heading = panel.querySelector('h5');
  const question = heading.textContent;
  const progress = panel.querySelector('.simulation-progress');
  const restart = panel.querySelector('.text-link');
  const routes = [...panel.querySelectorAll('dl > div')].map(row => {
    const response = row.querySelector('dt');
    const feedback = row.querySelector('dd');
    const choice = document.createElement('button');
    choice.type = 'button';
    choice.textContent = response.textContent;
    choice.addEventListener('click', () => {
      showRoute(row);
      heading.focus();
    });
    return { row, response, feedback, choice };
  });

  function showRoute(selected) {
    const reflecting = Boolean(selected);
    heading.textContent = reflecting ? 'Reflect on your choice' : question;
    progress.textContent = reflecting ? 'Step 2 of 2 · Reflection' : 'Step 1 of 2 · Decision';
    progress.classList.toggle('complete', reflecting);
    for (const { row, response, feedback, choice } of routes) {
      row.hidden = reflecting && row !== selected;
      feedback.hidden = row !== selected;
      response.replaceChildren(row === selected ? choice.textContent : choice);
    }
    restart.hidden = !reflecting;
  }

  progress.hidden = false;
  restart.addEventListener('click', () => {
    showRoute();
    routes[0].choice.focus();
  });
  showRoute();
}

document.querySelectorAll('.simulation .decision').forEach(setupSimulation);
