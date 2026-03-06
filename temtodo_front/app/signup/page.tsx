"use client"

import { useState } from "react"
import Link from "next/link"

export default function SignupPage() {

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  async function signup(name: string, email: string, password: string) {
  const res = await fetch("http://localhost:8081/users", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ name, email, password })
  });

  if (!res.ok) {
    throw new Error("Failed to register user");
  }

  return res.json(); // this returns the created user
}
  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    const newUser = await signup(name, email, password);
    alert("User registered successfully");

    // Optionally, redirect to login page
    window.location.href = "/login";
  } catch (error) {
    console.error(error);
    alert("Signup failed. Please try again.");
  }
};

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white">

      <div className="w-[400px] bg-zinc-900 p-8 rounded-xl">

        <h1 className="text-2xl font-bold mb-6">Create Account</h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">

          <input
            className="p-3 rounded bg-zinc-800"
            placeholder="Name"
            value={name}
            onChange={(e)=>setName(e.target.value)}
          />

          <input
            className="p-3 rounded bg-zinc-800"
            placeholder="Email"
            value={email}
            onChange={(e)=>setEmail(e.target.value)}
          />

          <input
            type="password"
            className="p-3 rounded bg-zinc-800"
            placeholder="Password"
            value={password}
            onChange={(e)=>setPassword(e.target.value)}
          />

          <button className="bg-green-600 p-3 rounded">
            Sign Up
          </button>

        </form>

        <p className="mt-4 text-sm">
          Already have an account?{" "}
          <Link href="/login" className="text-green-400">
            Login
          </Link>
        </p>

      </div>

    </div>
  )
}