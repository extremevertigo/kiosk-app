import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import styled from "styled-components";
import { AnimatePresence, motion } from "motion/react";
import { useAuthStore } from "../store/authStore";
import { useContentStore } from "../store/contentStore";

const EDITING_ATTR = "data-inline-text-editing";
let activeEditors = 0;

const markEditing = () => {
  activeEditors += 1;
  document.documentElement.setAttribute(EDITING_ATTR, "true");
};

const unmarkEditing = () => {
  activeEditors = Math.max(0, activeEditors - 1);
  if (activeEditors === 0) {
    document.documentElement.removeAttribute(EDITING_ATTR);
  }
};

type EditableTextProps = {
  id: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  multiline?: boolean;
  className?: string;
};

export const EditableText = ({
  id,
  as = "p",
  multiline = false,
  className,
}: EditableTextProps) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const value = useContentStore((s) => s.content[id] ?? "");
  const updateContent = useContentStore((s) => s.updateContent);

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const reducedMotion = document.documentElement.getAttribute("data-a11y-motion") === "reduced";
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const originalValueRef = useRef(value);
  const singleClickTimerRef = useRef<number | null>(null);

  const getInteractiveParent = (node: HTMLDivElement) => {
    const parent = node.parentElement;
    if (parent instanceof HTMLAnchorElement || parent instanceof HTMLButtonElement) {
      return parent;
    }
    return null;
  };

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(
    () => () => {
      if (singleClickTimerRef.current !== null) {
        window.clearTimeout(singleClickTimerRef.current);
      }
    },
    []
  );

  useEffect(() => {
    if (!isEditing) return;
    markEditing();
    inputRef.current?.focus();
    return () => {
      unmarkEditing();
    };
  }, [isEditing]);

  useEffect(() => {
    if (!isEditing) return;
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const interactiveParent = getInteractiveParent(wrapper);
    if (!interactiveParent) return;

    const blockParentClick = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };

    interactiveParent.addEventListener("click", blockParentClick, true);
    return () => interactiveParent.removeEventListener("click", blockParentClick, true);
  }, [isEditing]);

  const startEdit = () => {
    if (singleClickTimerRef.current !== null) {
      window.clearTimeout(singleClickTimerRef.current);
      singleClickTimerRef.current = null;
    }
    originalValueRef.current = value;
    setDraft(value);
    setIsEditing(true);
  };

  const endEdit = () => {
    setIsEditing(false);
  };

  const blockParentInteractionWhileEditing = (event: MouseEvent<HTMLDivElement>) => {
    if (!isEditing) return;
    event.stopPropagation();
    const interactiveParent = getInteractiveParent(event.currentTarget);
    if (!interactiveParent) return;

    const target = event.target;
    if (
      target instanceof HTMLTextAreaElement ||
      target instanceof HTMLInputElement ||
      target instanceof HTMLSelectElement ||
      target instanceof HTMLOptionElement
    ) {
      event.stopPropagation();
      return;
    }

    event.preventDefault();
    event.stopPropagation();
  };

  const handleAdminClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    blockParentInteractionWhileEditing(event);
    if (event.defaultPrevented) return;

    if (!isAdmin || isEditing) return;

    const interactiveParent = getInteractiveParent(event.currentTarget);
    if (!interactiveParent) {
      return;
    }

    const target = event.target;
    if (target instanceof HTMLElement && target.closest("[data-edit-trigger='true']")) {
      event.preventDefault();
      event.stopPropagation();
      startEdit();
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    if (event.detail === 2) {
      if (singleClickTimerRef.current !== null) {
        window.clearTimeout(singleClickTimerRef.current);
        singleClickTimerRef.current = null;
      }
      startEdit();
      return;
    }

    if (singleClickTimerRef.current !== null) {
      window.clearTimeout(singleClickTimerRef.current);
    }

    singleClickTimerRef.current = window.setTimeout(() => {
      interactiveParent.click();
      singleClickTimerRef.current = null;
    }, 220);
  };

  const TextTag = as;

  return (
    <Wrapper
      ref={wrapperRef}
      className={className}
      $editable={isAdmin}
      onClickCapture={handleAdminClickCapture}
      onDoubleClick={(e) => {
        if (!isAdmin) return;
        e.preventDefault();
        e.stopPropagation();
        if (singleClickTimerRef.current !== null) {
          window.clearTimeout(singleClickTimerRef.current);
          singleClickTimerRef.current = null;
        }
        startEdit();
      }}
      aria-label={isAdmin ? `Editable block ${id}` : undefined}
    >
      <AnimatePresence mode="wait">
        {isEditing ? (
          <motion.div
            key="edit"
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={reducedMotion ? { duration: 0 } : undefined}
          >
            <Textarea
              ref={inputRef}
              rows={multiline ? 4 : 2}
              value={draft}
              onChange={(e) => {
                const next = e.target.value;
                setDraft(next);
                updateContent(id, next);
              }}
              onBlur={endEdit}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  const originalValue = originalValueRef.current;
                  setDraft(originalValue);
                  updateContent(id, originalValue);
                  setIsEditing(false);
                }

                if (!multiline && e.key === "Enter") {
                  e.preventDefault();
                  endEdit();
                }
              }}
              aria-label={`Edit ${id}`}
            />
          </motion.div>
        ) : (
          <motion.div
            key="view"
            initial={reducedMotion ? false : { opacity: 0.96 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0.96 }}
            transition={reducedMotion ? { duration: 0 } : undefined}
          >
            <TextTag>{value}</TextTag>
          </motion.div>
        )}
      </AnimatePresence>

      {isAdmin && !isEditing && (
        <EditButton
          data-edit-trigger="true"
          role="button"
          tabIndex={0}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            startEdit();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              e.stopPropagation();
              startEdit();
            }
          }}
          aria-label={`Edit ${id}`}
        >
          Edit
        </EditButton>
      )}
    </Wrapper>
  );
};

const Wrapper = styled.div<{ $editable: boolean }>`
  position: relative;
  border-radius: ${({ theme }) => theme.radius.sm};

  ${({ $editable, theme }) =>
    $editable
      ? `
    &:hover {
      background: rgba(56, 189, 248, 0.08);
      box-shadow: inset 0 0 0 1px ${theme.colors.accent};
    }
  `
      : ""}
`;

const EditButton = styled.span`
  position: absolute;
  top: -10px;
  right: -10px;
  border-radius: 999px;
  padding: 0.35rem 0.6rem;
  background: ${({ theme }) => theme.colors.accent};
  color: #001018;
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
`;

const Textarea = styled.textarea`
  width: 100%;
  min-height: 3rem;
  border: 2px solid ${({ theme }) => theme.colors.accent};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  padding: 0.75rem;
  resize: vertical;
`;
