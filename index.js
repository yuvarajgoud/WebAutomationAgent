import { chromium } from "playwright"  // import chromium
import "dotenv/config"
import {OpenAI} from "openai";

 const client = new OpenAI({
      apiKey: process.env.GOOGLE_API_KEY,
      baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
  });

const getCoordsFromLLM = async(base64Image) => {

  const SYSTEM_PROMPT = ` You are a Browser Automation Agent. When given an web page screenshot with dimensions 1280 * 720 and target label, respond ONLY with valid JSON:
                          Respond ONLY with:
                          {"x": <centerX>, "y": <centerY>}
                          If not found respond: {"error":"not found"}`

  const response = await client.chat.completions.create({
    model:"gemini-2.5-flash",
    messages:[
        {"role": "system", "content": SYSTEM_PROMPT},
        {
            "role": "user",
            "content": [
              { "type" :"text", "text" : " Find the \"Discuss\" button. Return pure JSON only. "},
              {
                "type": "image_url",
                "image_url": { "url": `data:image/png;base64,${base64Image}` }
              }
            ]
        }
    ]
  })

  console.log(response.choices[0].message);
  console.log(response.choices[0].message.content);

  return JSON.parse(response.choices[0].message.content); 
}

const init = async () => {
  // launch browser (set headless: false if you want to see it)
 const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1 
  });
  const page = await context.newPage();

  // open a URL
  const originalUrl = 'https://leetcode.com/yuvarajgoud'
  await page.goto(originalUrl);

  await page.waitForTimeout(5000);

  // take screenshot
  const screenshot = await page.screenshot({ path: 'page.png' });
  const base64Image = screenshot.toString('base64');  // send to LLM

  for (let i=0; i<3; i++) {
    const coords = { x: 369, y: 35 }
    console.log(coords);
    await page.mouse.click(coords.x, coords.y);
    await page.waitForTimeout(1000);

    // check if something happened
    if (await page.url() !== originalUrl) break;
  }
  await page.waitForTimeout(4000);
  await browser.close()
}

init()

//{"x": 327, "y": 36, "width": 63, "height": 28}


