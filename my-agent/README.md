# My Custom Agent

This project demonstrates how to use the `openai-agents-js` library to create custom agents.

## Setup

1.  **Install dependencies:**
    ```bash
    npm install
    ```

2.  **Configure Environment:**
    Create a `.env` file in the root of the workspace (or in this directory if running locally) with your OpenAI API key:
    ```
    OPENAI_API_KEY=your_api_key_here
    ```

## Running the Examples

### Hello World Agent
This agent is a simple assistant that writes a haiku.

```bash
node agent.js
```

### Agent with Custom Tool
This agent has a custom tool `get_weather` that returns a hardcoded weather report. The agent uses this tool to answer questions about the weather.

```bash
node agent-with-tool.js
```

### Agent Handoffs
This example demonstrates a workflow involving two agents:
1.  **Math Agent**: Picks a number and uses a tool to multiply it by 3.
2.  **Rhyme Agent**: Receives the result and returns a rhyme.

The script also prints a trace of the execution, showing tool calls and handoffs.

```bash
node agent-handoff.js
```

### Data Analysis with Code Interpreter
This example demonstrates a multi-agent workflow that uses the built-in **Code Interpreter** tool to analyze data.
1.  **Data Generator Agent**: Generates a synthetic CSV dataset (monthly sales data).
2.  **Data Analyst Agent**: Receives the CSV and writes a Python script to analyze it (e.g., calculate total revenue).
3.  **Code Executor Agent**: Uses the `codeInterpreterTool` to execute the generated Python code and reports the results.

```bash
node agent-data-analysis.js
```

## Structure

- `agent.js`: Basic agent setup.
- `agent-with-tool.js`: Agent with a custom tool definition using Zod for schema validation.
- `agent-handoff.js`: Multi-agent workflow demonstrating handoffs and custom execution tracing.
- `agent-data-analysis.js`: Example using the built-in Code Interpreter tool for data analysis.

## Configuring Agents

You can configure the model and its settings (like temperature) when creating an agent:

```js
const agent = new Agent({
  name: 'My Agent',
  instructions: '...',
  model: 'gpt-4o', // Specify the model
  modelSettings: {
    temperature: 1.0, // Control creativity (0.0 to 1.0+)
  },
});
```

See `agent-handoff.js` for a working example where the Rhyme Agent uses a higher temperature.

## Troubleshooting

### "Tracing: server error 503"
You may see a message like `[non-fatal] Tracing: server error 503, retrying.` in the console. This occurs because the SDK attempts to send tracing telemetry to a default endpoint (usually a local OTLP collector) that is not running. This error is non-fatal and does not affect the agent's functionality.
