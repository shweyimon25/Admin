import { useEffect, useRef } from "react"
import { EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Placeholder from "@tiptap/extension-placeholder"
import Underline from "@tiptap/extension-underline"
import Link from "@tiptap/extension-link"
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  Link2,
  Undo2,
  Redo2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type RichTextEditorProps = {
  value?: string
  onChange: (html: string) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  /** Remount key when editing a different record. */
  editorKey?: string | number
  height?: number
}

function normalizeEditorHtml(html?: string | null) {
  if (html == null || html.trim() === "") return ""
  return html
}

function ToolbarButton({
  onClick,
  active,
  disabled,
  label,
  children,
}: {
  onClick: () => void
  active?: boolean
  disabled?: boolean
  label: string
  children: React.ReactNode
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn("h-8 w-8", active && "bg-accent text-accent-foreground")}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
    >
      {children}
    </Button>
  )
}

export function RichTextEditor({
  value = "",
  onChange,
  placeholder,
  disabled,
  className,
  editorKey,
  height = 160,
}: RichTextEditorProps) {
  const onChangeRef = useRef(onChange)
  const lastEmittedRef = useRef(normalizeEditorHtml(value))

  onChangeRef.current = onChange

  const editor = useEditor(
    {
      immediatelyRender: false,
      extensions: [
        StarterKit.configure({
          heading: false,
          codeBlock: false,
          blockquote: false,
          horizontalRule: false,
        }),
        Underline,
        Link.configure({
          openOnClick: false,
          HTMLAttributes: {
            class: "text-primary underline",
          },
        }),
        Placeholder.configure({
          placeholder: placeholder ?? "Write something...",
        }),
      ],
      content: normalizeEditorHtml(value) || "",
      editable: !disabled,
      editorProps: {
        attributes: {
          class: cn(
            "rich-text-editor-content focus:outline-none px-3 py-2 text-sm",
            "min-h-[120px]"
          ),
          style: `min-height: ${height}px`,
        },
      },
      onUpdate: ({ editor: current }) => {
        const html = current.getHTML()
        lastEmittedRef.current = html
        onChangeRef.current(html)
      },
    },
    [editorKey]
  )

  // Keep TipTap in sync when form reset / external value changes (edit bind).
  useEffect(() => {
    if (!editor) return

    const next = normalizeEditorHtml(value)
    if (next === lastEmittedRef.current) return

    const current = editor.getHTML()
    const currentNormalized = isEmptyHtml(current) ? "" : current
    const nextNormalized = isEmptyHtml(next) ? "" : next

    if (currentNormalized === nextNormalized) {
      lastEmittedRef.current = current
      return
    }

    editor.commands.setContent(next || "", { emitUpdate: false })
    lastEmittedRef.current = editor.getHTML()
  }, [editor, value])

  useEffect(() => {
    if (!editor) return
    editor.setEditable(!disabled)
  }, [editor, disabled])

  const setLink = () => {
    if (!editor) return
    const previous = editor.getAttributes("link").href as string | undefined
    const url = window.prompt("Enter URL", previous ?? "https://")
    if (url === null) return
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run()
      return
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run()
  }

  return (
    <div
      className={cn(
        "rich-text-editor overflow-hidden rounded-md border border-input bg-background",
        disabled && "opacity-60",
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-0.5 border-b border-input bg-muted/40 px-1 py-1">
        <ToolbarButton
          label="Bold"
          disabled={disabled || !editor}
          active={editor?.isActive("bold")}
          onClick={() => editor?.chain().focus().toggleBold().run()}
        >
          <Bold className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Italic"
          disabled={disabled || !editor}
          active={editor?.isActive("italic")}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
        >
          <Italic className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Underline"
          disabled={disabled || !editor}
          active={editor?.isActive("underline")}
          onClick={() => editor?.chain().focus().toggleUnderline().run()}
        >
          <UnderlineIcon className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Bullet list"
          disabled={disabled || !editor}
          active={editor?.isActive("bulletList")}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
        >
          <List className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Numbered list"
          disabled={disabled || !editor}
          active={editor?.isActive("orderedList")}
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Link"
          disabled={disabled || !editor}
          active={editor?.isActive("link")}
          onClick={setLink}
        >
          <Link2 className="h-4 w-4" />
        </ToolbarButton>
        <div className="mx-1 h-5 w-px bg-border" />
        <ToolbarButton
          label="Undo"
          disabled={disabled || !editor}
          onClick={() => editor?.chain().focus().undo().run()}
        >
          <Undo2 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Redo"
          disabled={disabled || !editor}
          onClick={() => editor?.chain().focus().redo().run()}
        >
          <Redo2 className="h-4 w-4" />
        </ToolbarButton>
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}

export function isEmptyHtml(html?: string | null) {
  if (html == null) return true
  const text = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
  return text.length === 0
}

export function HtmlContent({
  html,
  className,
}: {
  html?: string | null
  className?: string
}) {
  if (isEmptyHtml(html)) {
    return <span className="text-muted-foreground">—</span>
  }

  return (
    <div
      className={cn("rich-text-content break-words text-sm", className)}
      dangerouslySetInnerHTML={{ __html: html ?? "" }}
    />
  )
}
