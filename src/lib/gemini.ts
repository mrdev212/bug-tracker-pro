import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

const extractContent = (text: string, startChar: string, endChar: string) => {
  const start = text.indexOf(startChar);
  const end = text.lastIndexOf(endChar);
  return (start !== -1 && end !== -1) ? text.substring(start, end + 1) : text;
};

export const generateTestCases = async (featureName: string, featureDescription: string) => {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  const prompt = `Act as a Senior QA Engineer. Generate a JSON array of 5-7 comprehensive test cases for the following feature:
  Feature Name: "${featureName}"
  Description: "${featureDescription}"

  The JSON objects MUST include these exact keys:
  - "title": (string)
  - "steps": (string)
  - "expectedResult": (string)
  - "priority": (must be exactly "High", "Medium", or "Low")

  Return ONLY the JSON array. Do not include any introductory text.`;

  try {
    const result = await model.generateContent(prompt);
    const text = (await result.response).text();
    return JSON.parse(extractContent(text, '[', ']'));
  } catch (error) {
    console.error("AI Generation Error:", error);
    throw error;
  }
};

export const generateAutomationScript = async (testCase: any) => {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  const prompt = `Act as an Automation Engineer. Convert the following manual test case into a Playwright TypeScript automation script.
  Test Title: ${testCase.title}
  Steps: ${testCase.steps}
  Expected Result: ${testCase.expectedResult}

  Use best practices, page objects (imaginary), and clear assertions.
  Return ONLY the code block. No explanation.`;

  try {
    const result = await model.generateContent(prompt);
    const text = (await result.response).text();
    return text.replace(/```(typescript|javascript|code)?/g, '').replace(/```/g, '').trim();
  } catch (error) {
    console.error("Script Generation Error:", error);
    throw error;
  }
};
