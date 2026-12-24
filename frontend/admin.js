document.addEventListener('DOMContentLoaded', () => {
  const tokenStorageKey = 'programizAdminKey';
  const authForm = document.getElementById('adminAuthForm');
  const apiKeyInput = document.getElementById('adminApiKey');
  const feedback = document.getElementById('adminFeedback');
  const disconnectButton = document.getElementById('adminDisconnectButton');
  let tutorials = [];
  let compilers = [];

  function showFeedback(message, isError) {
    feedback.textContent = message;
    feedback.classList.remove('hidden', 'border-green-200', 'bg-green-50', 'text-green-800', 'border-red-200', 'bg-red-50', 'text-red-800');
    feedback.classList.add(...(isError
      ? ['border-red-200', 'bg-red-50', 'text-red-800']
      : ['border-green-200', 'bg-green-50', 'text-green-800']));
  }

  async function adminRequest(url, options = {}) {
    const token = sessionStorage.getItem(tokenStorageKey);
    const headers = new Headers(options.headers || {});
    headers.set('Authorization', `Bearer ${token || ''}`);
    const response = await fetch(url, { ...options, headers });
    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new Error('The server returned an invalid response.');
    }
    if (!response.ok) throw new Error(payload.message || `Request failed (${response.status}).`);
    return payload;
  }

  function appendCell(row, value, className = 'p-3 align-top') {
    const cell = document.createElement('td');
    cell.className = className;
    cell.textContent = value == null ? '' : String(value);
    row.append(cell);
    return cell;
  }

  function appendAction(row, label, action, id) {
    const cell = row.lastElementChild;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = action === 'delete'
      ? 'mr-2 rounded border border-red-200 px-2 py-1 text-red-700 hover:bg-red-50'
      : 'mr-2 rounded border border-slate-300 px-2 py-1 text-[#0056d2] hover:bg-blue-50';
    button.dataset.action = action;
    button.dataset.id = id;
    button.textContent = label;
    cell.append(button);
  }

  function emptyRow(tbody, columns, message) {
    const row = document.createElement('tr');
    appendCell(row, message, `p-3 text-slate-500`);
    row.firstElementChild.colSpan = columns;
    tbody.replaceChildren(row);
  }

  function renderTutorials() {
    const body = document.getElementById('tutorialTableBody');
    if (!tutorials.length) return emptyRow(body, 4, 'No tutorials found.');
    body.replaceChildren();
    for (const tutorial of tutorials) {
      const row = document.createElement('tr');
      appendCell(row, `${tutorial.title} (${tutorial.slug})`);
      appendCell(row, tutorial.compilerLanguage);
      appendCell(row, tutorial.published ? 'Published' : 'Draft');
      appendCell(row, '');
      appendAction(row, 'Edit', 'edit-tutorial', tutorial._id);
      appendAction(row, 'Delete', 'delete-tutorial', tutorial._id);
      body.append(row);
    }
  }

  function renderCompilers() {
    const body = document.getElementById('compilerTableBody');
    if (!compilers.length) return emptyRow(body, 4, 'No compilers found.');
    body.replaceChildren();
    for (const compiler of compilers) {
      const row = document.createElement('tr');
      appendCell(row, compiler.title);
      appendCell(row, compiler.fileName);
      appendCell(row, compiler.enabled ? 'Enabled' : 'Disabled');
      appendCell(row, '');
      appendAction(row, 'Edit', 'edit-compiler', compiler._id);
      appendAction(row, 'Delete', 'delete-compiler', compiler._id);
      body.append(row);
    }
  }

  function renderMessages(items) {
    const body = document.getElementById('messagesTableBody');
    if (!items.length) return emptyRow(body, 3, 'No contact messages yet.');
    body.replaceChildren();
    for (const item of items) {
      const row = document.createElement('tr');
      appendCell(row, new Date(item.createdAt).toLocaleString());
      const sender = document.createElement('td');
      sender.className = 'p-3 align-top';
      const name = document.createElement('p');
      name.className = 'font-semibold text-[#14234b]';
      name.textContent = item.name;
      const email = document.createElement('p');
      email.textContent = item.email;
      sender.append(name, email);
      row.append(sender);
      appendCell(row, item.message);
      body.append(row);
    }
  }

  function renderSignups(items) {
    const body = document.getElementById('signupsTableBody');
    if (!items.length) return emptyRow(body, 4, 'No PRO signup requests yet.');
    body.replaceChildren();
    for (const item of items) {
      const row = document.createElement('tr');
      appendCell(row, new Date(item.createdAt).toLocaleString());
      appendCell(row, item.name);
      appendCell(row, item.email);
      appendCell(row, item.status);
      body.append(row);
    }
  }

  async function loadDashboard() {
    const [tutorialResponse, compilerResponse, messageResponse, signupResponse] = await Promise.all([
      adminRequest('/api/admin/tutorials'),
      adminRequest('/api/admin/compilers'),
      adminRequest('/api/admin/contact-messages'),
      adminRequest('/api/admin/pro-signups')
    ]);
    tutorials = tutorialResponse.data;
    compilers = compilerResponse.data;
    renderTutorials();
    renderCompilers();
    renderMessages(messageResponse.data);
    renderSignups(signupResponse.data);
  }

  authForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submitButton = document.getElementById('adminConnectButton');
    submitButton.disabled = true;
    sessionStorage.setItem(tokenStorageKey, apiKeyInput.value.trim());
    try {
      await loadDashboard();
      showFeedback('Connected. Catalogs and submissions are up to date.', false);
      apiKeyInput.value = '';
    } catch (error) {
      sessionStorage.removeItem(tokenStorageKey);
      showFeedback(`Unable to connect: ${error.message}`, true);
    } finally {
      submitButton.disabled = false;
    }
  });

  disconnectButton.addEventListener('click', () => {
    sessionStorage.removeItem(tokenStorageKey);
    tutorials = [];
    compilers = [];
    emptyRow(document.getElementById('tutorialTableBody'), 4, 'Connect to load tutorials.');
    emptyRow(document.getElementById('compilerTableBody'), 4, 'Connect to load compilers.');
    emptyRow(document.getElementById('messagesTableBody'), 3, 'Connect to load messages.');
    emptyRow(document.getElementById('signupsTableBody'), 4, 'Connect to load signups.');
    showFeedback('Admin key removed from this browser session.', false);
  });

  function bindCrudForm(formId, collectionName) {
    const form = document.getElementById(formId);
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const id = data.get('id');
      data.delete('id');
      for (const checkboxName of collectionName === 'tutorials' ? ['published'] : ['enabled']) {
        const checkbox = form.elements.namedItem(checkboxName);
        data.set(checkboxName, checkbox.checked ? 'true' : 'false');
      }
      const submit = form.querySelector('button[type="submit"]');
      submit.disabled = true;
      try {
        await adminRequest(`/api/admin/${collectionName}${id ? `/${encodeURIComponent(id)}` : ''}`, {
          method: id ? 'PUT' : 'POST',
          body: data
        });
        form.reset();
        await reloadCatalogs();
        showFeedback(`${collectionName === 'tutorials' ? 'Tutorial' : 'Compiler'} saved.`, false);
      } catch (error) {
        showFeedback(`Unable to save: ${error.message}`, true);
      } finally {
        submit.disabled = false;
      }
    });

    form.addEventListener('reset', () => {
      window.setTimeout(() => {
        if (collectionName === 'tutorials') form.elements.namedItem('published').checked = true;
        if (collectionName === 'compilers') form.elements.namedItem('enabled').checked = true;
      }, 0);
    });
  }

  async function reloadCatalogs() {
    const [tutorialResponse, compilerResponse] = await Promise.all([
      adminRequest('/api/admin/tutorials'),
      adminRequest('/api/admin/compilers')
    ]);
    tutorials = tutorialResponse.data;
    compilers = compilerResponse.data;
    renderTutorials();
    renderCompilers();
  }

  bindCrudForm('tutorialForm', 'tutorials');
  bindCrudForm('compilerForm', 'compilers');

  document.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const { action, id } = button.dataset;

    if (action.startsWith('edit-')) {
      const isTutorial = action === 'edit-tutorial';
      const record = (isTutorial ? tutorials : compilers).find((item) => item._id === id);
      if (!record) return showFeedback('That record is no longer available. Reload the dashboard.', true);
      const form = document.getElementById(isTutorial ? 'tutorialForm' : 'compilerForm');
      for (const [key, value] of Object.entries(record)) {
        const field = form.elements.namedItem(key);
        if (!field || key === '_id' || key === '__v' || key === 'createdAt' || key === 'updatedAt' || key === 'image' || key === 'icon') continue;
        if (field.type === 'checkbox') field.checked = Boolean(value);
        else field.value = value;
      }
      form.elements.namedItem('id').value = record._id;
      form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (action.startsWith('delete-')) {
      const isTutorial = action === 'delete-tutorial';
      if (!window.confirm(`Delete this ${isTutorial ? 'tutorial' : 'compiler'}?`)) return;
      button.disabled = true;
      try {
        await adminRequest(`/api/admin/${isTutorial ? 'tutorials' : 'compilers'}/${encodeURIComponent(id)}`, { method: 'DELETE' });
        await reloadCatalogs();
        showFeedback(`${isTutorial ? 'Tutorial' : 'Compiler'} deleted.`, false);
      } catch (error) {
        showFeedback(`Unable to delete: ${error.message}`, true);
      } finally {
        button.disabled = false;
      }
    }
  });

  const savedKey = sessionStorage.getItem(tokenStorageKey);
  if (savedKey) {
    apiKeyInput.value = savedKey;
    authForm.requestSubmit();
  }
});
