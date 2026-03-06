export async function login(email: string, password: string) {
  const res = await fetch("http://localhost:8081/users/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  return res.json();
}
const BASE_URL = "http://localhost:8081";


export async function getTodos(userId: number) {
  const res = await fetch(`${BASE_URL}/todos/user/${userId}`);

  if (!res.ok) {
    throw new Error("Failed to fetch todos");
  }

  return res.json();
}
export async function createTodo(userId: number, title: string) {

  const res = await fetch(`http://localhost:8081/todos/user/${userId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title,
      completed: false
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to create todo")
  }

  return res.json();
}
