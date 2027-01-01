import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'

interface CodeBlockProps {
  title: string
  label?: string
  code: string
  className?: string
}

export function CodeBlock({ title, label = 'shell', code, className }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    },
    [],
  )

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      if (timer.current !== null) window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        timer.current = null
        setCopied(false)
      }, 1800)
    } catch {
      // Clipboard access can be blocked in embedded or insecure contexts.
    }
  }

  return (
    <div className={['code-block', className].filter(Boolean).join(' ')}>
      <div className="code-block__bar">
        <span className="code-block__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="code-block__title">{title}</span>
        <span className="code-block__label">{label}</span>
        <button
          type="button"
          className="code-block__copy"
          onClick={copy}
          aria-label={copied ? 'Copied code to clipboard' : `Copy ${title}`}
        >
          {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="code-block__pre" tabIndex={0}>
        <code>{code}</code>
      </pre>
    </div>
  )
}
