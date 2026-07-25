const BASE_URL = "http://localhost:8081";

function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }
  return headers;
}

function handleAuthError(res: Response) {
  if (typeof window !== "undefined" && (res.status === 401 || res.status === 403)) {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    window.location.href = "/login";
  }
}

export async function signup(name: string, email: string, password: string) {
  const res = await fetch(`${BASE_URL}/users/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, email, password }),
  });

  if (!res.ok) {
    let msg = "Failed to register user";
    try {
      const data = await res.json();
      if (data.message) msg = data.message;
    } catch (e) {}
    throw new Error(msg);
  }

  return res.json();
}

export async function login(email: string, password: string) {
  const res = await fetch(`${BASE_URL}/users/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  return res.json();
}

export async function getUser(userId: number) {
  const res = await fetch(`${BASE_URL}/users/${userId}`, {
    headers: getAuthHeaders(),
  });
  handleAuthError(res);
  if (!res.ok) throw new Error("Failed to fetch user");
  return res.json();
}

export async function getUsers() {
  const res = await fetch(`${BASE_URL}/users`, {
    headers: getAuthHeaders(),
  });
  handleAuthError(res);
  if (!res.ok) throw new Error("Failed to fetch users");
  return res.json();
}

export async function updateUser(userId: number, data: any) {
  const res = await fetch(`${BASE_URL}/users/${userId}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  handleAuthError(res);

  if (!res.ok) {
    throw new Error("Failed to update profile");
  }

  return res.json();
}

export async function getUserProjects(userId: number) {
  const res = await fetch(`${BASE_URL}/projects/user/${userId}`, {
    headers: getAuthHeaders(),
  });
  handleAuthError(res);
  if (!res.ok) throw new Error("Failed to fetch user projects");
  return res.json();
}

export async function createProject(userId: number, name: string, description: string = "") {
  const res = await fetch(`${BASE_URL}/projects/user/${userId}`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ name, description }),
  });
  handleAuthError(res);
  if (!res.ok) throw new Error("Failed to create project");
  return res.json();
}

export async function getProjectMembers(projectId: number) {
  const res = await fetch(`${BASE_URL}/projects/${projectId}/members`, {
    headers: getAuthHeaders(),
  });
  handleAuthError(res);
  if (!res.ok) throw new Error("Failed to fetch project members");
  return res.json();
}

export async function addProjectMember(projectId: number, email: string, role: string = "MEMBER") {
  const res = await fetch(`${BASE_URL}/projects/${projectId}/members`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ email, role }),
  });
  handleAuthError(res);
  if (!res.ok) throw new Error("Failed to add project member");
  return res.json();
}

export async function getTodos(userId: number) {
  const res = await fetch(`${BASE_URL}/todos/user/${userId}`, {
    headers: getAuthHeaders(),
  });
  handleAuthError(res);

  if (!res.ok) {
    throw new Error("Failed to fetch todos");
  }

  return res.json();
}

export async function getTodosByProject(projectId: number) {
  const res = await fetch(`${BASE_URL}/todos/project/${projectId}`, {
    headers: getAuthHeaders(),
  });
  handleAuthError(res);

  if (!res.ok) {
    throw new Error("Failed to fetch project todos");
  }

  return res.json();
}

export async function createTodo(
  userId: number,
  title: string,
  description: string = "",
  projectId?: number,
  category: string = "Frontend",
  assignedToId?: number
) {
  const body = { title, description, category, status: "BACKLOG", completed: false };

  // Prefer project-scoped create so todos always attach to the active board
  let url: string;
  if (projectId) {
    url = `${BASE_URL}/todos/project/${projectId}?createdById=${userId}${
      assignedToId ? `&assignedToId=${assignedToId}` : ""
    }`;
  } else {
    url = `${BASE_URL}/todos/user/${userId}`;
  }

  const res = await fetch(url, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });
  handleAuthError(res);

  if (!res.ok) {
    let msg = "Failed to create task";
    try {
      const data = await res.json();
      if (data.message) msg = data.message;
    } catch (_) {
      try {
        const text = await res.text();
        if (text) msg = text;
      } catch (__) {}
    }
    throw new Error(msg);
  }

  return res.json();
}

export async function updateTodoStatus(todoId: number, status: string) {
  const res = await fetch(`${BASE_URL}/todos/${todoId}/status`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({ status }),
  });
  handleAuthError(res);

  if (!res.ok) {
    throw new Error("Failed to update todo status");
  }

  return res.json();
}

export async function updateTodo(todoId: number, data: any) {
  const res = await fetch(`${BASE_URL}/todos/${todoId}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  handleAuthError(res);

  if (!res.ok) {
    throw new Error("Failed to update task");
  }

  return res.json();
}

export async function deleteTodo(todoId: number) {
  const res = await fetch(`${BASE_URL}/todos/${todoId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  handleAuthError(res);

  if (!res.ok) {
    throw new Error("Failed to delete task");
  }

  return res.json();
}

export async function getMessages(teamId?: number) {
  const url = teamId ? `${BASE_URL}/messages?teamId=${teamId}` : `${BASE_URL}/messages`;
  const res = await fetch(url, {
    headers: getAuthHeaders(),
  });
  handleAuthError(res);
  if (!res.ok) throw new Error("Failed to fetch messages");
  return res.json();
}
