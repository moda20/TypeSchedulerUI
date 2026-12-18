import { useCallback, useState } from "react"
import { Check, Copy, GitBranchIcon } from "lucide-react"
import { Button, type ButtonProps } from "@/components/ui/button"
import { toast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import { ButtonWithTooltip } from "@/components/custom/general/ButtonWithTooltip"

const COPY_RESET_DELAY_MS = 2000

export interface CopyButtonProps
  extends Omit<ButtonProps, "onClick" | "children"> {
  value: string
  copiedTitle?: string
}

export function CopyButton({
  value,
  copiedTitle = "Copied",
  className,
  variant = "ghost",
  size = "icon",
  ...props
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), COPY_RESET_DELAY_MS)
    } catch {
      toast({
        title: "Failed to copy to clipboard",
        variant: "destructive",
        duration: 1000,
      })
    }
  }, [value])

  return (
    <div className="flex gap-2">
      <ButtonWithTooltip
        hideKeyboardShortcut={true}
        aria-label={copied ? "Copied to clipboard" : "Copy to clipboard"}
        title={copied ? copiedTitle : "Copy"}
        tooltipContent={
          copied ? "Copied to clipboard" : "Click to copy version"
        }
        tooltipContentClassName="text-foreground bg-background"
        variant={variant}
        size={size}
        className={cn(
          "text-muted-foreground hover:text-foreground",
          copied && "text-success hover:text-success",
          className,
        )}
        onClick={handleCopy}
        {...props}
      >
        {copied ? <Check /> : <Copy />}
        <span aria-live="polite" className="sr-only">
          {copied ? "Copied to clipboard" : ""}
        </span>
      </ButtonWithTooltip>
    </div>
  )
}
