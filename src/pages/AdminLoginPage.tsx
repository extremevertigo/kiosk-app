import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { useAuthStore } from "../store/authStore";
import { EditableText } from "../components/EditableText";
import { useContentStore } from "../store/contentStore";

export const AdminLoginPage = () => {
  const login = useAuthStore((s) => s.login);
  const content = useContentStore((s) => s.content);
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const ok = login(password);

    if (!ok) {
      setError(content["admin.invalidPassword"] ?? "Invalid password");
      return;
    }

    navigate("/");
  };

  return (
    <Wrap>
      <Card onSubmit={onSubmit} aria-label="Admin login form">
        <EditableText id="admin.title" as="h1" />
        <label htmlFor="password">
          <EditableText id="admin.passwordLabel" as="span" />
        </label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error ? <Error>{error}</Error> : null}
        <Button type="submit">
          <EditableText id="admin.loginButton" as="span" />
        </Button>
      </Card>
    </Wrap>
  );
};

const Wrap = styled.main`
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 1rem;
`;

const Card = styled.form`
  width: min(100%, 420px);
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.lg};
  padding: 1.5rem;
`;

const Input = styled.input`
  width: 100%;
  margin-top: 1rem;
  margin-bottom: 1rem;
  padding: 0.9rem 1rem;
  border-radius: ${({ theme }) => theme.radius.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface2};
  color: ${({ theme }) => theme.colors.text};
`;

const Button = styled.button`
  width: 100%;
  border: none;
  border-radius: ${({ theme }) => theme.radius.md};
  padding: 0.95rem 1rem;
  background: ${({ theme }) => theme.colors.accent};
  color: #001018;
  font-weight: 700;
  cursor: pointer;
`;

const Error = styled.p`
  color: ${({ theme }) => theme.colors.danger};
`;