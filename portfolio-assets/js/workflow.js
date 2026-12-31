'use strict';

// Fictional examples only. The walkthrough runs locally without calling an AI service.
const examples = {
  content: [
    ['Article brief', 'An editor submits a topic, audience and format.', 'New subscribers · Getting started · Short guide'],
    ['Content strategist', 'The topic and audience go to an assistant that plans articles.', 'Task → Outline a first-week guide'],
    ['Draft outline', 'The assistant breaks the guide into three practical steps.', 'Set up your profile → Choose a topic → Save your first item'],
    ['Editorial review', 'An editor checks the sequence against the product and clarifies the first heading.', 'Approved change → “Set up your profile” becomes “Add your interests”'],
    ['Editorial calendar', 'The approved outline is attached to a writing task.', 'Next issue · Getting started guide · Ready to write'],
    ['Team notification', 'The calendar records the assignment and sends the writer a link.', 'Writing brief ready · Outline attached']
  ],
  marketing: [
    ['Campaign brief', 'A marketer requests a friendly email invitation for a free online workshop.', 'Audience · New members / Format · Email / Goal · Registrations'],
    ['Marketing assistant', 'The request goes to an assistant with a tone guide and the event details.', 'Task → Draft a subject line and a single call to action'],
    ['Invitation draft', 'The assistant proposes an email subject and button.', 'Join our free online workshop · Learn more'],
    ['Campaign review', 'A marketer checks the offer and makes the button describe the action.', 'Approved change → “Learn more” becomes “Reserve a place”'],
    ['Email queue', 'The approved copy moves into the workshop email template.', 'Workshop invitation · Reserve a place'],
    ['Campaign record', 'The campaign plan records the scheduled email and its approved copy.', 'New member invitation · Scheduled']
  ],
  engagement: [
    ['Customer enquiry', 'A support request asks how to change reminder preferences.', '“How can I switch from daily to weekly reminders?”'],
    ['Support assistant', 'The assistant receives the question and relevant help guidance.', 'Task → Explain how to change reminder frequency'],
    ['Suggested reply', 'The assistant turns the guidance into a short set of instructions.', 'Open Settings, choose Reminders and select Weekly.'],
    ['Support review', 'A support colleague checks the steps and adds the final action.', 'Approved addition → “Choose Save to confirm.”'],
    ['Reply queue', 'The approved reply returns to the customer conversation.', 'Settings → Reminders → Weekly → Save'],
    ['Conversation log', 'The reply is sent and recorded with the original enquiry.', 'Reminder preferences · Reply sent']
  ],
  planning: [
    ['Planning request', 'A coordinator requests a checklist for an online team briefing.', 'Team briefing · Friday / Inputs · Agenda and speaker list'],
    ['Planning assistant', 'The assistant receives the date, proposed agenda and outstanding tasks.', 'Task → Identify dependencies and suggest an order'],
    ['Draft checklist', 'The assistant groups the preparation into a sequence.', 'Agree agenda → Send invitations → Check speakers'],
    ['Coordinator review', 'The coordinator spots a dependency and moves speaker confirmation earlier.', 'Approved order → Confirm speakers before sending invitations'],
    ['Task board', 'The approved checklist becomes a set of linked preparation tasks.', 'Confirm speakers → Agree agenda → Send invitations'],
    ['Planning update', 'The board records the tasks and shares the preparation plan with the team.', 'Friday briefing · Checklist shared']
  ]
};

const stages = ['Receive request', 'Route to assistant', 'Prepare draft', 'Human review', 'Move to workflow', 'Record or distribute'];

function setupWorkflow(figure) {
  const demo = figure.querySelector('.workflow-demo');
  const steps = figure.querySelector('.flow-steps');
  const preview = figure.querySelector('.flow-sheet');
  const play = figure.querySelector('.flow-play');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !motion.matches;
  let visible = !('IntersectionObserver' in window);
  let index = 0;
  let timer;
  const buttons = stages.map((label, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    const dot = document.createElement('span');
    dot.textContent = '0' + (i + 1);
    const name = document.createElement('span');
    name.textContent = label;
    button.append(dot, name);
    button.addEventListener('click', () => select(i));
    steps.append(button);
    return button;
  });

  function sync() {
    clearTimeout(timer);
    play.textContent = playing ? 'Pause workflow' : 'Play workflow';
    preview.setAttribute('aria-live', playing ? 'off' : 'polite');
    if (playing && visible && !document.hidden && !demo.closest('[inert]')) {
      timer = setTimeout(() => show(index + 1), 5000);
    }
  }

  function show(next) {
    index = (next + stages.length) % stages.length;
    const choice = demo.querySelector('input:checked');
    const [title, description, sample] = examples[choice.value][index];
    steps.style.setProperty('--position', index / (stages.length - 1));
    buttons.forEach((button, i) => {
      if (i === index) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    sync();
    preview.querySelector('.flow-stage').textContent = '0' + (index + 1) + ' / ' + stages[index];
    preview.querySelector('strong').textContent = title;
    preview.querySelector('p').textContent = description;
    preview.querySelector('.flow-sample').textContent = sample;
    if (!motion.matches) {
      preview.animate?.([{opacity:.5, transform:'translateY(6px)'}, {opacity:1, transform:'none'}],
        {duration:320, easing:'ease-out'});
    }
  }

  function select(next) {
    playing = false;
    show(next);
  }

  demo.querySelector('fieldset').addEventListener('change', () => show(0));
  play.addEventListener('click', () => {
    playing = !playing;
    sync();
  });
  figure.querySelector('.flow-back').addEventListener('click', () => select(index - 1));
  figure.querySelector('.flow-next').addEventListener('click', () => select(index + 1));
  motion.addEventListener('change', () => {
    if (motion.matches) playing = false;
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .4;
      sync();
    }, {threshold:.4});
    observer.observe(preview);
  }
  const answer = figure.closest('.role-answer');
  if (answer) new MutationObserver(sync).observe(answer, {attributeFilter:['inert']});
  show(0);
  figure.querySelector('.flow-fallback').hidden = true;
  demo.hidden = false;
}

document.querySelectorAll('.workflow').forEach(setupWorkflow);
