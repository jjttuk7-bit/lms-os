import { useEffect, useRef } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import '@xterm/xterm/css/xterm.css'

interface AgentTerminalProps {
  sandboxId?: string
  onReady?: (term: Terminal) => void
}

export function AgentTerminal({ sandboxId, onReady }: AgentTerminalProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const termRef = useRef<Terminal | null>(null)
  const fitRef = useRef<FitAddon | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const term = new Terminal({
      theme: {
        background: '#0a0a0f',
        foreground: '#e2e8f0',
        cursor: '#60a5fa',
        selectionBackground: '#2563eb40',
        black: '#1e1e2e',
        brightBlack: '#45475a',
        red: '#f38ba8',
        brightRed: '#f38ba8',
        green: '#a6e3a1',
        brightGreen: '#a6e3a1',
        yellow: '#f9e2af',
        brightYellow: '#f9e2af',
        blue: '#89b4fa',
        brightBlue: '#89b4fa',
        magenta: '#cba6f7',
        brightMagenta: '#cba6f7',
        cyan: '#89dceb',
        brightCyan: '#89dceb',
        white: '#cdd6f4',
        brightWhite: '#ffffff',
      },
      fontFamily: '"Cascadia Code", "JetBrains Mono", "Fira Code", Consolas, monospace',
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
      term.writeln('\x1b[32m● 컨테이너 연결 중...\x1b[0m')
      term.writeln(`\x1b[90m  sandbox: ${sandboxId}\x1b[0m`)
    } else {
      term.writeln('\x1b[33m● Mock 터미널 모드\x1b[0m')
      term.writeln('\x1b[90m  E2B 샌드박스 연결 전 미리보기입니다.\x1b[0m')
      term.writeln('')
      term.writeln('\x1b[90m─────────────────────────────────────────\x1b[0m')
      term.writeln('\x1b[1m\x1b[94m  Claude Code\x1b[0m\x1b[90m  v1.x  |  LMS OS Workspace\x1b[0m')
      term.writeln('\x1b[90m─────────────────────────────────────────\x1b[0m')
      term.writeln('')
      term.write('\x1b[36m$\x1b[0m ')
    }

    onReady?.(term)

    const observer = new ResizeObserver(() => fit.fit())
    observer.observe(containerRef.current)

    return () => {
      observer.disconnect()
      term.dispose()
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="w-full h-full rounded-md overflow-hidden"
      style={{ background: '#0a0a0f' }}
    />
  )
}
