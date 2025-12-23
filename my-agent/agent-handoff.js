import 'dotenv/config';
import { z } from 'zod';
import { Agent, run, tool } from '@openai/agents';

// 1. Define the tool
const multiplyTool = tool({
  name: 'multiply_by_three',
  description: 'Multiplies a given number by 3',
  parameters: z.object({ number: z.number() }),
  execute: async ({ number }) => {
    const result = number * 3;
    console.log(`[Tool] Multiplied ${number} by 3 to get ${result}`);
    return result;
  },
});

// 2. Define the second agent (Rhyme Agent)
const rhymeAgent = new Agent({
  name: 'Rhyme Agent',
  instructions: 'You are a poet. You will receive a number. Your task is to simply output a single English word that rhymes with that number (e.g. if the number is 21, rhyme with twenty-one). Do not output the number itself, just the rhyming word.',
  model: 'gpt-4o',
  modelSettings: {
    temperature: 1.0,
  },
});

// 3. Define the first agent (Math Agent)
const mathAgent = new Agent({
  name: 'Math Agent',
  instructions: 'You are a math agent. First, pick a random number between 1 and 10. Then, use the tool to multiply that number by 3. Finally, hand off the resulting number (the product) to the Rhyme Agent. Tell the Rhyme Agent specifically which number to rhyme with.',
  tools: [multiplyTool],
  handoffs: [rhymeAgent],
});

// 4. Run the workflow
async function main() {
  console.log('Starting Agent Handoff Workflow...');
  const result = await run(mathAgent, 'Start the process.');

  console.log('\n--- Execution Trace ---');
  
  // Access generatedItems from state (handling potential access issues)
  let items = result.state?.generatedItems;
  if (!items) {
    try {
      const stateObj = JSON.parse(JSON.stringify(result.state));
      items = stateObj.generatedItems;
    } catch (e) {
      console.error('Error parsing state:', e);
    }
  }

  if (items && items.length > 0) {
    for (const item of items) {
      if (item.type === 'tool_call_item') {
        console.log(`[${item.agent.name}] Calling tool: ${item.rawItem.name}`);
      } else if (item.type === 'tool_call_output_item') {
        // Tool output can be an object or string
        let output = item.output;
        if (typeof output === 'object') output = JSON.stringify(output);
        console.log(`[${item.agent.name}] Tool output: ${output}`);
      } else if (item.type === 'handoff_call_item') {
        console.log(`[${item.agent.name}] Initiating handoff...`);
      } else if (item.type === 'handoff_output_item') {
        console.log(`[System] Handoff completed: ${item.sourceAgent.name} -> ${item.targetAgent.name}`);
      } else if (item.type === 'message_output_item') {
        console.log(`[${item.agent.name}] Message: ${item.rawItem.content[0].text}`);
      }
    }
  } else {
      console.log('No generated items found in state.');
      console.log('Full State:', JSON.stringify(result.state, null, 2));
  }

  console.log('\nFinal Output:', result.finalOutput);
}

main().catch(console.error);
