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

Then, restart [Claude Desktop] and ask it something along these lines:
"How is the development of my product progressing? Give me management advice."
If you add the [GitHub MCP server] too,
you can truly enjoy AI-driven vibe-management.

Requests to Zerocracy, including reading the response body, time out after
30,000 milliseconds. To change this limit, set `ZEROCRACY_TIMEOUT_MS` in the
server's environment to an integer from 1 to 2147483647 milliseconds.
A timed-out request returns a network error; subsequent requests can continue.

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
