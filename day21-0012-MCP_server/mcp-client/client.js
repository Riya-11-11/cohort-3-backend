import { MCPAdapter } from "@langchain/mcp-adapters";

const adapter = new MCPAdapter({
  servers: {
    //local Server: adapter spawns it as a child process (stdio)
    calendar: {
      command: "node",
      args: ["./mcp-server/server.js"],
    },
    //Remote Server: Streamable HTTP is the default for a url
    docs: {
      url: "https://docs.langchain.com/mcp",
    },
  },
});

const tools = await adapter.listTools();
console.log("Available tools:", tools);

// const agent = createAgent({
//   model,
//   tools: [...tools],
// });
