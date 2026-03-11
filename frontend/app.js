const API_BASE = "/api/collab";
const ACCESS_TOKEN = localStorage.getItem("apm_token") || "";

const statusLabels = {
  planning: "Planning",
  manufacturing: "Manufacturing",
  inspection: "Inspection",
  logistics: "Logistics",
  completed: "Completed",
};

const messageTypeLabels = {
  text: "Text",
  photo: "Photo",
  file: "File",
  status_update: "Status",
  system_event: "System",
};

const state = {
  users: [],
  projects: [],
  components: [],
  timelineEntries: [],
  notifications: [],
  activeProjectId: null,
  activeComponentId: null,
  currentUserId: null,
};

const elements = {
  healthBadge: document.getElementById("healthBadge"),
  currentUserSelect: document.getElementById("currentUserSelect"),
  projectsList: document.getElementById("projectsList"),
  componentsList: document.getElementById("componentsList"),
  projectTimelineBtn: document.getElementById("projectTimelineBtn"),
  contextKind: document.getElementById("contextKind"),
  contextTitle: document.getElementById("contextTitle"),
  contextMeta: document.getElementById("contextMeta"),
  timelineFeed: document.getElementById("timelineFeed"),
  componentStatusPanel: document.getElementById("componentStatusPanel"),
  componentStatusSelect: document.getElementById("componentStatusSelect"),
  updateStatusButton: document.getElementById("updateStatusButton"),
  composerForm: document.getElementById("composerForm"),
  messageTypeSelect: document.getElementById("messageTypeSelect"),
  messageText: document.getElementById("messageText"),
  attachmentUrlInput: document.getElementById("attachmentUrlInput"),
  fileInput: document.getElementById("fileInput"),
  chooseFileButton: document.getElementById("chooseFileButton"),
  uploadFileButton: document.getElementById("uploadFileButton"),
  selectedFileName: document.getElementById("selectedFileName"),
  composerMessage: document.getElementById("composerMessage"),
  notificationsList: document.getElementById("notificationsList"),
  markReadButton: document.getElementById("markReadButton"),
  timelineEntryTemplate: document.getElementById("timelineEntryTemplate"),
};

function normalizeToken(value) {
  return String(value || "").trim().toLowerCase();
}

function stripToken(value) {
  return normalizeToken(value).replace(/[^a-z0-9]/g, "");
}

function getActiveProject() {
  return state.projects.find((project) => project.project_id === state.activeProjectId) || null;
}

function getActiveComponent() {
  return state.components.find((component) => component.component_id === state.activeComponentId) || null;
}

function formatDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) {
    return "Unknown time";
  }
  return date.toLocaleString();
}

function setComposerMessage(message, tone = "") {
  elements.composerMessage.textContent = message;
  elements.composerMessage.classList.remove("error", "success");
  if (tone) {
    elements.composerMessage.classList.add(tone);
  }
}

async function getErrorMessage(response, fallback) {
  try {
    const payload = await response.json();
    return payload?.message || fallback;
  } catch (error) {
    return fallback;
  }
}

async function fetchWithAuth(url, options = {}) {
  if (!ACCESS_TOKEN) {
    window.location.href = "/login";
    return null;
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${ACCESS_TOKEN}`,
    },
  });

  if (response.status === 401) {
    localStorage.removeItem("apm_token");
    localStorage.removeItem("apm_user");
    window.location.href = "/login";
    return null;
  }

  return response;
}

async function apiRequest(path, options = {}) {
  const response = await fetchWithAuth(`${API_BASE}${path}`, options);
  if (!response) {
    return null;
  }
  if (!response.ok) {
    const message = await getErrorMessage(response, `API request failed (${response.status})`);
    throw new Error(message);
  }
  if (response.status === 204) {
    return null;
  }
  const payload = await response.json();
  return payload.data;
}

function findComponentByMention(mention) {
  const normalizedMention = normalizeToken(mention);
  const strippedMention = stripToken(mention);

  return (
    state.components.find((component) => {
      const ref = normalizeToken(component.reference_key);
      const strippedRef = stripToken(component.reference_key);
      const strippedName = stripToken(component.name);
      return ref === normalizedMention || strippedRef === strippedMention || strippedName === strippedMention;
    }) || null
  );
}

function renderMessageText(target, textValue) {
  target.innerHTML = "";
  const text = String(textValue || "");

  if (!text) {
    return;
  }

  const mentionRegex = /@([A-Za-z0-9_]+)/g;
  let cursor = 0;
  let match = mentionRegex.exec(text);

  while (match) {
    const mentionStart = match.index;
    if (mentionStart > cursor) {
      target.append(document.createTextNode(text.slice(cursor, mentionStart)));
    }

    const mentionBody = match[1];
    const componentMatch = findComponentByMention(mentionBody);
    if (componentMatch) {
      const componentLink = document.createElement("button");
      componentLink.type = "button";
      componentLink.className = "component-link mention-component";
      componentLink.textContent = `@${mentionBody}`;
      componentLink.addEventListener("click", () => {
        void openComponentTimeline(componentMatch.component_id);
      });
      target.append(componentLink);
    } else {
      const taggedUser = state.users.find((user) => normalizeToken(user.username) === normalizeToken(mentionBody));
      const mentionSpan = document.createElement("span");
      mentionSpan.className = taggedUser ? "mention-user" : "";
      mentionSpan.textContent = `@${mentionBody}`;
      target.append(mentionSpan);
    }

    cursor = mentionStart + match[0].length;
    match = mentionRegex.exec(text);
  }

  if (cursor < text.length) {
    target.append(document.createTextNode(text.slice(cursor)));
  }
}

function isImageAttachment(url, messageType) {
  if (messageType === "photo") {
    return true;
  }
  return /\.(png|jpe?g|gif|webp|svg)$/i.test(String(url || ""));
}

function renderTimeline() {
  elements.timelineFeed.innerHTML = "";

  if (!state.timelineEntries.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No messages in this timeline yet.";
    elements.timelineFeed.append(empty);
    return;
  }

  state.timelineEntries.forEach((entry) => {
    const fragment = elements.timelineEntryTemplate.content.cloneNode(true);
    const entryElement = fragment.querySelector(".timeline-entry");
    const avatarElement = fragment.querySelector(".avatar");
    const authorElement = fragment.querySelector(".entry-author");
    const timeElement = fragment.querySelector(".entry-time");
    const typeElement = fragment.querySelector(".entry-type");
    const textElement = fragment.querySelector(".entry-text");
    const tagsElement = fragment.querySelector(".entry-tags");
    const componentLink = fragment.querySelector(".component-link");
    const attachmentLink = fragment.querySelector(".attachment-link");
    const photoPreview = fragment.querySelector(".photo-preview");

    entryElement.classList.add(`type-${entry.message_type}`);

    const author = entry.author || {
      user_id: null,
      username: "system",
      display_name: "System",
      avatar_color: "#475569",
    };
    const authorName = author.display_name || author.username || "System";
    avatarElement.textContent = authorName.slice(0, 1).toUpperCase();
    avatarElement.style.background = author.avatar_color || "#475569";
    authorElement.textContent = authorName;
    timeElement.textContent = formatDateTime(entry.created_at);
    typeElement.textContent = messageTypeLabels[entry.message_type] || entry.message_type;

    renderMessageText(textElement, entry.message_text);

    tagsElement.innerHTML = "";
    const taggedUsers = Array.isArray(entry.tagged_users) ? entry.tagged_users : [];
    taggedUsers.forEach((taggedUser) => {
      const tagChip = document.createElement("span");
      tagChip.className = "tag-chip";
      tagChip.textContent = `@${taggedUser.username}`;
      tagsElement.append(tagChip);
    });

    if (entry.referenced_component?.component_id) {
      componentLink.classList.remove("hidden");
      componentLink.textContent = `Open @${entry.referenced_component.reference_key}`;
      componentLink.addEventListener("click", () => {
        void openComponentTimeline(entry.referenced_component.component_id);
      });
    }

    if (entry.attachment_url) {
      attachmentLink.classList.remove("hidden");
      attachmentLink.href = entry.attachment_url;
      attachmentLink.textContent = "Open attachment";

      if (isImageAttachment(entry.attachment_url, entry.message_type)) {
        photoPreview.classList.remove("hidden");
        photoPreview.src = entry.attachment_url;
      }
    }

    elements.timelineFeed.append(fragment);
  });

  elements.timelineFeed.scrollTop = elements.timelineFeed.scrollHeight;
}

function renderNotifications() {
  elements.notificationsList.innerHTML = "";

  if (!state.notifications.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No notifications yet.";
    elements.notificationsList.append(empty);
    return;
  }

  state.notifications.forEach((notification) => {
    const card = document.createElement("article");
    card.className = `notification-item${notification.is_read ? "" : " unread"}`;
    card.tabIndex = 0;

    const text = document.createElement("p");
    text.className = "notification-text";
    text.textContent = notification.notification_text;

    const meta = document.createElement("p");
    meta.className = "notification-meta";
    meta.textContent = `${formatDateTime(notification.created_at)} | ${notification.message_type || "timeline"}`;

    card.append(text, meta);
    card.addEventListener("click", () => {
      void openNotification(notification);
    });
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        void openNotification(notification);
      }
    });

    elements.notificationsList.append(card);
  });
}

function renderUsers() {
  elements.currentUserSelect.innerHTML = "";

  state.users.forEach((user) => {
    const option = document.createElement("option");
    option.value = String(user.user_id);
    option.textContent = `${user.display_name} (@${user.username})`;
    elements.currentUserSelect.append(option);
  });

  if (state.currentUserId) {
    elements.currentUserSelect.value = String(state.currentUserId);
  }
}

function renderProjects() {
  elements.projectsList.innerHTML = "";

  state.projects.forEach((project) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `project-item${project.project_id === state.activeProjectId ? " active" : ""}`;
    button.innerHTML = `
      <span class="item-title">${project.name}</span>
      <span class="item-meta">${project.project_code} | ${project.components_count} components</span>
    `;
    button.addEventListener("click", () => {
      void openProject(project.project_id);
    });
    elements.projectsList.append(button);
  });
}

function renderTimelineScope() {
  elements.projectTimelineBtn.classList.toggle("active", state.activeComponentId === null);
  elements.componentsList.innerHTML = "";

  state.components.forEach((component) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `component-item${component.component_id === state.activeComponentId ? " active" : ""}`;
    button.innerHTML = `
      <span class="item-title">${component.name}</span>
      <span class="item-meta">@${component.reference_key} | ${statusLabels[component.status] || component.status}</span>
    `;
    button.addEventListener("click", () => {
      void openComponentTimeline(component.component_id);
    });
    elements.componentsList.append(button);
  });
}

function renderContextHeader() {
  const activeProject = getActiveProject();
  const activeComponent = getActiveComponent();

  if (!activeProject) {
    elements.contextKind.textContent = "Project Timeline";
    elements.contextTitle.textContent = "No project selected";
    elements.contextMeta.textContent = "";
    elements.componentStatusPanel.classList.add("hidden");
    return;
  }

  if (activeComponent) {
    elements.contextKind.textContent = "Component Timeline";
    elements.contextTitle.textContent = activeComponent.name;
    elements.contextMeta.textContent = `Project: ${activeProject.name} | Reference: @${activeComponent.reference_key}`;
    elements.componentStatusPanel.classList.remove("hidden");
    elements.componentStatusSelect.value = activeComponent.status;
  } else {
    elements.contextKind.textContent = "Project Timeline";
    elements.contextTitle.textContent = activeProject.name;
    elements.contextMeta.textContent = `All communication for ${activeProject.project_code}`;
    elements.componentStatusPanel.classList.add("hidden");
  }
}

async function loadHealth() {
  try {
    const response = await fetch("/api/health");
    if (!response.ok) {
      throw new Error("Health check failed");
    }
    const payload = await response.json();
    const dbState = payload.database || "unknown";

    elements.healthBadge.textContent = `API: ${payload.status} | DB: ${dbState}`;
    elements.healthBadge.classList.remove("ok", "degraded");
    elements.healthBadge.classList.add(payload.status === "ok" ? "ok" : "degraded");
  } catch (error) {
    elements.healthBadge.textContent = "Health check failed";
    elements.healthBadge.classList.remove("ok");
    elements.healthBadge.classList.add("degraded");
  }
}

async function loadProjectComponents() {
  if (!state.activeProjectId) {
    state.components = [];
    return;
  }

  state.components = await apiRequest(`/projects/${state.activeProjectId}/components`);
  const componentExists = state.components.some((component) => component.component_id === state.activeComponentId);
  if (!componentExists) {
    state.activeComponentId = null;
  }
}

async function loadTimeline() {
  if (!state.activeProjectId) {
    state.timelineEntries = [];
    renderTimeline();
    return;
  }

  const path = state.activeComponentId
    ? `/projects/${state.activeProjectId}/components/${state.activeComponentId}/timeline`
    : `/projects/${state.activeProjectId}/timeline`;

  state.timelineEntries = await apiRequest(path);
  renderTimeline();
}

async function loadNotifications() {
  if (!state.currentUserId) {
    state.notifications = [];
    renderNotifications();
    return;
  }

  state.notifications = await apiRequest(`/users/${state.currentUserId}/notifications`);
  renderNotifications();
}

async function openProject(projectId) {
  if (projectId === state.activeProjectId) {
    return;
  }

  state.activeProjectId = projectId;
  state.activeComponentId = null;

  try {
    await loadProjectComponents();
    renderProjects();
    renderTimelineScope();
    renderContextHeader();
    await Promise.all([loadTimeline(), loadNotifications()]);
  } catch (error) {
    setComposerMessage(error.message, "error");
  }
}

async function openComponentTimeline(componentId) {
  state.activeComponentId = componentId;

  try {
    renderTimelineScope();
    renderContextHeader();
    await loadTimeline();
  } catch (error) {
    setComposerMessage(error.message, "error");
  }
}

async function openNotification(notification) {
  if (!notification.project_id) {
    return;
  }

  state.activeProjectId = notification.project_id;
  state.activeComponentId = notification.component_id || null;

  try {
    await loadProjectComponents();
    renderProjects();
    renderTimelineScope();
    renderContextHeader();
    await loadTimeline();
  } catch (error) {
    setComposerMessage(error.message, "error");
  }
}

async function handleSendMessage(event) {
  event.preventDefault();
  if (!state.activeProjectId || !state.currentUserId) {
    setComposerMessage("Select a project and active user first.", "error");
    return;
  }

  const messageText = elements.messageText.value.trim();
  const attachmentUrl = elements.attachmentUrlInput.value.trim();
  const messageType = elements.messageTypeSelect.value;

  if (!messageText && !attachmentUrl) {
    setComposerMessage("Add message text or attachment URL.", "error");
    return;
  }

  try {
    const payload = {
      user_id: state.currentUserId,
      component_id: state.activeComponentId,
      message_text: messageText,
      attachment_url: attachmentUrl || null,
      message_type: messageType,
    };

    await apiRequest(`/projects/${state.activeProjectId}/timeline`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    elements.messageText.value = "";
    elements.attachmentUrlInput.value = "";
    elements.fileInput.value = "";
    elements.selectedFileName.textContent = "";
    setComposerMessage("Timeline update sent.", "success");

    await Promise.all([loadTimeline(), loadNotifications()]);
  } catch (error) {
    setComposerMessage(error.message, "error");
  }
}

async function handleUploadFile() {
  const selectedFile = elements.fileInput.files?.[0];
  if (!selectedFile) {
    setComposerMessage("Choose a file before upload.", "error");
    return;
  }

  const formData = new FormData();
  formData.append("file", selectedFile);

  try {
    const response = await fetchWithAuth(`${API_BASE}/uploads`, {
      method: "POST",
      body: formData,
    });
    if (!response) {
      return;
    }
    if (!response.ok) {
      const message = await getErrorMessage(response, "Upload failed");
      throw new Error(message);
    }

    const payload = await response.json();
    const uploadData = payload.data;
    elements.attachmentUrlInput.value = uploadData.attachment_url;
    if (elements.messageTypeSelect.value === "text") {
      elements.messageTypeSelect.value = uploadData.message_type_hint;
    }
    setComposerMessage(`Uploaded: ${uploadData.original_name}`, "success");
  } catch (error) {
    setComposerMessage(error.message, "error");
  }
}

async function handleStatusUpdate() {
  if (!state.activeProjectId || !state.activeComponentId || !state.currentUserId) {
    setComposerMessage("Open a component timeline to post system events.", "error");
    return;
  }

  const nextStatus = elements.componentStatusSelect.value;

  try {
    await apiRequest(`/projects/${state.activeProjectId}/components/${state.activeComponentId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: nextStatus,
        user_id: state.currentUserId,
      }),
    });

    setComposerMessage("System event posted for component status change.", "success");
    await loadProjectComponents();
    renderTimelineScope();
    renderContextHeader();
    await loadTimeline();
  } catch (error) {
    setComposerMessage(error.message, "error");
  }
}

async function handleMarkAllRead() {
  if (!state.currentUserId) {
    return;
  }

  try {
    await apiRequest(`/users/${state.currentUserId}/notifications/read-all`, {
      method: "PATCH",
    });
    setComposerMessage("All notifications marked as read.", "success");
    await loadNotifications();
  } catch (error) {
    setComposerMessage(error.message, "error");
  }
}

function bindEvents() {
  elements.projectTimelineBtn.addEventListener("click", () => {
    state.activeComponentId = null;
    renderTimelineScope();
    renderContextHeader();
    void loadTimeline();
  });

  elements.currentUserSelect.addEventListener("change", async (event) => {
    state.currentUserId = Number(event.target.value);
    await loadNotifications();
  });

  elements.composerForm.addEventListener("submit", (event) => {
    void handleSendMessage(event);
  });

  elements.chooseFileButton.addEventListener("click", () => {
    elements.fileInput.click();
  });

  elements.fileInput.addEventListener("change", () => {
    const selectedFile = elements.fileInput.files?.[0];
    elements.selectedFileName.textContent = selectedFile ? selectedFile.name : "";
  });

  elements.uploadFileButton.addEventListener("click", () => {
    void handleUploadFile();
  });

  elements.updateStatusButton.addEventListener("click", () => {
    void handleStatusUpdate();
  });

  elements.markReadButton.addEventListener("click", () => {
    void handleMarkAllRead();
  });
}

async function bootstrap() {
  bindEvents();
  await loadHealth();

  try {
    const [users, projects] = await Promise.all([apiRequest("/users"), apiRequest("/projects")]);
    state.users = users || [];
    state.projects = projects || [];

    if (!state.users.length || !state.projects.length) {
      setComposerMessage("Seed users/projects first to start collaboration timeline.", "error");
      renderUsers();
      renderProjects();
      renderTimelineScope();
      renderContextHeader();
      renderTimeline();
      renderNotifications();
      return;
    }

    state.currentUserId = state.users[0].user_id;
    state.activeProjectId = state.projects[0].project_id;

    renderUsers();
    renderProjects();
    await loadProjectComponents();
    renderTimelineScope();
    renderContextHeader();
    await Promise.all([loadTimeline(), loadNotifications()]);
  } catch (error) {
    setComposerMessage(error.message, "error");
  }
}

void bootstrap();
