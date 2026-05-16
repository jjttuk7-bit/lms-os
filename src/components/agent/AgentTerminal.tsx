import { useEffect, useRef, useCallback } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import '@xterm/xterm/css/xterm.css'

interface AgentTerminalProps {
  sandboxId?: string
  onReady?: (write: (text: string) => void, writeln: (text: string) => void) => void
}

const THEME = {
  background: '#0a0a0f',
  foreground: '#e2e8f0',
  cursor: '#60a5fa',
  selectionBackground: '#2563eb40',
  black: '#1e1e2e', brightBlack: '#45475a',
  red: '#f38ba8',   brightRed: '#f38ba8',
  green: '#a6e3a1', brightGreen: '#a6e3a1',
  yellow: '#f9e2af', brightYellow: '#f9e2af',
  blue: '#89b4fa',  brightBlue: '#89b4fa',
  magenta: '#cba6f7', brightMagenta: '#cba6f7',
  cyan: '#89dceb',  brightCyan: '#89dceb',
  white: '#cdd6f4', brightWhite: '#ffffff',
}

export function AgentTerminal({ sandboxId, onReady }: AgentTerminalProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const termRef = useRef<Terminal | null>(null)
  const fitRef = useRef<FitAddon | null>(null)
  const inputBufRef = useRef('')

  const execCommand = useCallback(async (cmd: string) => {
    if (!sandboxId || !termRef.current) return
    const term = termRef.current
    term.write('\r\n')

    const res = await fetch('/api/sandbox/exec', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sandboxId, command: cmd }),
    })

    if (!res.body) return
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buf = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buf += decoder.decode(value, { stream: true })
      const lines = buf.split('\n')
      buf = lines.pop() ?? ''
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        try {
          const { type, data } = JSON.parse(line.slice(6))
          if (type === 'stdout') term.write(data + '\r\n')
          else if (type === 'stderr') term.write(`\x1b[31m${data}\x1b[0m\r\n`)
        } catch { /* ignore parse errors */ }
      }
    }

    term.write('\x1b[36m$\x1b[0m ')
  }, [sandboxId])

  useEffect(() => {
    if (!containerRef.current) return

    const term = new Terminal({
      theme: THEME,
      fontFamily: '"Cascadia Code", "JetBrains Mono", Consolas, monospace',
      fontSize: 13,
      lineHeight: 1.5,
      cursorBlink: true,
      scrollback: 5000,
    })
    const fit = new FitAddon()
    term.loadAddon(fit)
    term.open(containerRef.current)
    fit.fit()
    termRef.current = term
    fitRef.current = fit

    if (sandboxId) {
      term.writeln('\x1b[32m● E2B 샌드박스 연결됨\x1b[0m')
      term.writeln(`\x1b[90m  sandbox: ${sandboxId}\x1b[0m`)
      term.writeln('')
      term.write('\x1b[36m$\x1b[0m ')

      // 키보드 입력 처리
      term.onKey(({ key, domEvent }) => {
        const code = domEvent.keyCode
        if (code === 13) {
          // Enter
          const cmd = inputBufRef.current.trim()
          inputBufRef.current = ''
          if (cmd) execCommand(cmd)
          else { term.write('\r\n\x1b[36m$\x1b[0m ') }
        } else if (code === 8) {
          // Backspace
          if (inputBufRef.current.length > 0) {
            inputBufRef.current = inputBufRef.current.slice(0, -1)
            term.write('\b \b')
          }
        } else if (!domEvent.ctrlKey && !domEvent.altKey && key) {
          inputBufRef.current += key
          term.write(key)
        }
      })
    } else {
      term.writeln('\x1b[33m● Mock 터미널 모드\x1b[0m')
      term.writeln('\x1b[90m  워크스페이스를 시작하면 실제 E2B 샌드박스에 연결됩니다.\x1b[0m')
      term.writeln('')
      term.write('\x1b[36m$\x1b[0m ')
    }

    onReady?.(
      (text) => term.write(text),
      (text) => term.writeln(text),
    )

    const observer = new ResizeObserver(() => fit.fit())
    observer.observe(containerRef.current!)
    return () => { observer.disconnect(); term.dispose() }
  }, [sandboxId])

  return (
    <div
      ref={containerRef}
      className="w-full h-full rounded-md overflow-hidden"
      style={{ background: '#0a0a0f' }}
    />
  )
}
