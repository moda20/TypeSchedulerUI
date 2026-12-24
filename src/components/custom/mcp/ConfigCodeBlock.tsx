import { useMemo, useState } from "react"
import { WrapText } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { detectConfigLanguage } from "@/utils/jsonUtils"
import { useHighlightedCode } from "@/hooks/use-highlighted-code"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block"
import "@/styles/code-block.css"
import { CopyButton } from "@/components/custom/general/CopyButton"

export interface ConfigCodeBlockProps {
  code: unknown
  language?: string
  title?: string
  maxHeightClass?: string
  defaultWrapped?: boolean
  className?: string
}

export function ConfigCodeBlock({
  code,
  language,
  title,
  maxHeightClass = "max-h-[min(32rem,60vh)]",
  defaultWrapped = false,
  className,
}: ConfigCodeBlockProps) {
  const [wrapped, setWrapped] = useState(defaultWrapped)

  const { text, language: resolvedLanguage } = useMemo(
    () => detectConfigLanguage(code, language),
    [code, language],
  )
  const lines = useHighlightedCode(text, resolvedLanguage)

  if (!text) {
    return (
      <p className="p-4 text-sm text-muted-foreground">
        No configuration content returned
      </p>
    )
  }

  return (
    <CodeBlock className={className}>
      <CodeBlockHeader className="pe-0">
        <CodeBlockTitle>{title}</CodeBlockTitle>
        <CodeBlockActions>
          <Badge variant="outline" className="shrink-0 border-border">
            {resolvedLanguage.toUpperCase()}
          </Badge>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Wrap lines"
            aria-pressed={wrapped}
            title={wrapped ? "Disable word wrap" : "Enable word wrap"}
            className={cn(
              "text-muted-foreground hover:text-foreground",
              wrapped && "text-foreground",
            )}
            onClick={() => setWrapped(prev => !prev)}
          >
            <WrapText />
          </Button>
          <CopyButton value={text} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent wrap={wrapped} lineNumbers className={maxHeightClass}>
        {lines.map((line, index) => (
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  )
}
