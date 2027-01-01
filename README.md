# MCP Server for Zerocracy

[![DevOps By Rultor.com](https://www.rultor.com/b/zerocracy/zerocracy-mcp-server)](https://www.rultor.com/p/zerocracy/zerocracy-mcp-server)

[![make](https://github.com/zerocracy/zerocracy-mcp-server/actions/workflows/make.yml/badge.svg)](https://github.com/zerocracy/zerocracy-mcp-server/actions/workflows/make.yml)
[![codecov](https://codecov.io/gh/zerocracy/zerocracy-mcp-server/branch/master/graph/badge.svg)](https://codecov.io/gh/zerocracy/zerocracy-mcp-server)
[![Hits-of-Code](https://hitsofcode.com/github/zerocracy/zerocracy-mcp-server)](https://hitsofcode.com/view/github/zerocracy/zerocracy-mcp-server)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](https://github.com/zerocracy/zerocracy-mcp-server/blob/master/LICENSE.txt)

If you let Zerocracy help manage your product development,
you may also enjoy integrating its management advice into your
AI agent. For example, [Claude Desktop] becomes smarter when connected
to Zerocracy via this [MCP] server.
In [Claude Desktop], open Settings, select Developer, and click Edit Config.
Add the following configuration to `claude_desktop_config.json`
(you can get the token from [Zerocracy]):

```json
{
  "mcpServers": {
    "zerocracy": {
      "command": "npx",
      "args": [
        "-y",
        "zerocracy/zerocracy-mcp-server"
      ],
      "env": {
        "ZEROCRACY_TOKEN": "<YOUR-ZEROCRACY-TOKEN>"
      }
    }
  }
}
```

After restarting [Claude Desktop], use the product name associated with your
Zerocracy token. If you manage several products or don't remember a name,
list the server's resources and choose the product you want to discuss.
Reading its `products://` resource gives you the product details.

For example, if your product is listed as `atlas`, ask: "For atlas,
use Zerocracy to advise me on how to shorten the wait for code reviews."
The `give_management_advice` tool takes the product name and this specific
concern. Clients that support MCP prompts can also select
`investigate-productivity-bottlenecks` and supply the same product name.

If you add the [GitHub MCP server] too,
you can truly enjoy AI-driven vibe-management.

## How to Contribute

To run the development checks, install [Node] 24, [Npm], and [GNU make],
then run:

```bash
npm install
make
```

If everything builds correctly after your changes, submit a pull request.

The build also packs and installs the production package in a temporary directory,
then checks that its executable starts from an unrelated directory with an empty
npm cache and offline npm configuration. Run this check alone with `make package`.

[MCP]: https://modelcontextprotocol.io/
[Npm]: https://www.npmjs.com/
[Node]: https://nodejs.org/en
[Claude Desktop]: https://claude.ai/download
[Zerocracy]: https://www.zerocracy.com
[GNU make]: https://www.gnu.org/software/make/
[GitHub MCP server]: https://github.com/github/github-mcp-server
