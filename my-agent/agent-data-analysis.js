import 'dotenv/config';
import { Agent, run, codeInterpreterTool } from '@openai/agents';

// 1. Data Generator Agent
const generatorAgent = new Agent({
  name: 'Data Generator',
  instructions: `
    You are a synthetic data generator.
    Generate a CSV dataset representing monthly sales data for a fictional tech company for the year 2024.
    Include columns: "Month", "Product", "Units_Sold", "Revenue".
    Generate exactly 12 rows (one for each month).
    Output ONLY the CSV data, no other text.
  `,
  model: 'gpt-4o',
});

// 2. Data Analyst Agent
const analystAgent = new Agent({
  name: 'Data Analyst',
  instructions: `
    You are a python data analyst.
    You will receive a CSV string.
    Write a Python script that:
    1. Imports pandas and io.
    2. Loads the CSV data from a string variable (embed the CSV data I give you directly into the script variable).
    3. Calculates the total annual revenue.
    4. Identifies the month with the highest revenue.
    5. Prints the results in a clear format.
    
    Output ONLY the Python code, ready to run. Do not use code blocks (markdown), just the code.
  `,
  model: 'gpt-4o',
});

// 3. Executor Agent
const executorAgent = new Agent({
  name: 'Code Executor',
  instructions: `
    You are a python execution environment.
    You have a tool 'code_interpreter' that can run Python code.
    You will receive Python code from the user.
    Execute that code using the tool and report the results (what was printed).
  `,
  model: 'gpt-4o',
  tools: [codeInterpreterTool()],
});

async function main() {
  console.log('--- Step 1: Generating Data ---');
  const genResult = await run(generatorAgent, 'Generate the sales data.');
  const csvData = genResult.finalOutput;
  console.log('Generated CSV Data (preview):');
  console.log(csvData.split('\n').slice(0, 3).join('\n') + '\n...');

  console.log('\n--- Step 2: Analyzing Data Structure & Writing Code ---');
  const analysisResult = await run(analystAgent, csvData);
  const pythonCode = analysisResult.finalOutput;
  console.log('Generated Python Code (preview):');
  console.log(pythonCode.substring(0, 150) + '...');

  console.log('\n--- Step 3: Executing Analysis ---');
  const execResult = await run(executorAgent, `Execute this python code:\n\n${pythonCode}`);
  
  console.log('\n--- Final Analysis Results ---');
  console.log(execResult.finalOutput);
}

main().catch(console.error);
