const sections = document.querySelectorAll('.section');
const navLinks = document.querySelectorAll('.nav-link');
const ctaButtons = document.querySelectorAll('[data-section]');
const loginForm = document.getElementById('login-form');
const dashboard = document.getElementById('dashboard');
const dashboardUser = document.getElementById('dashboard-user');
const logoutButton = document.getElementById('logout');
const tabs = document.querySelectorAll('.tab');
const tabPanels = document.querySelectorAll('.tab-panel');

const partnerList = document.getElementById('partner-list');
const walletBalance = document.getElementById('wallet-balance');
const walletHistory = document.getElementById('wallet-history');
const contractsList = document.getElementById('contracts-list');

const createUserForm = document.getElementById('create-user-form');
const addPartnerForm = document.getElementById('add-partner-form');
const addBalanceForm = document.getElementById('add-balance-form');
const addContractForm = document.getElementById('add-contract-form');

const storageKey = 'partners-group-data';

const defaultData = {
  users: [
    {
      id: 'yt-1',
      name: 'Ирина Соколова',
      role: 'youtuber',
      contact: 'irina@youtube.com',
      created: '2024-09-01',
      partners: ['Brandline'],
      wallet: {
        balance: 120000,
        history: ['+120 000 ₽ — Выплата по договору Brandline'],
      },
      contracts: [
        {
          id: 'contract-1',
          title: 'Договор Brandline.pdf',
          content: 'Соглашение о сотрудничестве между Brandline и Ирина Соколова.',
        },
      ],
    },
  ],
  admin: {
    username: 'moderator',
  },
  currentUser: null,
};

const formatDate = (value) => {
  const date = new Date(value);
  return date.toLocaleDateString('ru-RU');
};

const formatCurrency = (value) => new Intl.NumberFormat('ru-RU').format(value);

const loadData = () => {
  const saved = localStorage.getItem(storageKey);
  if (!saved) {
    localStorage.setItem(storageKey, JSON.stringify(defaultData));
    return JSON.parse(JSON.stringify(defaultData));
  }
  return JSON.parse(saved);
};

const saveData = (data) => {
  localStorage.setItem(storageKey, JSON.stringify(data));
};

let data = loadData();

const updateNav = (activeSection) => {
  navLinks.forEach((link) => {
    link.classList.toggle('active', link.dataset.section === activeSection);
  });
};

const showSection = (id) => {
  sections.forEach((section) => {
    section.classList.toggle('active', section.id === id);
  });
  updateNav(id);
};

const showTab = (tabName) => {
  tabs.forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.tab === tabName);
  });
  tabPanels.forEach((panel) => {
    panel.classList.toggle('active', panel.dataset.panel === tabName);
  });
};

const setAdminVisibility = (isAdmin) => {
  dashboard.classList.toggle('admin-visible', isAdmin);
};

const updateUserSelectors = () => {
  const userOptions = data.users
    .map((user) => `<option value="${user.id}">${user.name}</option>`)
    .join('');
  [addPartnerForm, addBalanceForm, addContractForm].forEach((form) => {
    const select = form.querySelector('select[name="user"]');
    select.innerHTML = userOptions;
  });
};

const renderUserInfo = (user) => {
  dashboardUser.textContent = `Вы вошли как ${user.name}`;
  dashboard.querySelector('[data-field="name"]').textContent = user.name;
  dashboard.querySelector('[data-field="role"]').textContent =
    user.role === 'admin' ? 'Модератор' : 'Ютубер';
  dashboard.querySelector('[data-field="created"]').textContent = formatDate(user.created);
  dashboard.querySelector('[data-field="contact"]').textContent = user.contact || '—';

  partnerList.innerHTML = user.partners.length
    ? user.partners.map((partner) => `<li>${partner}</li>`).join('')
    : '<li>Партнеров пока нет.</li>';

  walletBalance.textContent = `${formatCurrency(user.wallet.balance)} ₽`;
  walletHistory.innerHTML = user.wallet.history.length
    ? user.wallet.history.map((entry) => `<li>${entry}</li>`).join('')
    : '<li>Истории начислений пока нет.</li>';

  contractsList.innerHTML = user.contracts.length
    ? user.contracts
        .map((contract) => {
          const encoded = encodeURIComponent(contract.content);
          return `<li><a download="${contract.title}" href="data:text/plain;charset=utf-8,${encoded}">${contract.title}</a></li>`;
        })
        .join('')
    : '<li>Нет доступных договоров.</li>';
};

const findUserByName = (name) =>
  data.users.find((user) => user.name.toLowerCase() === name.toLowerCase());

const handleLogin = (role, username) => {
  if (role === 'admin') {
    data.currentUser = {
      id: 'admin',
      name: username,
      role: 'admin',
      contact: 'moderator@partners-group.io',
      created: '2024-01-01',
      partners: [],
      wallet: { balance: 0, history: [] },
      contracts: [],
    };
    saveData(data);
    openDashboard();
    return;
  }

  const user = findUserByName(username);
  if (!user) {
    alert('Аккаунт не найден. Попросите модератора создать профиль.');
    return;
  }
  data.currentUser = { ...user };
  saveData(data);
  openDashboard();
};

const syncCurrentUser = () => {
  if (!data.currentUser || data.currentUser.role === 'admin') {
    return;
  }
  const updated = data.users.find((user) => user.id === data.currentUser.id);
  if (updated) {
    data.currentUser = { ...updated };
  }
};

const openDashboard = () => {
  if (!data.currentUser) {
    return;
  }
  showSection('dashboard');
  setAdminVisibility(data.currentUser.role === 'admin');
  showTab('info');
  if (data.currentUser.role === 'admin') {
    dashboardUser.textContent = `Вы вошли как модератор ${data.currentUser.name}`;
    dashboard.querySelector('[data-field="name"]').textContent = data.currentUser.name;
    dashboard.querySelector('[data-field="role"]').textContent = 'Модератор';
    dashboard.querySelector('[data-field="created"]').textContent = formatDate(data.currentUser.created);
    dashboard.querySelector('[data-field="contact"]').textContent = data.currentUser.contact;
    partnerList.innerHTML = '<li>Вы работаете с базой данных ютуберов.</li>';
    walletBalance.textContent = '—';
    walletHistory.innerHTML = '<li>История доступна в аккаунтах ютуберов.</li>';
    contractsList.innerHTML = '<li>Договоры доступны в профилях ютуберов.</li>';
    updateUserSelectors();
    return;
  }

  syncCurrentUser();
  renderUserInfo(data.currentUser);
};

ctaButtons.forEach((button) => {
  button.addEventListener('click', () => showSection(button.dataset.section));
});

navLinks.forEach((link) => {
  link.addEventListener('click', () => showSection(link.dataset.section));
});

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(loginForm);
  handleLogin(formData.get('role'), formData.get('username').trim());
});

logoutButton.addEventListener('click', () => {
  data.currentUser = null;
  saveData(data);
  showSection('home');
});

if (createUserForm) {
  createUserForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(createUserForm);
    const name = formData.get('name').trim();
    const contact = formData.get('contact').trim();
    const newUser = {
      id: `yt-${Date.now()}`,
      name,
      role: 'youtuber',
      contact,
      created: new Date().toISOString().split('T')[0],
      partners: [],
      wallet: { balance: 0, history: [] },
      contracts: [],
    };
    data.users.push(newUser);
    saveData(data);
    updateUserSelectors();
    createUserForm.reset();
    alert('Аккаунт создан. Теперь пользователь может войти.');
  });
}

if (addPartnerForm) {
  addPartnerForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(addPartnerForm);
    const user = data.users.find((item) => item.id === formData.get('user'));
    const partner = formData.get('partner').trim();
    if (user && partner) {
      user.partners.push(partner);
      saveData(data);
      addPartnerForm.reset();
      alert('Партнер добавлен.');
    }
  });
}

if (addBalanceForm) {
  addBalanceForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(addBalanceForm);
    const user = data.users.find((item) => item.id === formData.get('user'));
    const amount = Number(formData.get('amount'));
    if (user && amount > 0) {
      user.wallet.balance += amount;
      user.wallet.history.unshift(`+${formatCurrency(amount)} ₽ — Пополнение модератором`);
      saveData(data);
      addBalanceForm.reset();
      alert('Баланс обновлен.');
    }
  });
}

if (addContractForm) {
  addContractForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(addContractForm);
    const user = data.users.find((item) => item.id === formData.get('user'));
    const title = formData.get('title').trim();
    const content = formData.get('content').trim();
    if (user && title && content) {
      user.contracts.unshift({
        id: `contract-${Date.now()}`,
        title,
        content,
      });
      saveData(data);
      addContractForm.reset();
      alert('Договор добавлен.');
    }
  });
}

tabs.forEach((tab) => {
  tab.addEventListener('click', () => showTab(tab.dataset.tab));
});

if (data.currentUser) {
  openDashboard();
} else {
  showSection('home');
}
