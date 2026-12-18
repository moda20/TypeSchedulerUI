import BasicPage from "@/components/custom/BasicPage"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ComboBox } from "@/components/ui/combo-box"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { FileJson, Info, Plug, RefreshCw } from "lucide-react"
import Spinner from "@/components/custom/LoadingOverlay"
import { EmptyState } from "@/components/custom/general/EmptyState"
import { CopyButton } from "@/components/custom/general/CopyButton"
import { ConfigCodeBlock } from "@/components/custom/mcp/ConfigCodeBlock"
import type { HarnessOption } from "@/models/mcp"
import { useQuery } from "@tanstack/react-query"
import mcpService from "@/services/mcpService"
import { useState } from "react"

const EMPTY_HARNESS_LIST: Array<HarnessOption> = []

export default function MCPPage() {
  const [selectedHarness, setSelectedHarness] = useState<HarnessOption | null>(
    null,
  )

  const { data: harnesses, isLoading: isListLoading } = useQuery({
    queryKey: ["harnessList"],
    queryFn: mcpService.getHarnessList,
    placeholderData: EMPTY_HARNESS_LIST,
  })

  const {
    data: harnessConfig,
    isLoading: isConfigLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["harnessConfig", selectedHarness?.value],
    queryFn: () => mcpService.getHarnessConfig(selectedHarness!.value),
    enabled: !!selectedHarness,
  })

  const onHarnessChange = (value?: string | Array<string>) => {
    if (typeof value !== "string" || !value) {
      setSelectedHarness(null)
      return
    }
    setSelectedHarness(
      harnesses?.find(item => item.value === value) ?? { label: value, value },
    )
  }

  return (
    <BasicPage title={"MCP"} description={"Install and manage MCPs"}>
      <Card className="border-0 shadow-sm ">
        <CardHeader className="flex flex-row flex-wrap gap-4 items-center space-y-0 p-0 pb-4">
          <div className="flex min-w-0 flex-col gap-1.5">
            <CardTitle className="text-xl">Harness configuration</CardTitle>
            <CardDescription>
              Select the harness you use and to get the configuration shape and
              setup steps
            </CardDescription>
          </div>
          <ComboBox
            itemList={harnesses ?? EMPTY_HARNESS_LIST}
            selectedItemValue={selectedHarness?.value}
            onChange={onHarnessChange}
            inputFieldsText="Select harness"
            searchFieldPlaceholder="Search harnesses..."
            noFieldsFoundText="No harness found"
            className="w-[240px]"
            triggerClassName="w-[220px] capitalize"
          />
        </CardHeader>
        <CardContent className="p-0 pt-0">
          <Spinner isLoading={isListLoading || isConfigLoading}>
            <div className="flex flex-col gap-4">
              {error ? (
                <Alert variant="destructive">
                  <Info className="h-4 w-4" />
                  <AlertTitle>
                    Failed to load the config for {selectedHarness?.label}
                  </AlertTitle>
                  <AlertDescription>
                    {typeof error.message === "string" && error.message
                      ? error.message
                      : "The server did not return an install config for this harness."}
                    <div className="mt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => refetch()}
                      >
                        <RefreshCw />
                        Retry
                      </Button>
                    </div>
                  </AlertDescription>
                </Alert>
              ) : harnessConfig ? (
                <div className="flex-col flex gap-2">
                  <Alert className="border-border">
                    <Info className="h-4 w-4" />
                    <AlertTitle>
                      Paste this into your harness config file
                    </AlertTitle>
                    <AlertDescription>
                      The config only uses the known defaults and might not be
                      exact. It is also easier to give it to your agent and ask
                      them to install it as well.
                    </AlertDescription>
                  </Alert>
                  <div className="flex flex-col gap-1.5">
                    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-lg bg-muted/30 py-2">
                      <span className="text-sm font-medium text-muted-foreground">
                        Standard config file location:
                      </span>
                      <span
                        className="min-w-0 truncate font-mono text-sm"
                        title={harnessConfig.configPath}
                      >
                        {harnessConfig.configPath}
                      </span>
                      <CopyButton value={harnessConfig.configPath} />
                    </div>
                  </div>
                  <ConfigCodeBlock
                    code={harnessConfig.jsonMCP}
                    title={`${selectedHarness?.label ?? "Harness"} MCP config:`}
                  />
                </div>
              ) : (
                <></>
              )}
            </div>
          </Spinner>
        </CardContent>
      </Card>
    </BasicPage>
  )
}
