document.addEventListener('DOMContentLoaded', () => {
  const pendingRequests = new Map();
  const apiBaseUrl = window.API_BASE_URL || (
    window.location.port === '5500'
      ? `${window.location.protocol}//${window.location.hostname}:3000`
      : ''
  );
  const compilerCardClasses = 'compiler-card group flex h-[58px] min-w-[290px] max-w-[350px] flex-[0_1_calc(33.333%_-_14px)] items-center justify-between rounded-lg border border-slate-200 bg-white px-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-[transform,box-shadow,border-color] duration-[280ms] hover:-translate-y-[2.5px] hover:border-[#0056d2] hover:shadow-[0_10px_24px_rgba(0,86,210,0.1)] max1024:max-w-[420px] max1024:flex-[0_1_calc(50%_-_12px)] max640:h-[54px] max640:max-w-full max640:flex-[1_1_100%] max640:px-4';
  const cardActionClasses = 'inline-flex rounded-md bg-[#0056d2] px-4 py-2 font-semibold text-white hover:bg-[#0043a8]';

  async function apiRequest(url, options) {
    const response = await fetch(`${apiBaseUrl}${url}`, options);
    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new Error('The server returned an invalid response.');
    }
    if (!response.ok) throw new Error(payload.message || `Request failed (${response.status}).`);
    return payload;
  }

  function getData(url) {
    if (!pendingRequests.has(url)) {
      pendingRequests.set(url, apiRequest(url).then((response) => response.data).catch((error) => {
        pendingRequests.delete(url);
        throw error;
      }));
    }
    return pendingRequests.get(url);
  }

  function showLoadError(container, error) {
    const message = document.createElement('p');
    message.className = 'col-span-full rounded-lg border border-red-200 bg-red-50 p-4 text-red-800';
    message.setAttribute('role', 'alert');
    message.textContent = `Unable to load data: ${error.message}`;
    container.replaceChildren(message);
  }

  function compilerHref(language) {
    return `compiler.html?lang=${encodeURIComponent(language)}`;
  }

  function addImageOrBadge(container, imageUrl, label, sizeClass) {
    if (imageUrl) {
      const image = document.createElement('img');
      image.src = imageUrl;
      image.alt = '';
      image.loading = 'lazy';
      image.className = `${sizeClass} shrink-0 rounded object-cover`;
      image.addEventListener('error', () => image.remove(), { once: true });
      container.append(image);
      return;
    }

    const badge = document.createElement('span');
    badge.className = `${sizeClass} flex shrink-0 items-center justify-center rounded bg-[#daf0fe] text-xs font-bold text-[#14234b]`;
    badge.textContent = label.slice(0, 3).toUpperCase();
    container.append(badge);
  }

  async function loadCompilerNavigation() {
    const compilerLists = [...document.querySelectorAll('#compilersDropdown ul')];
    const mobileCompilerLink = document.querySelector('#mobileNav a[href^="compiler.html"]');
    if (!compilerLists.length && !mobileCompilerLink) return;

    try {
      const compilers = await getData('/api/compilers');
      for (const list of compilerLists) {
        list.replaceChildren();
        for (const compiler of compilers) {
          const item = document.createElement('li');
          const link = document.createElement('a');
          link.href = compilerHref(compiler.language);
          link.className = 'dropdown-item flex items-center gap-2.5 px-[18px] py-[9px] text-[0.885rem] font-medium text-slate-700 transition-colors duration-[180ms] hover:bg-slate-50 hover:text-[#0056d2]';
          addImageOrBadge(link, compiler.icon, compiler.language, 'h-5 w-5');
          const label = document.createElement('span');
          label.textContent = compiler.title;
          link.append(label);
          item.append(link);
          list.append(item);
        }
        if (!compilers.length) list.textContent = 'No compilers are currently available.';
      }

      if (mobileCompilerLink && compilers.length) {
        mobileCompilerLink.href = compilerHref(compilers[0].language);
      }
    } catch (error) {
      for (const list of compilerLists) list.textContent = `Unable to load compilers: ${error.message}`;
      if (!compilerLists.length && mobileCompilerLink) mobileCompilerLink.textContent = 'Compilers are temporarily unavailable';
    }
  }

  async function loadTutorialNavigation() {
    const list = document.querySelector('#tutorialsDropdown ul');
    if (!list) return;
    try {
      const tutorials = await getData('/api/tutorials');
      list.replaceChildren();
      for (const tutorial of tutorials) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = `tutorials.html#${encodeURIComponent(tutorial.slug)}`;
        link.className = 'dropdown-item block px-[18px] py-[9px] text-[0.885rem] font-medium text-slate-700 transition-colors duration-[180ms] hover:bg-slate-50 hover:text-[#0056d2]';
        link.textContent = tutorial.title;
        item.append(link);
        list.append(item);
      }
      if (!tutorials.length) list.textContent = 'No tutorials are currently available.';
    } catch (error) {
      list.textContent = `Unable to load tutorials: ${error.message}`;
    }
  }

  async function loadCompilerCards() {
    const container = document.getElementById('compilerCardsContainer');
    if (!container) return;
    try {
      const compilers = await getData('/api/compilers');
      container.replaceChildren();
      for (const compiler of compilers) {
        const card = document.createElement('a');
        card.href = compilerHref(compiler.language);
        card.className = compilerCardClasses;
        card.setAttribute('aria-label', `Open ${compiler.title}`);

        const content = document.createElement('span');
        content.className = 'flex items-center gap-[14px]';
        addImageOrBadge(content, compiler.icon, compiler.language, 'h-7 w-7');
        const title = document.createElement('span');
        title.className = 'text-[0.96rem] font-semibold tracking-[-0.1px] text-[#14234b]';
        title.textContent = compiler.title;
        content.append(title);
        card.append(content);

        const arrow = document.createElement('span');
        arrow.className = 'text-slate-400 transition-colors duration-[280ms] group-hover:text-[#0056d2]';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '\u2192';
        card.append(arrow);
        container.append(card);
      }
      if (!compilers.length) showLoadError(container, new Error('No compilers are currently available.'));
    } catch (error) {
      showLoadError(container, error);
    }
  }

  async function loadTutorialCards() {
    const container = document.getElementById('tutorialCardsContainer');
    if (!container) return;
    try {
      const tutorials = await getData('/api/tutorials');
      container.replaceChildren();
      for (const tutorial of tutorials) {
        const card = document.createElement('article');
        card.id = tutorial.slug;
        card.className = 'rounded-xl border border-slate-200 bg-white p-6 shadow-sm';
        if (tutorial.image) {
          const image = document.createElement('img');
          image.src = tutorial.image;
          image.alt = '';
          image.loading = 'lazy';
          image.className = 'mb-4 h-40 w-full rounded-lg object-cover';
          image.addEventListener('error', () => image.remove(), { once: true });
          card.append(image);
        }
        const title = document.createElement('h2');
        title.className = 'mb-2 text-xl font-bold text-[#14234b]';
        title.textContent = tutorial.title;
        const description = document.createElement('p');
        description.className = 'mb-5 text-slate-600';
        description.textContent = tutorial.description;
        const action = document.createElement('a');
        action.className = cardActionClasses;
        action.href = compilerHref(tutorial.compilerLanguage);
        action.textContent = `Open ${tutorial.compilerLanguage} compiler`;
        card.append(title, description, action);
        container.append(card);
      }
      if (!tutorials.length) showLoadError(container, new Error('No tutorials are currently available.'));
    } catch (error) {
      showLoadError(container, error);
    }
  }

  function appendPlanCard(container, plan, isPro) {
    const article = document.createElement('article');
    article.className = isPro
      ? 'rounded-2xl border-2 border-[#0056d2] bg-white p-8 shadow-lg'
      : 'rounded-2xl border border-slate-200 bg-white p-8 shadow-sm';
    if (isPro) {
      const tag = document.createElement('span');
      tag.className = 'mb-4 inline-block rounded-full bg-[#daf0fe] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#14234b]';
      tag.textContent = plan.name;
      article.append(tag);
    } else {
      const heading = document.createElement('h2');
      heading.className = 'mb-2 text-2xl font-bold text-[#14234b]';
      heading.textContent = plan.name;
      article.append(heading);
    }
    const description = document.createElement('p');
    description.className = 'mb-6 text-slate-600';
    description.textContent = plan.description;
    const price = document.createElement('p');
    price.className = 'mb-6 text-4xl font-extrabold text-[#14234b]';
    price.append(document.createTextNode(`$${plan.price} `));
    const period = document.createElement('span');
    period.className = 'text-base font-medium text-slate-500';
    period.textContent = `/ ${plan.billingPeriod}`;
    price.append(period);
    const features = document.createElement('ul');
    features.className = 'mb-8 list-disc space-y-2 pl-5 text-slate-600';
    for (const feature of plan.features) {
      const item = document.createElement('li');
      item.textContent = feature;
      features.append(item);
    }
    const action = document.createElement('a');
    action.href = isPro ? '#proSignupTitle' : compilerHref('Python');
    action.className = isPro
      ? 'inline-flex rounded-md bg-[#0056d2] px-5 py-3 font-semibold text-white hover:bg-[#0043a8]'
      : 'inline-flex rounded-md border border-[#0056d2] px-5 py-3 font-semibold text-[#0056d2] hover:bg-blue-50';
    action.textContent = isPro ? 'Get Programiz PRO' : 'Start coding free';
    article.append(description, price, features, action);
    container.append(article);
  }

  function renderPlanComparison(container, plans) {
    const section = document.createElement('section');
    section.className = 'mt-12 overflow-x-auto';
    section.setAttribute('aria-label', 'Plan feature comparison');
    const heading = document.createElement('h2');
    heading.className = 'mb-4 text-2xl font-bold text-[#14234b]';
    heading.textContent = 'Compare plans';
    const table = document.createElement('table');
    table.className = 'w-full min-w-[560px] border-collapse overflow-hidden rounded-lg text-left';
    const head = document.createElement('thead');
    const headRow = document.createElement('tr');
    headRow.className = 'bg-[#daf0fe] text-[#14234b]';
    const featureHeading = document.createElement('th');
    featureHeading.className = 'p-4';
    featureHeading.textContent = 'Feature';
    headRow.append(featureHeading);
    for (const plan of plans) {
      const cell = document.createElement('th');
      cell.className = 'p-4';
      cell.textContent = plan.name;
      headRow.append(cell);
    }
    head.append(headRow);
    const body = document.createElement('tbody');
    body.className = 'divide-y divide-slate-200';
    const allFeatures = [...new Set(plans.flatMap((plan) => plan.features))];
    for (const feature of allFeatures) {
      const row = document.createElement('tr');
      const label = document.createElement('th');
      label.className = 'p-4 font-medium';
      label.textContent = feature;
      row.append(label);
      for (const plan of plans) {
        const cell = document.createElement('td');
        cell.className = 'p-4';
        cell.textContent = plan.features.includes(feature) ? 'Included' : '—';
        row.append(cell);
      }
      body.append(row);
    }
    const priceRow = document.createElement('tr');
    const priceLabel = document.createElement('th');
    priceLabel.className = 'p-4 font-medium';
    priceLabel.textContent = 'Price';
    priceRow.append(priceLabel);
    for (const plan of plans) {
      const cell = document.createElement('td');
      cell.className = 'p-4';
      cell.textContent = `$${plan.price} / ${plan.billingPeriod}`;
      priceRow.append(cell);
    }
    body.append(priceRow);
    table.append(head, body);
    section.append(heading, table);
    container.append(section);
  }

  async function loadPlans() {
    const container = document.getElementById('proPlansContainer');
    if (!container) return;
    try {
      const plans = await getData('/api/pro-plans');
      container.replaceChildren();
      const cards = document.createElement('section');
      cards.className = 'grid grid-cols-2 gap-6 max640:grid-cols-1';
      cards.setAttribute('aria-label', 'Plans and pricing');
      for (const plan of plans) appendPlanCard(cards, plan, plan.key === 'pro-monthly');
      container.append(cards);
      renderPlanComparison(container, plans);
      if (!plans.length) showLoadError(container, new Error('No pricing plans are currently available.'));
    } catch (error) {
      showLoadError(container, error);
    }
  }

  async function loadSiteStats() {
    const container = document.getElementById('siteStats');
    if (!container) return;
    try {
      const stats = await getData('/api/stats');
      const values = [
        [stats.compilerCount, 'Online compilers'],
        [stats.tutorialCount, 'Programming tutorials'],
        ['Free', 'Browser-based coding'],
        ['Anytime', 'Learn at your own pace']
      ];
      container.replaceChildren();
      for (const [value, label] of values) {
        const card = document.createElement('div');
        card.className = 'rounded-xl border border-[#c4e5fa] bg-[#daf0fe] p-6';
        const number = document.createElement('p');
        number.className = 'text-3xl font-extrabold text-[#14234b]';
        number.textContent = value;
        const text = document.createElement('p');
        text.className = 'mt-1 text-slate-600';
        text.textContent = label;
        card.append(number, text);
        container.append(card);
      }
    } catch (error) {
      showLoadError(container, error);
    }
  }

  function setFormFeedback(element, message, isError) {
    element.textContent = message;
    element.classList.remove('hidden', 'border-green-200', 'bg-green-50', 'text-green-800', 'border-red-200', 'bg-red-50', 'text-red-800');
    element.classList.add(...(isError
      ? ['border-red-200', 'bg-red-50', 'text-red-800']
      : ['border-green-200', 'bg-green-50', 'text-green-800']));
  }

  function bindSubmissionForm(formId, feedbackId, endpoint, successMessage) {
    const form = document.getElementById(formId);
    const feedback = document.getElementById(feedbackId);
    if (!form || !feedback) return;
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const submitButton = form.querySelector('button[type="submit"]');
      if (submitButton) submitButton.disabled = true;
      try {
        const body = Object.fromEntries(new FormData(form).entries());
        const response = await apiRequest(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
        setFormFeedback(feedback, response.message || successMessage, false);
        form.reset();
      } catch (error) {
        setFormFeedback(feedback, `Unable to submit: ${error.message}`, true);
      } finally {
        if (submitButton) submitButton.disabled = false;
      }
    });
  }

  async function loadEditorCompilers() {
    const select = document.getElementById('editorLangSelect');
    if (!select) return;
    try {
      const compilers = await getData('/api/compilers');
      select.replaceChildren();
      for (const compiler of compilers) {
        const option = document.createElement('option');
        option.value = compiler.language;
        option.textContent = compiler.language === 'HTML' ? 'HTML / CSS' : compiler.title;
        option.dataset.fileName = compiler.fileName;
        option.dataset.badge = compiler.badge;
        select.append(option);
      }
      if (!compilers.length) throw new Error('No compilers are currently available.');
      const requested = new URLSearchParams(window.location.search).get('lang');
      const defaultLanguage = compilers.some((compiler) => compiler.language === 'Python')
        ? 'Python'
        : compilers[0].language;
      select.value = compilers.some((compiler) => compiler.language === requested) ? requested : defaultLanguage;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      const updateEditorDetails = () => {
        const option = select.selectedOptions[0];
        const fileName = document.getElementById('editorFileName');
        const badge = document.getElementById('editorModeBadge');
        if (option && fileName) fileName.textContent = option.dataset.fileName;
        if (option && badge) badge.textContent = option.dataset.badge;
      };
      select.addEventListener('change', updateEditorDetails);
      updateEditorDetails();
    } catch (error) {
      const option = document.createElement('option');
      option.value = '';
      option.textContent = `Unable to load languages: ${error.message}`;
      select.replaceChildren(option);
      select.disabled = true;
    }
  }

  loadCompilerNavigation();
  loadTutorialNavigation();
  loadCompilerCards();
  loadTutorialCards();
  loadPlans();
  loadSiteStats();
  loadEditorCompilers();
  bindSubmissionForm('contactForm', 'contactFeedback', '/api/contact', 'Your message has been sent.');
  bindSubmissionForm('proSignupForm', 'proSignupFeedback', '/api/pro-signups', 'Your PRO signup request has been received.');
});
