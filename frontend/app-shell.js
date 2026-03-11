const state = {
  token: localStorage.getItem("apm_token") || "",
  user: null,
  projects: [],
  teams: [],
  vendors: [],
  roles: [],
  users: [],
  auditLogs: [],
  projectSections: [],
  projectComponents: [],
  projectTimeline: [],
  componentTimeline: [],
  projectDocuments: [],
  globalDocuments: [],
  notifications: [],
  activeProjectId: null,
  activeSectionId: null,
  activeComponentId: null,
  componentSort: { key: "name", dir: "asc" },
  componentSearch: "",
};

const statusLabelMap = {
  planning: "Planning",
  manufacturing: "Manufacturing",
  inspection: "Inspection",
  logistics: "Logistics",
  completed: "Completed",
};

const messageTypeMap = {
  text: "Text",
  photo: "Photo",
  file: "File",
  status_update: "Status",
  system_event: "System",
};

const elements = {
  userSummary: document.getElementById("currentUserSummary"),
  logoutButton: document.getElementById("logoutButton"),
  navButtons: Array.from(document.querySelectorAll(".nav-button")),
  views: Array.from(document.querySelectorAll(".view")),
  adminNavButton: document.getElementById("adminNavButton"),

  overviewGrid: document.getElementById("overviewGrid"),
  dashboardMessage: document.getElementById("dashboardMessage"),

  projectSelect: document.getElementById("projectSelect"),
  refreshProjectButton: document.getElementById("refreshProjectButton"),
  openCreateProjectButton: document.getElementById("openCreateProjectButton"),
  openAddSectionButton: document.getElementById("openAddSectionButton"),
  openAddComponentButton: document.getElementById("openAddComponentButton"),

  projectTabButtons: Array.from(document.querySelectorAll("#projectTabRow .tab-button")),
  projectTabPanels: Array.from(document.querySelectorAll("#view-projects .tab-panel")),

  overviewHierarchyTableBody: document.querySelector("#overviewHierarchyTable tbody"),
  sectionsTableBody: document.querySelector("#sectionsTable tbody"),
  componentsTableBody: document.querySelector("#componentsTable tbody"),
  componentSearchInput: document.getElementById("componentSearchInput"),
  componentSortHeaders: Array.from(document.querySelectorAll("#componentsTable th.sortable")),

  projectChatFeed: document.getElementById("projectChatFeed"),
  projectChatForm: document.getElementById("projectChatForm"),
  projectChatType: document.getElementById("projectChatType"),
  projectChatAttachment: document.getElementById("projectChatAttachment"),
  projectChatText: document.getElementById("projectChatText"),
  projectChatFileInput: document.getElementById("projectChatFileInput"),
  projectChatUploadButton: document.getElementById("projectChatUploadButton"),
  projectChatMessage: document.getElementById("projectChatMessage"),

  projectDocumentsTableBody: document.querySelector("#projectDocumentsTable tbody"),
  projectDocumentForm: document.getElementById("projectDocumentForm"),
  projectDocumentTitle: document.getElementById("projectDocumentTitle"),
  projectDocumentType: document.getElementById("projectDocumentType"),
  projectDocumentFileInput: document.getElementById("projectDocumentFileInput"),
  projectDocumentMessage: document.getElementById("projectDocumentMessage"),

  componentPanel: document.getElementById("componentPanel"),
  componentPanelTitle: document.getElementById("componentPanelTitle"),
  closeComponentPanelButton: document.getElementById("closeComponentPanelButton"),
  componentInfoGrid: document.getElementById("componentInfoGrid"),

  componentTrackingForm: document.getElementById("componentTrackingForm"),
  componentStatusInput: document.getElementById("componentStatusInput"),
  componentDeliveryInput: document.getElementById("componentDeliveryInput"),
  componentProgressInput: document.getElementById("componentProgressInput"),
  componentTrackingMessage: document.getElementById("componentTrackingMessage"),

  componentTabButtons: Array.from(document.querySelectorAll("#componentTabRow .tab-button")),
  componentTabPanels: Array.from(document.querySelectorAll("#componentPanel .tab-panel")),

  componentChatFeed: document.getElementById("componentChatFeed"),
  componentChatForm: document.getElementById("componentChatForm"),
  componentChatType: document.getElementById("componentChatType"),
  componentChatAttachment: document.getElementById("componentChatAttachment"),
  componentChatText: document.getElementById("componentChatText"),
  componentChatFileInput: document.getElementById("componentChatFileInput"),
  componentChatUploadButton: document.getElementById("componentChatUploadButton"),
  componentChatMessage: document.getElementById("componentChatMessage"),

  componentDocumentsTableBody: document.querySelector("#componentDocumentsTable tbody"),
  componentDocumentForm: document.getElementById("componentDocumentForm"),
  componentDocumentTitle: document.getElementById("componentDocumentTitle"),
  componentDocumentType: document.getElementById("componentDocumentType"),
  componentDocumentFileInput: document.getElementById("componentDocumentFileInput"),
  componentDocumentMessage: document.getElementById("componentDocumentMessage"),

  progressUpdatesTableBody: document.querySelector("#progressUpdatesTable tbody"),
  logisticsUpdatesTableBody: document.querySelector("#logisticsUpdatesTable tbody"),

  teamsTableBody: document.querySelector("#teamsTable tbody"),
  teamsMessage: document.getElementById("teamsMessage"),

  vendorsTableBody: document.querySelector("#vendorsTable tbody"),
  vendorsMessage: document.getElementById("vendorsMessage"),

  globalDocumentProjectSelect: document.getElementById("globalDocumentProjectSelect"),
  loadGlobalDocumentsButton: document.getElementById("loadGlobalDocumentsButton"),
  globalDocumentsTableBody: document.querySelector("#globalDocumentsTable tbody"),
  globalDocumentsMessage: document.getElementById("globalDocumentsMessage"),

  notificationsTableBody: document.querySelector("#notificationsTable tbody"),
  notificationsMessage: document.getElementById("notificationsMessage"),

  createProjectForm: document.getElementById("createProjectForm"),
  newProjectName: document.getElementById("newProjectName"),
  newProjectCode: document.getElementById("newProjectCode"),
  newProjectDescription: document.getElementById("newProjectDescription"),

  createSectionForm: document.getElementById("createSectionForm"),
  adminSectionProject: document.getElementById("adminSectionProject"),
  newSectionName: document.getElementById("newSectionName"),
  newSectionDescription: document.getElementById("newSectionDescription"),

  createComponentForm: document.getElementById("createComponentForm"),
  adminComponentProject: document.getElementById("adminComponentProject"),
  adminComponentSection: document.getElementById("adminComponentSection"),
  newComponentName: document.getElementById("newComponentName"),
  newComponentReference: document.getElementById("newComponentReference"),
  newComponentStatus: document.getElementById("newComponentStatus"),
  adminStructureMessage: document.getElementById("adminStructureMessage"),

  inviteForm: document.getElementById("inviteForm"),
  inviteName: document.getElementById("inviteName"),
  inviteEmail: document.getElementById("inviteEmail"),
  inviteRole: document.getElementById("inviteRole"),
  inviteTeam: document.getElementById("inviteTeam"),
  inviteProject: document.getElementById("inviteProject"),
  inviteMessage: document.getElementById("inviteMessage"),

  assignRoleForm: document.getElementById("assignRoleForm"),
  assignRoleUser: document.getElementById("assignRoleUser"),
  assignRoleTarget: document.getElementById("assignRoleTarget"),

  usersTableBody: document.querySelector("#usersTable tbody"),
  auditLogsTableBody: document.querySelector("#auditLogsTable tbody"),
};

function normalizeToken(value) {
  return String(value || "").trim().toLowerCase();
}

function stripToken(value) {
  return normalizeToken(value).replace(/[^a-z0-9]/g, "");
}

function getMentionLabel(value) {
  return String(value || "").replace(/[^A-Za-z0-9]+/g, "");
}

function isAdmin() {
  return Boolean(state.user?.is_super_admin || state.user?.role_keys?.includes("admin"));
}

function hasPermission(permission) {
  const permissions = state.user?.permissions || [];
  return permissions.includes("*") || permissions.includes(permission);
}

function canUpdateTracking() {
  const allowed = new Set([
    "admin",
    "general_manager",
    "senior_engineer",
    "quality_manager",
    "engineer",
    "driver",
  ]);
  return (state.user?.role_keys || []).some((role) => allowed.has(role)) || state.user?.is_super_admin;
}

function setMessage(target, message, tone = "") {
  if (!target) {
    return;
  }
  target.textContent = message || "";
  target.classList.remove("error", "success");
  if (tone) {
    target.classList.add(tone);
  }
}

function clearMessage(target) {
  setMessage(target, "");
}

function formatDateTime(value) {
  if (!value) {
    return "-";
  }
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) {
    return "-";
  }
  return date.toLocaleString();
}

function formatDate(value) {
  if (!value) {
    return "-";
  }
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) {
    return value;
  }
  return date.toLocaleDateString();
}

function toInputDate(value) {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) {
    return "";
  }
  return date.toISOString().slice(0, 10);
}

function getStatusLabel(status) {
  return statusLabelMap[status] || String(status || "-");
}

function getStatusClass(status) {
  const normalized = normalizeToken(status);
  if (normalized === "completed") {
    return "status-completed";
  }
  if (normalized.includes("delay")) {
    return "status-delayed";
  }
  return "status-in-progress";
}

async function getErrorMessage(response, fallback) {
  try {
    const payload = await response.json();
    return payload?.message || fallback;
  } catch (error) {
    return fallback;
  }
}

async function apiRequest(path, options = {}) {
  const requestOptions = {
    method: options.method || "GET",
    headers: {
      Authorization: `Bearer ${state.token}`,
      ...(options.isFormData ? {} : { "Content-Type": "application/json" }),
      ...(options.headers || {}),
    },
    body: options.isFormData
      ? options.body
      : options.body === undefined
        ? undefined
        : JSON.stringify(options.body),
  };

  const response = await fetch(path, requestOptions);
  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem("apm_token");
      localStorage.removeItem("apm_user");
      window.location.href = "/login";
      return null;
    }
    throw new Error(await getErrorMessage(response, "Request failed"));
  }

  if (response.status === 204) {
    return null;
  }

  const payload = await response.json();
  return payload.data;
}

function isAdmin() {
  if (!state.user) return false;
  return (state.user.role_keys || []).includes("admin") || state.user.is_super_admin;
}

function getActiveComponent() {
  return state.projectComponents.find((component) => component.component_id === state.activeComponentId) || null;
}

function switchView(viewKey) {
  elements.navButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.view === viewKey);
  });

  elements.views.forEach((view) => {
    view.classList.toggle("active", view.id === `view-${viewKey}`);
  });
}

function setProjectTab(tabKey) {
  elements.projectTabButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.projectTab === tabKey);
  });
  elements.projectTabPanels.forEach((panel) => {
    panel.classList.toggle("active", panel.id === `project-tab-${tabKey}`);
  });
}

function setComponentTab(tabKey) {
  elements.componentTabButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.componentTab === tabKey);
  });
  elements.componentTabPanels.forEach((panel) => {
    panel.classList.toggle("active", panel.id === `component-tab-${tabKey}`);
  });
}

function addEmptyRow(tbody, text, colspan) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.colSpan = colspan;
  cell.textContent = text;
  cell.className = "empty-cell";
  row.append(cell);
  tbody.append(row);
}

function renderOverviewGrid(data) {
  elements.overviewGrid.innerHTML = "";
  const cards = [
    { label: "Projects", value: data?.project_count || 0 },
    { label: "Components", value: data?.component_count || 0 },
    { label: "Teams", value: data?.team_count || 0 },
    { label: "Vendors", value: data?.vendor_count || 0 },
    { label: "Users", value: data?.user_count || 0 },
  ];

  cards.forEach((card) => {
    const cardNode = document.createElement("article");
    cardNode.className = "metric-card";
    cardNode.innerHTML = `<div class="count">${card.value}</div><div class="label">${card.label}</div>`;
    elements.overviewGrid.append(cardNode);
  });
}

function setProjectOptions() {
  const selects = [
    elements.projectSelect,
    elements.globalDocumentProjectSelect,
    elements.adminSectionProject,
    elements.adminComponentProject,
    elements.inviteProject,
  ].filter(Boolean);

  selects.forEach((select) => {
    const includeEmpty = select === elements.globalDocumentProjectSelect || select === elements.inviteProject;
    select.innerHTML = includeEmpty ? "<option value=\"\">Select project</option>" : "";
    state.projects.forEach((project) => {
      const option = document.createElement("option");
      option.value = String(project.project_id);
      option.textContent = `${project.name} (${project.project_code})`;
      select.append(option);
    });
  });

  if (state.activeProjectId) {
    const active = String(state.activeProjectId);
    elements.projectSelect.value = active;
    elements.adminSectionProject.value = active;
    elements.adminComponentProject.value = active;
  }
}

function renderHierarchyTables() {
  elements.overviewHierarchyTableBody.innerHTML = "";
  elements.sectionsTableBody.innerHTML = "";

  if (!state.projectSections.length) {
    addEmptyRow(elements.overviewHierarchyTableBody, "No sections found for this project.", 2);
    addEmptyRow(elements.sectionsTableBody, "No sections found for this project.", 2);
    return;
  }

  state.projectSections.forEach((section) => {
    const overviewRow = document.createElement("tr");
    overviewRow.innerHTML = `<td>${section.section_name}</td><td>${section.components_count}</td>`;
    elements.overviewHierarchyTableBody.append(overviewRow);

    const sectionRow = document.createElement("tr");
    sectionRow.className = "clickable-row";
    if (state.activeSectionId === section.section_id) {
      sectionRow.classList.add("row-selected");
    }

    const nameCell = document.createElement("td");
    nameCell.textContent = section.section_name;

    const countCell = document.createElement("td");
    countCell.textContent = section.components_count;

    if (isAdmin()) {
      const actionsCell = document.createElement("td");
      actionsCell.className = "action-cell";
      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "secondary-button table-action";
      editBtn.title = "Edit section";
      editBtn.innerHTML = '<span class="material-symbols-outlined" style="font-size:16px">edit</span>';
      editBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openEditSectionModal(section);
      });
      actionsCell.append(editBtn);
      sectionRow.append(nameCell, countCell, actionsCell);
    } else {
      sectionRow.append(nameCell, countCell);
    }

    sectionRow.addEventListener("click", () => {
      state.activeSectionId = state.activeSectionId === section.section_id ? null : section.section_id;
      renderHierarchyTables();
      renderComponentsTable();
    });
    elements.sectionsTableBody.append(sectionRow);
  });
}
function getFilteredComponents() {
  let rows = [...state.projectComponents];

  if (state.activeSectionId) {
    rows = rows.filter((item) => item.section_id === state.activeSectionId);
  }

  const query = normalizeToken(state.componentSearch);
  if (query) {
    rows = rows.filter((item) => {
      const bag = [
        item.name,
        item.reference_key,
        item.vendor_name,
        item.status,
        item.section_name,
        item.machine_name,
      ]
        .join(" ")
        .toLowerCase();
      return bag.includes(query);
    });
  }

  const { key, dir } = state.componentSort;
  rows.sort((a, b) => {
    const aVal = a[key];
    const bVal = b[key];

    if (key === "progress_percent") {
      return (Number(aVal || 0) - Number(bVal || 0)) * (dir === "asc" ? 1 : -1);
    }

    if (key === "delivery_date") {
      const aTime = aVal ? new Date(aVal).valueOf() : 0;
      const bTime = bVal ? new Date(bVal).valueOf() : 0;
      return (aTime - bTime) * (dir === "asc" ? 1 : -1);
    }

    const left = String(aVal || "").toLowerCase();
    const right = String(bVal || "").toLowerCase();
    if (left < right) {
      return dir === "asc" ? -1 : 1;
    }
    if (left > right) {
      return dir === "asc" ? 1 : -1;
    }
    return 0;
  });

  return rows;
}

function renderComponentsTable() {
  elements.componentsTableBody.innerHTML = "";
  const rows = getFilteredComponents();

  if (!rows.length) {
    addEmptyRow(elements.componentsTableBody, "No components match current filter.", 5);
    return;
  }

  rows.forEach((component) => {
    const row = document.createElement("tr");
    row.className = "clickable-row";
    row.innerHTML = `
      <td>${component.name}</td>
      <td>${component.vendor_name || "-"}</td>
      <td><span class="status-pill ${getStatusClass(component.status)}">${getStatusLabel(component.status)}</span></td>
      <td>${formatDate(component.delivery_date)}</td>
      <td>${Number(component.progress_percent || 0)}%</td>
    `;
    row.addEventListener("click", () => {
      void openComponentPanel(component.component_id);
    });
    elements.componentsTableBody.append(row);
  });
}

function createInfoCard(label, value) {
  const card = document.createElement("article");
  card.className = "info-card";
  card.innerHTML = `<div class="label">${label}</div><div class="value">${value || "-"}</div>`;
  return card;
}

function renderComponentPanel(component) {
  if (!component) {
    elements.componentPanel.classList.add("hidden");
    return;
  }

  elements.componentPanel.classList.remove("hidden");
  elements.componentPanelTitle.textContent = `${component.name} (@${component.reference_key})`;
  elements.componentInfoGrid.innerHTML = "";

  [
    createInfoCard("Section", component.section_name || "-"),
    createInfoCard("Machine", component.machine_name || "-"),
    createInfoCard("Vendor", component.vendor_name || "-"),
    createInfoCard("Status", getStatusLabel(component.status)),
    createInfoCard("Delivery", formatDate(component.delivery_date)),
    createInfoCard("Progress", `${Number(component.progress_percent || 0)}%`),
  ].forEach((card) => elements.componentInfoGrid.append(card));

  if (isAdmin()) {
    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "secondary-button";
    editBtn.innerHTML = '<span class="material-symbols-outlined" style="font-size:16px;vertical-align:middle">edit</span> Edit Component';
    editBtn.style.marginTop = "8px";
    editBtn.addEventListener("click", () => openEditComponentModal(component));
    elements.componentInfoGrid.after(editBtn);
  }

  elements.componentStatusInput.value = component.status || "planning";
  elements.componentDeliveryInput.value = toInputDate(component.delivery_date);
  elements.componentProgressInput.value = Number(component.progress_percent || 0);
}

function resolveMentionTarget(token) {
  const normalized = normalizeToken(token);
  const stripped = stripToken(token);

  const component = state.projectComponents.find((item) => {
    return (
      normalizeToken(item.reference_key) === normalized ||
      stripToken(item.reference_key) === stripped ||
      stripToken(item.name) === stripped
    );
  });
  if (component) {
    return { type: "component", value: component };
  }

  const section = state.projectSections.find((item) => {
    return normalizeToken(item.section_name) === normalized || stripToken(item.section_name) === stripped;
  });
  if (section) {
    return { type: "section", value: section };
  }

  return null;
}

function renderMessageText(target, textValue) {
  target.textContent = "";
  const text = String(textValue || "");
  if (!text) {
    return;
  }

  const regex = /@([A-Za-z0-9_]+)/g;
  let cursor = 0;
  let match = regex.exec(text);

  while (match) {
    if (match.index > cursor) {
      target.append(document.createTextNode(text.slice(cursor, match.index)));
    }

    const mention = match[1];
    const resolved = resolveMentionTarget(mention);

    if (resolved?.type === "component") {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "mention-link";
      button.textContent = `@${mention}`;
      button.addEventListener("click", () => {
        void openComponentPanel(resolved.value.component_id);
      });
      target.append(button);
    } else {
      const span = document.createElement("span");
      span.textContent = `@${mention}`;
      span.className = resolved?.type === "section" ? "section-mention" : "user-mention";
      target.append(span);
    }

    cursor = match.index + match[0].length;
    match = regex.exec(text);
  }

  if (cursor < text.length) {
    target.append(document.createTextNode(text.slice(cursor)));
  }
}

function renderChatFeed(feedElement, entries) {
  feedElement.innerHTML = "";

  if (!entries.length) {
    const empty = document.createElement("p");
    empty.className = "helper-text";
    empty.textContent = "No timeline messages available.";
    feedElement.append(empty);
    return;
  }

  entries.forEach((entry) => {
    const item = document.createElement("article");
    item.className = "chat-item";

    const meta = document.createElement("div");
    meta.className = "chat-meta";

    const author = entry.author || { display_name: "System", avatar_color: "#475569" };
    const avatar = document.createElement("span");
    avatar.className = "chat-avatar";
    avatar.textContent = String(author.display_name || "System").slice(0, 1).toUpperCase();
    avatar.style.background = author.avatar_color || "#475569";

    const user = document.createElement("span");
    user.className = "chat-user";
    user.textContent = author.display_name || author.username || "System";

    const time = document.createElement("span");
    time.className = "chat-time";
    time.textContent = `${formatDateTime(entry.created_at)} | ${messageTypeMap[entry.message_type] || entry.message_type}`;

    meta.append(avatar, user, time);

    const tags = document.createElement("div");
    tags.className = "chat-tags";

    const linkedComponent = entry.referenced_component || entry.component || null;
    if (linkedComponent?.section_name) {
      const sectionTag = document.createElement("span");
      sectionTag.className = "tag-chip";
      sectionTag.textContent = `@${getMentionLabel(linkedComponent.section_name)}`;
      tags.append(sectionTag);
    }

    if (linkedComponent?.component_id) {
      const componentTag = document.createElement("button");
      componentTag.type = "button";
      componentTag.className = "tag-chip tag-chip-link";
      componentTag.textContent = `@${linkedComponent.reference_key || linkedComponent.name}`;
      componentTag.addEventListener("click", () => {
        void openComponentPanel(linkedComponent.component_id);
      });
      tags.append(componentTag);
    }

    (entry.tagged_users || []).forEach((taggedUser) => {
      const userTag = document.createElement("span");
      userTag.className = "tag-chip";
      userTag.textContent = `@${taggedUser.username}`;
      tags.append(userTag);
    });

    const content = document.createElement("p");
    content.className = "chat-content";
    renderMessageText(content, entry.message_text);

    item.append(meta, tags, content);

    if (entry.attachment_url) {
      const attachment = document.createElement("div");
      attachment.className = "chat-attachment";
      attachment.innerHTML = `<a href="${entry.attachment_url}" target="_blank" rel="noreferrer">Open attachment</a>`;
      item.append(attachment);

      if (/\.(png|jpe?g|gif|webp|svg)$/i.test(String(entry.attachment_url))) {
        const image = document.createElement("img");
        image.src = entry.attachment_url;
        image.alt = "attachment preview";
        image.className = "chat-image";
        item.append(image);
      }
    }

    feedElement.append(item);
  });

  feedElement.scrollTop = feedElement.scrollHeight;
}

function renderDocumentsTable(tbody, documents) {
  tbody.innerHTML = "";

  if (!documents.length) {
    addEmptyRow(tbody, "No documents available.", 5);
    return;
  }

  documents.forEach((doc) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${doc.document_title}</td>
      <td>${doc.document_type.toUpperCase()}</td>
      <td>${formatDateTime(doc.created_at)}</td>
      <td>${doc.uploaded_by_name || "-"}</td>
      <td class="action-cell">
        <a href="${doc.file_url}" target="_blank" rel="noreferrer" class="table-action secondary-button" title="View document"><span class="material-symbols-outlined" style="font-size:18px;vertical-align:middle">visibility</span></a>
        <a href="${doc.file_url}" download class="table-action secondary-button" title="Download document"><span class="material-symbols-outlined" style="font-size:18px;vertical-align:middle">download</span></a>
      </td>
    `;
    tbody.append(row);
  });
}

function renderProgressAndLogistics() {
  elements.progressUpdatesTableBody.innerHTML = "";
  elements.logisticsUpdatesTableBody.innerHTML = "";

  if (!state.componentTimeline.length) {
    addEmptyRow(elements.progressUpdatesTableBody, "No progress updates available.", 3);
    addEmptyRow(elements.logisticsUpdatesTableBody, "No logistics updates available.", 3);
    return;
  }

  const logisticsKeywords = ["logistic", "dispatch", "delivery", "transport", "vehicle", "truck"];
  const logisticsEntries = [];
  const progressEntries = [];

  state.componentTimeline.forEach((entry) => {
    const bag = String(entry.message_text || "").toLowerCase();
    if (logisticsKeywords.some((keyword) => bag.includes(keyword))) {
      logisticsEntries.push(entry);
    } else {
      progressEntries.push(entry);
    }
  });

  const writeRows = (tbody, rows, emptyText) => {
    if (!rows.length) {
      addEmptyRow(tbody, emptyText, 3);
      return;
    }

    rows.forEach((entry) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${formatDateTime(entry.created_at)}</td>
        <td>${entry.author?.display_name || "System"}</td>
        <td>${entry.message_text || "-"}</td>
      `;
      tbody.append(row);
    });
  };

  writeRows(elements.progressUpdatesTableBody, progressEntries, "No progress updates available.");
  writeRows(elements.logisticsUpdatesTableBody, logisticsEntries, "No logistics updates available.");
}

function renderTeams() {
  elements.teamsTableBody.innerHTML = "";
  if (!state.teams.length) {
    addEmptyRow(elements.teamsTableBody, "No teams configured.", 3);
  } else {
    state.teams.forEach((team) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${team.team_name}</td>
        <td>${team.team_type}</td>
        <td>${team.member_count}</td>
      `;
      elements.teamsTableBody.append(row);
    });
  }

  elements.inviteTeam.innerHTML = "<option value=\"\">No team</option>";
  state.teams.forEach((team) => {
    const option = document.createElement("option");
    option.value = String(team.team_id);
    option.textContent = team.team_name;
    elements.inviteTeam.append(option);
  });
}

function renderVendors() {
  elements.vendorsTableBody.innerHTML = "";
  if (!state.vendors.length) {
    addEmptyRow(elements.vendorsTableBody, "No vendors available.", 3);
    return;
  }

  state.vendors.forEach((vendor) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${vendor.vendor_name}</td>
      <td>${vendor.contact_email || "-"}</td>
      <td>${vendor.contact_phone || "-"}</td>
    `;
    elements.vendorsTableBody.append(row);
  });
}

function renderNotifications() {
  elements.notificationsTableBody.innerHTML = "";
  if (!state.notifications.length) {
    addEmptyRow(elements.notificationsTableBody, "No notifications available.", 2);
    return;
  }

  state.notifications.forEach((item) => {
    const row = document.createElement("tr");
    row.className = "clickable-row";
    if (!item.is_read) {
      row.classList.add("row-unread");
    }

    row.innerHTML = `
      <td>${formatDateTime(item.created_at)}</td>
      <td>${item.notification_text}</td>
    `;

    row.addEventListener("click", () => {
      void openNotification(item);
    });

    elements.notificationsTableBody.append(row);
  });
}

function renderRoles() {
  elements.inviteRole.innerHTML = "";
  elements.assignRoleTarget.innerHTML = "";
  state.roles.forEach((role) => {
    const optionA = document.createElement("option");
    optionA.value = role.role_key;
    optionA.textContent = role.role_label;
    elements.inviteRole.append(optionA);

    const optionB = document.createElement("option");
    optionB.value = role.role_key;
    optionB.textContent = role.role_label;
    elements.assignRoleTarget.append(optionB);
  });
}

function renderUsers() {
  elements.usersTableBody.innerHTML = "";
  elements.assignRoleUser.innerHTML = "";

  if (!state.users.length) {
    addEmptyRow(elements.usersTableBody, "No users found.", 5);
    return;
  }

  state.users.forEach((user) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${user.display_name}</td>
      <td>${user.email || "-"}</td>
      <td>${(user.role_keys || []).join(", ") || "-"}</td>
      <td>${user.is_active ? "Yes" : "No"}</td>
      <td class="action-cell"></td>
    `;

    const actionCell = row.querySelector(".action-cell");

    const toggleButton = document.createElement("button");
    toggleButton.type = "button";
    toggleButton.className = "secondary-button table-action";
    toggleButton.textContent = user.is_active ? "Deactivate" : "Activate";
    toggleButton.addEventListener("click", () => {
      void updateUserActive(user.user_id, !user.is_active);
    });

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "table-action";
    removeButton.textContent = "Remove";
    removeButton.addEventListener("click", () => {
      void removeUser(user.user_id);
    });

    actionCell.append(toggleButton, removeButton);
    elements.usersTableBody.append(row);

    const option = document.createElement("option");
    option.value = String(user.user_id);
    option.textContent = `${user.display_name} (${user.email})`;
    elements.assignRoleUser.append(option);
  });
}

function renderAuditLogs() {
  elements.auditLogsTableBody.innerHTML = "";
  if (!state.auditLogs.length) {
    addEmptyRow(elements.auditLogsTableBody, "No activity logs available.", 3);
    return;
  }

  state.auditLogs.forEach((log) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${formatDateTime(log.created_at)}</td>
      <td>${log.action_type} (${log.entity_type}:${log.entity_id})</td>
      <td>${log.actor_name || "System"}</td>
    `;
    elements.auditLogsTableBody.append(row);
  });
}
async function loadOverview() {
  try {
    const data = await apiRequest("/api/admin/overview");
    renderOverviewGrid(data || {});
    clearMessage(elements.dashboardMessage);
  } catch (error) {
    setMessage(elements.dashboardMessage, error.message, "error");
  }
}

async function loadProjects() {
  state.projects = await apiRequest("/api/admin/projects");
  if (!state.projects.length) {
    state.activeProjectId = null;
  } else if (!state.activeProjectId || !state.projects.some((item) => item.project_id === state.activeProjectId)) {
    state.activeProjectId = state.projects[0].project_id;
  }
  setProjectOptions();
}

async function loadProjectWorkspace(projectId) {
  if (!projectId) {
    state.projectSections = [];
    state.projectComponents = [];
    state.projectTimeline = [];
    state.projectDocuments = [];
    renderHierarchyTables();
    renderComponentsTable();
    renderChatFeed(elements.projectChatFeed, []);
    renderDocumentsTable(elements.projectDocumentsTableBody, []);
    elements.componentPanel.classList.add("hidden");
    return;
  }

  state.activeProjectId = projectId;
  elements.projectSelect.value = String(projectId);

  const [sections, components, timeline, documents] = await Promise.all([
    apiRequest(`/api/admin/projects/${projectId}/sections`),
    apiRequest(`/api/admin/projects/${projectId}/components`),
    apiRequest(`/api/collab/projects/${projectId}/timeline`),
    apiRequest(`/api/documents?project_id=${projectId}`),
  ]);

  state.projectSections = sections || [];
  state.projectComponents = components || [];
  state.projectTimeline = timeline || [];
  state.projectDocuments = documents || [];

  if (state.activeSectionId && !state.projectSections.some((item) => item.section_id === state.activeSectionId)) {
    state.activeSectionId = null;
  }
  if (state.activeComponentId && !state.projectComponents.some((item) => item.component_id === state.activeComponentId)) {
    state.activeComponentId = null;
  }

  renderHierarchyTables();
  renderComponentsTable();
  renderChatFeed(elements.projectChatFeed, state.projectTimeline);
  renderDocumentsTable(
    elements.projectDocumentsTableBody,
    state.projectDocuments.filter((item) => item.component_id === null)
  );

  if (state.activeComponentId) {
    await loadComponentWorkspace(state.activeComponentId);
  } else {
    elements.componentPanel.classList.add("hidden");
  }

  if (isAdmin()) {
    await populateAdminComponentSectionOptions(Number(elements.adminComponentProject.value || projectId));
  }
}

async function loadComponentWorkspace(componentId) {
  if (!componentId || !state.activeProjectId) {
    state.componentTimeline = [];
    renderChatFeed(elements.componentChatFeed, []);
    renderProgressAndLogistics();
    renderDocumentsTable(elements.componentDocumentsTableBody, []);
    return;
  }

  state.activeComponentId = componentId;
  renderComponentPanel(getActiveComponent());

  state.componentTimeline =
    (await apiRequest(`/api/collab/projects/${state.activeProjectId}/components/${componentId}/timeline`)) || [];
  renderChatFeed(elements.componentChatFeed, state.componentTimeline);
  renderProgressAndLogistics();
  renderDocumentsTable(
    elements.componentDocumentsTableBody,
    state.projectDocuments.filter((item) => item.component_id === componentId)
  );
}

async function loadTeams() {
  try {
    state.teams = await apiRequest("/api/admin/teams");
    renderTeams();
    clearMessage(elements.teamsMessage);
  } catch (error) {
    setMessage(elements.teamsMessage, error.message, "error");
  }
}

async function loadVendors() {
  try {
    state.vendors = await apiRequest("/api/admin/vendors");
    renderVendors();
    clearMessage(elements.vendorsMessage);
  } catch (error) {
    setMessage(elements.vendorsMessage, error.message, "error");
  }
}

async function loadNotifications() {
  try {
    state.notifications = state.user?.user_id
      ? await apiRequest(`/api/collab/users/${state.user.user_id}/notifications`)
      : [];
    renderNotifications();
    clearMessage(elements.notificationsMessage);
  } catch (error) {
    setMessage(elements.notificationsMessage, error.message, "error");
  }
}

async function loadAdminPanelData() {
  if (!isAdmin()) {
    return;
  }

  const [roles, users, auditLogs] = await Promise.all([
    apiRequest("/api/admin/roles"),
    apiRequest("/api/admin/users"),
    apiRequest("/api/admin/audit-logs"),
  ]);

  state.roles = roles || [];
  state.users = users || [];
  state.auditLogs = auditLogs || [];

  renderRoles();
  renderUsers();
  renderAuditLogs();
}

async function loadGlobalDocuments() {
  const projectId = Number(elements.globalDocumentProjectSelect.value);
  if (!projectId) {
    setMessage(elements.globalDocumentsMessage, "Select a project first.", "error");
    return;
  }

  try {
    state.globalDocuments = await apiRequest(`/api/documents?project_id=${projectId}`);
    renderDocumentsTable(elements.globalDocumentsTableBody, state.globalDocuments);
    clearMessage(elements.globalDocumentsMessage);
  } catch (error) {
    setMessage(elements.globalDocumentsMessage, error.message, "error");
  }
}

function validateProjectChatTags(messageText) {
  const regex = /@([A-Za-z0-9_]+)/g;
  let match = regex.exec(messageText);
  let sectionFound = false;
  let componentFound = false;

  while (match) {
    const resolved = resolveMentionTarget(match[1]);
    if (resolved?.type === "section") {
      sectionFound = true;
    }
    if (resolved?.type === "component") {
      componentFound = true;
    }
    match = regex.exec(messageText);
  }

  return sectionFound && componentFound;
}

async function uploadTimelineAttachment(fileInput, typeSelect, attachmentInput, messageElement) {
  const file = fileInput.files?.[0];
  if (!file) {
    setMessage(messageElement, "Choose a file before upload.", "error");
    return;
  }

  const body = new FormData();
  body.append("file", file);

  try {
    const data = await apiRequest("/api/collab/uploads", {
      method: "POST",
      body,
      isFormData: true,
    });

    attachmentInput.value = data.attachment_url;
    if (typeSelect.value === "text" && data.message_type_hint) {
      typeSelect.value = data.message_type_hint;
    }

    setMessage(messageElement, `Uploaded: ${data.original_name}`, "success");
  } catch (error) {
    setMessage(messageElement, error.message, "error");
  }
}

async function uploadDocumentFile(fileInput) {
  const file = fileInput.files?.[0];
  if (!file) {
    throw new Error("Choose a file before upload.");
  }

  const body = new FormData();
  body.append("file", file);
  return apiRequest("/api/documents/upload-file", {
    method: "POST",
    body,
    isFormData: true,
  });
}

async function submitProjectChat(event) {
  event.preventDefault();

  if (!state.activeProjectId) {
    setMessage(elements.projectChatMessage, "Select a project first.", "error");
    return;
  }

  const messageText = elements.projectChatText.value.trim();
  const attachmentUrl = elements.projectChatAttachment.value.trim();
  const messageType = elements.projectChatType.value;

  if (!messageText && !attachmentUrl) {
    setMessage(elements.projectChatMessage, "Add message text or an attachment.", "error");
    return;
  }

  if (!validateProjectChatTags(messageText)) {
    setMessage(
      elements.projectChatMessage,
      "Please tag a section and component before sending a message.",
      "error"
    );
    return;
  }

  try {
    await apiRequest(`/api/collab/projects/${state.activeProjectId}/timeline`, {
      method: "POST",
      body: {
        component_id: null,
        message_text: messageText,
        attachment_url: attachmentUrl || null,
        message_type: messageType,
      },
    });

    elements.projectChatText.value = "";
    elements.projectChatAttachment.value = "";
    elements.projectChatFileInput.value = "";
    setMessage(elements.projectChatMessage, "Project message sent.", "success");

    await Promise.all([loadProjectWorkspace(state.activeProjectId), loadNotifications()]);
    if (state.activeComponentId) {
      await loadComponentWorkspace(state.activeComponentId);
    }
  } catch (error) {
    setMessage(elements.projectChatMessage, error.message, "error");
  }
}

async function submitComponentChat(event) {
  event.preventDefault();

  if (!state.activeProjectId || !state.activeComponentId) {
    setMessage(elements.componentChatMessage, "Open a component first.", "error");
    return;
  }

  const messageText = elements.componentChatText.value.trim();
  const attachmentUrl = elements.componentChatAttachment.value.trim();
  const messageType = elements.componentChatType.value;

  if (!messageText && !attachmentUrl) {
    setMessage(elements.componentChatMessage, "Add message text or an attachment.", "error");
    return;
  }

  try {
    await apiRequest(`/api/collab/projects/${state.activeProjectId}/timeline`, {
      method: "POST",
      body: {
        component_id: state.activeComponentId,
        message_text: messageText,
        attachment_url: attachmentUrl || null,
        message_type: messageType,
      },
    });

    elements.componentChatText.value = "";
    elements.componentChatAttachment.value = "";
    elements.componentChatFileInput.value = "";
    setMessage(elements.componentChatMessage, "Component message sent.", "success");

    await Promise.all([
      loadProjectWorkspace(state.activeProjectId),
      loadComponentWorkspace(state.activeComponentId),
      loadNotifications(),
    ]);
  } catch (error) {
    setMessage(elements.componentChatMessage, error.message, "error");
  }
}

async function submitProjectDocument(event) {
  event.preventDefault();

  if (!state.activeProjectId) {
    setMessage(elements.projectDocumentMessage, "Select a project first.", "error");
    return;
  }

  try {
    const upload = await uploadDocumentFile(elements.projectDocumentFileInput);
    await apiRequest("/api/documents", {
      method: "POST",
      body: {
        project_id: state.activeProjectId,
        component_id: null,
        document_title: elements.projectDocumentTitle.value.trim(),
        document_type: elements.projectDocumentType.value,
        file_url: upload.file_url,
      },
    });

    elements.projectDocumentForm.reset();
    setMessage(elements.projectDocumentMessage, "Project document uploaded.", "success");
    await loadProjectWorkspace(state.activeProjectId);
  } catch (error) {
    setMessage(elements.projectDocumentMessage, error.message, "error");
  }
}

async function submitComponentDocument(event) {
  event.preventDefault();

  if (!state.activeProjectId || !state.activeComponentId) {
    setMessage(elements.componentDocumentMessage, "Open a component first.", "error");
    return;
  }

  try {
    const upload = await uploadDocumentFile(elements.componentDocumentFileInput);
    await apiRequest("/api/documents", {
      method: "POST",
      body: {
        project_id: state.activeProjectId,
        component_id: state.activeComponentId,
        document_title: elements.componentDocumentTitle.value.trim(),
        document_type: elements.componentDocumentType.value,
        file_url: upload.file_url,
      },
    });

    elements.componentDocumentForm.reset();
    setMessage(elements.componentDocumentMessage, "Component document uploaded.", "success");
    await Promise.all([
      loadProjectWorkspace(state.activeProjectId),
      loadComponentWorkspace(state.activeComponentId),
    ]);
  } catch (error) {
    setMessage(elements.componentDocumentMessage, error.message, "error");
  }
}

async function submitTrackingUpdate(event) {
  event.preventDefault();

  if (!state.activeComponentId) {
    setMessage(elements.componentTrackingMessage, "Open a component first.", "error");
    return;
  }

  const current = getActiveComponent();
  const nextStatus = elements.componentStatusInput.value;
  const nextDelivery = elements.componentDeliveryInput.value || null;
  const nextProgress = Number(elements.componentProgressInput.value || 0);
  const canEmitSystemEvent = hasPermission("component_status:update");

  try {
    if (canEmitSystemEvent && normalizeToken(current?.status) !== normalizeToken(nextStatus)) {
      await apiRequest(`/api/collab/projects/${state.activeProjectId}/components/${state.activeComponentId}/status`, {
        method: "PATCH",
        body: { status: nextStatus },
      });
    }

    await apiRequest(`/api/admin/components/${state.activeComponentId}/tracking`, {
      method: "PATCH",
      body: {
        status: nextStatus,
        delivery_date: nextDelivery,
        progress_percent: nextProgress,
      },
    });

    setMessage(elements.componentTrackingMessage, "Component status updated.", "success");

    await Promise.all([
      loadProjectWorkspace(state.activeProjectId),
      loadComponentWorkspace(state.activeComponentId),
    ]);
  } catch (error) {
    setMessage(elements.componentTrackingMessage, error.message, "error");
  }
}
async function updateUserActive(userId, isActive) {
  try {
    await apiRequest(`/api/admin/users/${userId}/active`, {
      method: "PATCH",
      body: { is_active: isActive },
    });
    await loadAdminPanelData();
  } catch (error) {
    setMessage(elements.inviteMessage, error.message, "error");
  }
}

async function removeUser(userId) {
  if (!window.confirm("Remove this user from active access?")) {
    return;
  }

  try {
    await apiRequest(`/api/admin/users/${userId}`, { method: "DELETE" });
    await loadAdminPanelData();
  } catch (error) {
    setMessage(elements.inviteMessage, error.message, "error");
  }
}

async function populateAdminComponentSectionOptions(projectId) {
  elements.adminComponentSection.innerHTML = "<option value=\"\">No section</option>";
  if (!projectId) {
    return;
  }

  const sections = projectId === state.activeProjectId
    ? state.projectSections
    : await apiRequest(`/api/admin/projects/${projectId}/sections`);

  sections.forEach((section) => {
    const option = document.createElement("option");
    option.value = String(section.section_id);
    option.textContent = section.section_name;
    elements.adminComponentSection.append(option);
  });
}

async function submitCreateProject(event) {
  event.preventDefault();

  try {
    const created = await apiRequest("/api/admin/projects", {
      method: "POST",
      body: {
        name: elements.newProjectName.value.trim(),
        project_code: elements.newProjectCode.value.trim(),
        project_description: elements.newProjectDescription.value.trim(),
      },
    });

    setMessage(elements.adminStructureMessage, `Project created: ${created.name}`, "success");
    elements.createProjectForm.reset();

    await loadProjects();
    await loadProjectWorkspace(created.project_id);
  } catch (error) {
    setMessage(elements.adminStructureMessage, error.message, "error");
  }
}

async function submitCreateSection(event) {
  event.preventDefault();
  const projectId = Number(elements.adminSectionProject.value);
  if (!projectId) {
    setMessage(elements.adminStructureMessage, "Select a project for section creation.", "error");
    return;
  }

  try {
    await apiRequest(`/api/admin/projects/${projectId}/sections`, {
      method: "POST",
      body: {
        section_name: elements.newSectionName.value.trim(),
        section_description: elements.newSectionDescription.value.trim(),
      },
    });

    elements.createSectionForm.reset();
    elements.adminSectionProject.value = String(projectId);
    setMessage(elements.adminStructureMessage, "Section added successfully.", "success");

    if (projectId === state.activeProjectId) {
      await loadProjectWorkspace(projectId);
    }
    await populateAdminComponentSectionOptions(Number(elements.adminComponentProject.value || projectId));
  } catch (error) {
    setMessage(elements.adminStructureMessage, error.message, "error");
  }
}

async function submitCreateComponent(event) {
  event.preventDefault();

  const projectId = Number(elements.adminComponentProject.value);
  if (!projectId) {
    setMessage(elements.adminStructureMessage, "Select a project for component creation.", "error");
    return;
  }

  const sectionId = Number(elements.adminComponentSection.value || 0) || null;

  try {
    await apiRequest(`/api/admin/projects/${projectId}/components`, {
      method: "POST",
      body: {
        name: elements.newComponentName.value.trim(),
        reference_key: elements.newComponentReference.value.trim(),
        status: elements.newComponentStatus.value,
        section_id: sectionId,
      },
    });

    elements.createComponentForm.reset();
    elements.adminComponentProject.value = String(projectId);
    await populateAdminComponentSectionOptions(projectId);
    setMessage(elements.adminStructureMessage, "Component added successfully.", "success");

    if (projectId === state.activeProjectId) {
      await loadProjectWorkspace(projectId);
    }
  } catch (error) {
    setMessage(elements.adminStructureMessage, error.message, "error");
  }
}

async function submitInviteUser(event) {
  event.preventDefault();

  try {
    const data = await apiRequest("/api/admin/users/invite", {
      method: "POST",
      body: {
        name: elements.inviteName.value.trim(),
        email: elements.inviteEmail.value.trim(),
        role: elements.inviteRole.value,
        team: elements.inviteTeam.value || null,
        project_assignment: elements.inviteProject.value || null,
      },
    });

    elements.inviteForm.reset();
    setMessage(elements.inviteMessage, `Invite link: ${data.invite_link}`, "success");
    await loadAdminPanelData();
  } catch (error) {
    setMessage(elements.inviteMessage, error.message, "error");
  }
}

async function submitAssignRole(event) {
  event.preventDefault();

  try {
    await apiRequest("/api/admin/users/assign-role", {
      method: "POST",
      body: {
        user_id: Number(elements.assignRoleUser.value),
        role: elements.assignRoleTarget.value,
      },
    });

    setMessage(elements.inviteMessage, "Role assigned successfully.", "success");
    await loadAdminPanelData();
  } catch (error) {
    setMessage(elements.inviteMessage, error.message, "error");
  }
}

async function openComponentPanel(componentId) {
  state.activeComponentId = componentId;
  setProjectTab("sections");
  setComponentTab("chat");
  await loadComponentWorkspace(componentId);
}

function closeComponentPanel() {
  state.activeComponentId = null;
  elements.componentPanel.classList.add("hidden");
  clearMessage(elements.componentTrackingMessage);
  clearMessage(elements.componentChatMessage);
  clearMessage(elements.componentDocumentMessage);
}

async function openNotification(notification) {
  if (!notification.project_id) {
    return;
  }

  switchView("projects");
  setProjectTab("chat");

  if (state.activeProjectId !== notification.project_id) {
    await loadProjectWorkspace(notification.project_id);
  }

  if (notification.component_id) {
    await openComponentPanel(notification.component_id);
  }
}

function applyVisibilityRules() {
  const admin = isAdmin();
  elements.adminNavButton.classList.toggle("hidden", !admin);

  if (!admin && document.getElementById("view-admin").classList.contains("active")) {
    switchView("projects");
  }

  if (!admin) {
    elements.openCreateProjectButton.classList.add("hidden");
    elements.openAddSectionButton.classList.add("hidden");
    elements.openAddComponentButton.classList.add("hidden");
  }

  if (!hasPermission("timeline:post")) {
    elements.projectChatForm.classList.add("hidden");
    elements.componentChatForm.classList.add("hidden");
  }

  if (!canUpdateTracking()) {
    elements.componentTrackingForm.classList.add("hidden");
  }
}

function bindNavigation() {
  elements.navButtons.forEach((button) => {
    button.addEventListener("click", () => {
      switchView(button.dataset.view);
    });
  });

  elements.projectTabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setProjectTab(button.dataset.projectTab);
    });
  });

  elements.componentTabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setComponentTab(button.dataset.componentTab);
    });
  });
}

function bindEvents() {
  elements.logoutButton.addEventListener("click", async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
    } catch (error) {
      // Ignore logout failures.
    }
    localStorage.removeItem("apm_token");
    localStorage.removeItem("apm_user");
    window.location.href = "/login";
  });

  elements.projectSelect.addEventListener("change", () => {
    void loadProjectWorkspace(Number(elements.projectSelect.value));
  });

  elements.refreshProjectButton.addEventListener("click", () => {
    void loadProjectWorkspace(state.activeProjectId);
  });

  elements.openCreateProjectButton.addEventListener("click", () => {
    switchView("admin");
    elements.newProjectName.focus();
  });

  elements.openAddSectionButton.addEventListener("click", () => {
    switchView("admin");
    elements.adminSectionProject.value = String(state.activeProjectId || "");
    elements.newSectionName.focus();
  });

  elements.openAddComponentButton.addEventListener("click", () => {
    switchView("admin");
    elements.adminComponentProject.value = String(state.activeProjectId || "");
    void populateAdminComponentSectionOptions(Number(elements.adminComponentProject.value || 0));
    elements.newComponentName.focus();
  });

  elements.componentSearchInput.addEventListener("input", () => {
    state.componentSearch = elements.componentSearchInput.value;
    renderComponentsTable();
  });

  elements.componentSortHeaders.forEach((header) => {
    header.addEventListener("click", () => {
      const key = header.dataset.sort;
      if (state.componentSort.key === key) {
        state.componentSort.dir = state.componentSort.dir === "asc" ? "desc" : "asc";
      } else {
        state.componentSort.key = key;
        state.componentSort.dir = "asc";
      }
      renderComponentsTable();
    });
  });

  elements.projectChatUploadButton.addEventListener("click", () => {
    void uploadTimelineAttachment(
      elements.projectChatFileInput,
      elements.projectChatType,
      elements.projectChatAttachment,
      elements.projectChatMessage
    );
  });

  elements.componentChatUploadButton.addEventListener("click", () => {
    void uploadTimelineAttachment(
      elements.componentChatFileInput,
      elements.componentChatType,
      elements.componentChatAttachment,
      elements.componentChatMessage
    );
  });

  elements.projectChatForm.addEventListener("submit", (event) => {
    void submitProjectChat(event);
  });

  elements.componentChatForm.addEventListener("submit", (event) => {
    void submitComponentChat(event);
  });

  elements.projectDocumentForm.addEventListener("submit", (event) => {
    void submitProjectDocument(event);
  });

  elements.componentDocumentForm.addEventListener("submit", (event) => {
    void submitComponentDocument(event);
  });

  elements.componentTrackingForm.addEventListener("submit", (event) => {
    void submitTrackingUpdate(event);
  });

  elements.closeComponentPanelButton.addEventListener("click", closeComponentPanel);
  elements.loadGlobalDocumentsButton.addEventListener("click", () => {
    void loadGlobalDocuments();
  });

  if (isAdmin()) {
    elements.createProjectForm.addEventListener("submit", (event) => {
      void submitCreateProject(event);
    });

    elements.createSectionForm.addEventListener("submit", (event) => {
      void submitCreateSection(event);
    });

    elements.createComponentForm.addEventListener("submit", (event) => {
      void submitCreateComponent(event);
    });

    elements.adminComponentProject.addEventListener("change", () => {
      void populateAdminComponentSectionOptions(Number(elements.adminComponentProject.value || 0));
    });

    elements.inviteForm.addEventListener("submit", (event) => {
      void submitInviteUser(event);
    });

    elements.assignRoleForm.addEventListener("submit", (event) => {
      void submitAssignRole(event);
    });
  }
}

/* === Edit Section Modal === */
function openEditSectionModal(section) {
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.innerHTML = `
    <div class="modal-dialog">
      <h3>Edit Section</h3>
      <label>Section Name
        <input type="text" id="editSectionName" value="${section.section_name}" />
      </label>
      <label>Description
        <textarea id="editSectionDescription" rows="3">${section.section_description || ""}</textarea>
      </label>
      <p id="editSectionMsg" class="message-line"></p>
      <div class="modal-actions">
        <button type="button" class="secondary-button" id="editSectionCancel">Cancel</button>
        <button type="button" id="editSectionSave">Save</button>
      </div>
    </div>
  `;
  document.body.append(overlay);
  overlay.querySelector("#editSectionCancel").addEventListener("click", () => overlay.remove());
  overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.remove(); });

  overlay.querySelector("#editSectionSave").addEventListener("click", async () => {
    const name = overlay.querySelector("#editSectionName").value.trim();
    const desc = overlay.querySelector("#editSectionDescription").value.trim();
    if (!name) {
      setMessage(overlay.querySelector("#editSectionMsg"), "Name is required", "error");
      return;
    }
    try {
      await apiRequest(`/api/admin/sections/${section.section_id}`, {
        method: "PATCH",
        body: {
          section_name: name,
          section_description: desc,
        },
      });
      overlay.remove();
      await loadProjectWorkspace(state.activeProjectId);
    } catch (err) {
      setMessage(overlay.querySelector("#editSectionMsg"), err.message, "error");
    }
  });
}

/* === Edit Component Modal === */
function openEditComponentModal(component) {
  const sectionOptions = state.projectSections.map((s) =>
    `<option value="${s.section_id}" ${s.section_id === component.section_id ? "selected" : ""}>${s.section_name}</option>`
  ).join("");

  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.innerHTML = `
    <div class="modal-dialog">
      <h3>Edit Component</h3>
      <label>Component Name
        <input type="text" id="editCompName" value="${component.name}" />
      </label>
      <label>Reference Key
        <input type="text" id="editCompRef" value="${component.reference_key}" />
      </label>
      <label>Section
        <select id="editCompSection"><option value="">— None —</option>${sectionOptions}</select>
      </label>
      <p id="editCompMsg" class="message-line"></p>
      <div class="modal-actions">
        <button type="button" class="secondary-button" id="editCompCancel">Cancel</button>
        <button type="button" id="editCompSave">Save</button>
      </div>
    </div>
  `;
  document.body.append(overlay);
  overlay.querySelector("#editCompCancel").addEventListener("click", () => overlay.remove());
  overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.remove(); });

  overlay.querySelector("#editCompSave").addEventListener("click", async () => {
    const name = overlay.querySelector("#editCompName").value.trim();
    const ref = overlay.querySelector("#editCompRef").value.trim();
    const sectionId = overlay.querySelector("#editCompSection").value || null;
    if (!name) {
      setMessage(overlay.querySelector("#editCompMsg"), "Name is required", "error");
      return;
    }
    try {
      await apiRequest(`/api/admin/components/${component.component_id}/details`, {
        method: "PATCH",
        body: {
          name,
          reference_key: ref,
          section_id: sectionId ? Number(sectionId) : null,
        },
      });
      overlay.remove();
      await loadProjectWorkspace(state.activeProjectId);
      if (state.activeComponentId === component.component_id) {
        await loadComponentWorkspace(component.component_id);
      }
    } catch (err) {
      setMessage(overlay.querySelector("#editCompMsg"), err.message, "error");
    }
  });
}

/* === @Mention Autocomplete === */
function setupMentionAutocomplete(textareaId) {
  const textarea = document.getElementById(textareaId);
  if (!textarea) return;

  let dropdown = null;
  let currentItems = [];
  let selectedIndex = -1;

  function destroyDropdown() {
    if (dropdown) {
      dropdown.remove();
      dropdown = null;
    }
    currentItems = [];
    selectedIndex = -1;
  }

  function createDropdown(items, startPos, tokenLen) {
    destroyDropdown();
    if (!items.length) return;
    currentItems = items;
    selectedIndex = 0;

    dropdown = document.createElement("div");
    dropdown.className = "mention-dropdown";

    items.forEach((item, idx) => {
      const opt = document.createElement("div");
      opt.className = "mention-option" + (idx === 0 ? " active" : "");
      opt.innerHTML = `
        <span class="mention-type">${item.type === "section" ? "§" : "⚙"}</span>
        <span class="mention-label">${item.label}</span>
        <span class="mention-kind">${item.type}</span>
      `;
      opt.addEventListener("mousedown", (e) => {
        e.preventDefault();
        insertMention(item, startPos, tokenLen);
      });
      dropdown.append(opt);
    });

    // Position dropdown near the textarea
    const rect = textarea.getBoundingClientRect();
    dropdown.style.position = "absolute";
    dropdown.style.left = rect.left + "px";
    dropdown.style.top = (rect.bottom + 4) + "px";
    dropdown.style.width = Math.min(rect.width, 320) + "px";
    dropdown.style.zIndex = "9999";
    document.body.append(dropdown);
  }

  function insertMention(item, startPos, tokenLen) {
    const text = textarea.value;
    const before = text.slice(0, startPos);
    const after = text.slice(startPos + tokenLen);
    const mention = "@" + item.key + " ";
    textarea.value = before + mention + after;
    textarea.selectionStart = textarea.selectionEnd = startPos + mention.length;
    textarea.focus();
    destroyDropdown();
  }

  function highlight(idx) {
    if (!dropdown) return;
    const options = dropdown.querySelectorAll(".mention-option");
    options.forEach((o, i) => o.classList.toggle("active", i === idx));
    selectedIndex = idx;
  }

  textarea.addEventListener("input", () => {
    const cursorPos = textarea.selectionStart;
    const text = textarea.value.slice(0, cursorPos);
    const atMatch = text.match(/@(\w*)$/);

    if (!atMatch) {
      destroyDropdown();
      return;
    }

    const query = atMatch[1].toLowerCase();
    const startPos = cursorPos - atMatch[0].length;
    const tokenLen = atMatch[0].length;

    const items = [];

    state.projectSections.forEach((s) => {
      const name = s.section_name || "";
      if (!query || name.toLowerCase().includes(query)) {
        items.push({ type: "section", label: name, key: name.replace(/\s+/g, "_"), id: s.section_id });
      }
    });

    state.projectComponents.forEach((c) => {
      const name = c.name || "";
      const ref = c.reference_key || "";
      if (!query || name.toLowerCase().includes(query) || ref.toLowerCase().includes(query)) {
        items.push({ type: "component", label: `${name} (${ref})`, key: ref || name.replace(/\s+/g, "_"), id: c.component_id });
      }
    });

    if (items.length) {
      createDropdown(items.slice(0, 10), startPos, tokenLen);
    } else {
      destroyDropdown();
    }
  });

  textarea.addEventListener("keydown", (e) => {
    if (!dropdown) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      highlight(Math.min(selectedIndex + 1, currentItems.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      highlight(Math.max(selectedIndex - 1, 0));
    } else if (e.key === "Enter" && selectedIndex >= 0) {
      e.preventDefault();
      const cursorPos = textarea.selectionStart;
      const text = textarea.value.slice(0, cursorPos);
      const atMatch = text.match(/@(\w*)$/);
      if (atMatch) {
        insertMention(currentItems[selectedIndex], cursorPos - atMatch[0].length, atMatch[0].length);
      }
    } else if (e.key === "Escape") {
      destroyDropdown();
    }
  });

  textarea.addEventListener("blur", () => {
    setTimeout(destroyDropdown, 200);
  });
}

/* === Camera capture with geolocation + timestamp === */
function setupCameraCapture(cameraBtnId, cameraInputId, geoInfoId, chatTextId, fileInputId) {
  const cameraBtn = document.getElementById(cameraBtnId);
  const cameraInput = document.getElementById(cameraInputId);
  const geoInfo = document.getElementById(geoInfoId);
  const chatText = document.getElementById(chatTextId);
  const fileInput = document.getElementById(fileInputId);
  if (!cameraBtn || !cameraInput) return;

  cameraBtn.addEventListener("click", () => {
    cameraInput.click();
  });

  cameraInput.addEventListener("change", () => {
    const file = cameraInput.files[0];
    if (!file) return;

    // Transfer file to the main file input for upload
    const dtTransfer = new DataTransfer();
    dtTransfer.items.add(file);
    fileInput.files = dtTransfer.files;

    const now = new Date();
    const timestamp = now.toLocaleString();

    // Attempt geolocation
    if (navigator.geolocation) {
      geoInfo.textContent = "📍 Getting location...";
      geoInfo.classList.remove("error");
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude.toFixed(6);
          const lng = pos.coords.longitude.toFixed(6);
          const acc = pos.coords.accuracy ? `±${Math.round(pos.coords.accuracy)}m` : "";
          geoInfo.textContent = `📍 ${lat}, ${lng} ${acc} | 📅 ${timestamp}`;
          geoInfo.classList.add("success");

          // Prepend geo+time metadata to the chat text
          const existing = chatText.value.trim();
          const prefix = `[📍 Lat: ${lat}, Lng: ${lng} ${acc}] [📅 ${timestamp}]`;
          chatText.value = existing ? `${prefix}\n${existing}` : prefix;
        },
        (err) => {
          geoInfo.textContent = `⚠️ Location unavailable: ${err.message} | 📅 ${timestamp}`;
          geoInfo.classList.add("error");

          const existing = chatText.value.trim();
          const prefix = `[📅 ${timestamp}] [📍 Location unavailable]`;
          chatText.value = existing ? `${prefix}\n${existing}` : prefix;
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      geoInfo.textContent = `📅 ${timestamp} | Geolocation not supported`;
      const existing = chatText.value.trim();
      const prefix = `[📅 ${timestamp}]`;
      chatText.value = existing ? `${prefix}\n${existing}` : prefix;
    }
  });
}

/* === Mobile sidebar toggle === */
function setupMobileSidebar() {
  const toggle = document.getElementById("mobileMenuToggle");
  const sidebar = document.getElementById("sidebarNav");
  const overlay = document.getElementById("sidebarOverlay");
  if (!toggle || !sidebar) return;

  function closeSidebar() {
    sidebar.classList.remove("sidebar-open");
    if (overlay) overlay.classList.remove("visible");
    document.body.classList.remove("sidebar-active");
  }

  function openSidebar() {
    sidebar.classList.add("sidebar-open");
    if (overlay) overlay.classList.add("visible");
    document.body.classList.add("sidebar-active");
  }

  toggle.addEventListener("click", () => {
    if (sidebar.classList.contains("sidebar-open")) {
      closeSidebar();
    } else {
      openSidebar();
    }
  });

  if (overlay) {
    overlay.addEventListener("click", closeSidebar);
  }

  // Close sidebar when a nav button is tapped on mobile
  elements.navButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (window.innerWidth <= 980) {
        closeSidebar();
      }
    });
  });
}

async function bootstrap() {
  if (!state.token) {
    window.location.href = "/login";
    return;
  }

  try {
    state.user = await apiRequest("/api/auth/me");
    elements.userSummary.textContent = `${state.user.display_name} | Roles: ${(state.user.role_keys || []).join(", ")}`;

    bindNavigation();
    applyVisibilityRules();
    bindEvents();

    // Setup camera captures
    setupCameraCapture("projectChatCameraButton", "projectChatCameraInput", "projectChatGeoInfo", "projectChatText", "projectChatFileInput");
    setupCameraCapture("componentChatCameraButton", "componentChatCameraInput", "componentChatGeoInfo", "componentChatText", "componentChatFileInput");

    // Setup @mention autocomplete
    setupMentionAutocomplete("projectChatText");
    setupMentionAutocomplete("componentChatText");

    // Setup mobile sidebar
    setupMobileSidebar();

    await Promise.all([loadOverview(), loadTeams(), loadVendors(), loadNotifications()]);

    await loadProjects();
    if (state.activeProjectId) {
      await loadProjectWorkspace(state.activeProjectId);
    }

    if (isAdmin()) {
      await Promise.all([
        loadAdminPanelData(),
        populateAdminComponentSectionOptions(Number(elements.adminComponentProject.value || state.activeProjectId || 0)),
      ]);
    }

    switchView("projects");
    setProjectTab("overview");
    setComponentTab("chat");
  } catch (error) {
    localStorage.removeItem("apm_token");
    localStorage.removeItem("apm_user");
    window.location.href = "/login";
  }
}

void bootstrap();

