"use strict";

console.log("Loading app.js");

const output = document.getElementById("output");
const chatHeader = document.getElementById("chatHeader");
const chatWindow = document.getElementById("chatWindow");
const inputArea = document.getElementById("inputArea");
const prompt = document.getElementById("prompt");

async function wakeUp() {
  try {
    await fetch("https://proxy-key-yquj.onrender.com");
  } catch (error) {
    console.log("didn't wake up");
  }
}

async function getKey() {
  try {
    const options = {
      headers: { "Content-Type": "application/json" },
      method: "POST",
    };

    const res = await fetch(
      "https://proxy-key-yquj.onrender.com/get-key",
      options,
    );

    if (!res.ok) {
      throw new Error("bad");
    }

    const { key } = await res.json();
    return key;
  } catch (error) {
    console.error("Didn't get the key", error);
  }
}

async function promptToAPI(url, options) {
  try {
    const res = await fetch(url, options);

    if (!res.ok) {
      throw new Error("didn't get data");
    }

    const data = await res.json();

    // Cloudflare AI responses can come back in different shapes.
    // This makes your app more durable.
    const response =
      data?.result?.response ||
      data?.response ||
      data?.result ||
      "No response returned.";

    return response;
  } catch (error) {
    console.error(error);
    return "Something went wrong while contacting the chatbot.";
  }
}

function render(response, isBot) {
  const p = document.createElement("p");

  if (isBot) {
    p.className =
      "max-w-[75%] mr-auto rounded-lg bg-gray-200 px-3 py-2 text-black";
  } else {
    p.className =
      "max-w-[75%] ml-auto rounded-lg bg-blue-600 px-3 py-2 text-white";
  }

  p.textContent = response;
  output.appendChild(p);
  output.scrollTop = output.scrollHeight;
}

async function loading() {
  render("Loading...", true);
  await wakeUp();
  output.textContent = "";
  render("How can I help you?", true);
}

async function main() {
  await loading();

  const messages = [
    {
      role: "system",
      content:
        "You are a sales rep trying to make sales on Clarinets, Saxophones, drums, guitars, trumpets, trombones, and french horns. You do not go off topic. You only talk about the products or information about what a product is. Never respond with more than 15 words, and never list every single product. Perhaps ask a question.",
    },
  ];

  try {
    inputArea.addEventListener("submit", async (e) => {
      e.preventDefault();

      const userMessage = prompt.value.trim();
      if (!userMessage) return;

      render(userMessage, false);

      const corsURL = "https://corsproxy.io/?url=";
      const workersEndpoint =
        "https://api.cloudflare.com/client/v4/accounts/83cf2c15a58cddcc9466f6057963dbf9/ai/run/@cf/meta/llama-3-8b-instruct";
      const url = corsURL + encodeURIComponent(workersEndpoint);

      const key = await getKey();
      if (!key) {
        render("Could not get API key.", true);
        return;
      }

      messages.push({ role: "user", content: userMessage });
      console.log(messages);

      const promptBody = {
        messages: messages,
      };

      const options = {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify(promptBody),
      };

      const response = await promptToAPI(url, options);

      messages.push({ role: "assistant", content: response });
      render(response, true);

      prompt.value = "";
    });

    let isOpen = true;

    if (chatHeader && chatWindow) {
      chatHeader.addEventListener("click", () => {
        isOpen = !isOpen;
        chatWindow.classList.toggle("hidden", !isOpen);
      });
    }
  } catch (error) {
    console.log(error);
  }
}

main();
