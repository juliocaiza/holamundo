const STORAGE_KEY = "basic-web-system-contacts";

const menuItems = document.querySelectorAll(".menu-item");
const views = document.querySelectorAll(".view");
const form = document.querySelector("#contactForm");
const contactId = document.querySelector("#contactId");
const nameInput = document.querySelector("#name");
const phoneInput = document.querySelector("#phone");
const emailInput = document.querySelector("#email");
const addressInput = document.querySelector("#address");
const searchInput = document.querySelector("#search");
const saveButton = document.querySelector("#saveButton");
const cancelButton = document.querySelector("#cancelButton");
const contactsTable = document.querySelector("#contactsTable");
const emptyState = document.querySelector("#emptyState");

let contacts = loadContacts();

function loadContacts() {
  const savedContacts = localStorage.getItem(STORAGE_KEY);
  return savedContacts ? JSON.parse(savedContacts) : [];
}

function saveContacts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
}

function changeView(viewName) {
  menuItems.forEach((item) => {
    item.classList.toggle("active", item.dataset.view === viewName);
  });

  views.forEach((view) => {
    view.classList.toggle("active", view.id === `view-${viewName}`);
  });
}

function getFilteredContacts() {
  const search = searchInput.value.trim().toLowerCase();

  if (!search) {
    return contacts;
  }

  return contacts.filter((contact) => {
    return [contact.name, contact.phone, contact.email, contact.address]
      .join(" ")
      .toLowerCase()
      .includes(search);
  });
}

function renderContacts() {
  const filteredContacts = getFilteredContacts();
  contactsTable.innerHTML = "";

  filteredContacts.forEach((contact) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${escapeHtml(contact.name)}</td>
      <td>${escapeHtml(contact.phone)}</td>
      <td>${escapeHtml(contact.email)}</td>
      <td>${escapeHtml(contact.address || "-")}</td>
      <td>
        <div class="row-actions">
          <button class="btn secondary" type="button" data-action="edit" data-id="${contact.id}">Editar</button>
          <button class="btn danger" type="button" data-action="delete" data-id="${contact.id}">Eliminar</button>
        </div>
      </td>
    `;

    contactsTable.appendChild(row);
  });

  emptyState.hidden = filteredContacts.length > 0;
}

function resetForm() {
  form.reset();
  contactId.value = "";
  saveButton.textContent = "Guardar contacto";
  cancelButton.hidden = true;
}

function createContact(data) {
  contacts.unshift({
    id: createId(),
    ...data,
  });
}

function createId() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function updateContact(id, data) {
  contacts = contacts.map((contact) => {
    return contact.id === id ? { ...contact, ...data } : contact;
  });
}

function editContact(id) {
  const contact = contacts.find((item) => item.id === id);

  if (!contact) {
    return;
  }

  contactId.value = contact.id;
  nameInput.value = contact.name;
  phoneInput.value = contact.phone;
  emailInput.value = contact.email;
  addressInput.value = contact.address;
  saveButton.textContent = "Actualizar contacto";
  cancelButton.hidden = false;
  nameInput.focus();
}

function deleteContact(id) {
  const contact = contacts.find((item) => item.id === id);

  if (!contact || !confirm(`Deseas eliminar a ${contact.name}?`)) {
    return;
  }

  contacts = contacts.filter((item) => item.id !== id);
  saveContacts();
  renderContacts();

  if (contactId.value === id) {
    resetForm();
  }
}

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}

menuItems.forEach((item) => {
  item.addEventListener("click", () => changeView(item.dataset.view));
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = {
    name: nameInput.value.trim(),
    phone: phoneInput.value.trim(),
    email: emailInput.value.trim(),
    address: addressInput.value.trim(),
  };

  if (contactId.value) {
    updateContact(contactId.value, data);
  } else {
    createContact(data);
  }

  saveContacts();
  renderContacts();
  resetForm();
});

cancelButton.addEventListener("click", resetForm);
searchInput.addEventListener("input", renderContacts);

contactsTable.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button) {
    return;
  }

  if (button.dataset.action === "edit") {
    editContact(button.dataset.id);
  }

  if (button.dataset.action === "delete") {
    deleteContact(button.dataset.id);
  }
});

renderContacts();
