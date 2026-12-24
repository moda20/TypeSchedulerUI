import axios from "@/lib/httpUtils"
import type { HarnessInstallConfig, HarnessOption } from "@/models/mcp"

const mcpServiceTs = {
  getHarnessList(): Promise<Array<HarnessOption>> {
    return axios.get("/mcp/harnessList")
  },
  getHarnessConfig(name: string): Promise<HarnessInstallConfig> {
    return axios.get("/mcp/getInstall", {
      params: {
        name,
      },
    })
  },
}

export default mcpServiceTs
