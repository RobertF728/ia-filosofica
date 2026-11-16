// Substitua pela URL da porta 8000 do seu Codespaces (sem /docs no final)
// Exemplo: "https://cautious-space-goldfish-97j9p6rrx4r7fx4w-8000.app.github.dev"
const API_BASE_URL = "https://cautious-space-goldfish-97j9p6rrx4r7fx4w-8000.app.github.dev";

const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const chatMessages = document.getElementById("chat-messages");
const sendBtn = document.getElementById("send-btn");
const suggestionsBox = document.getElementById("suggestions");

let conversationHistory = [];

// Envia com Enter e quebra linha com Shift+Enter
userInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        chatForm.dispatchEvent(new Event("submit"));
    }
});

function usarSugestao(texto) {
    userInput.value = texto;
    chatForm.dispatchEvent(new Event("submit"));
}

// Converte negrito (**), itálico (*) e citações (>) da IA em HTML limpo
function formatarTexto(texto) {
    return texto
        .replace(/&/g, "&")
        .replace(/</g, "<")
        .replace(/>/g, ">")
        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*(.*?)\*/g, "<em>$1</em>")
        .replace(/^>\s*(.*)$/gm, "<blockquote>$1</blockquote>")
        .split("\n\n")
        .map(p => p.startsWith("<blockquote>") ? p : `<p>${p.replace(/\n/g, "<br>")}</p>`)
        .join("");
}

function adicionarMensagem(role, content) {
    const msgDiv = document.createElement("div");
    msgDiv.className = `message ${role}`;

    const bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.innerHTML = role === "user" ? `<p>${content}</p>` : formatarTexto(content);

    msgDiv.appendChild(bubble);
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return msgDiv;
}

chatForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const message = userInput.value.trim();
    if (!message) return;

    suggestionsBox.style.display = "none";
    adicionarMensagem("user", message);
    userInput.value = "";
    sendBtn.disabled = true;

    const loadingMsg = adicionarMensagem("assistant", "Refletindo sobre as obras...");

    try {
        const response = await fetch(`${API_BASE_URL}/api/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                message: message,
                history: conversationHistory
            })
        });

        const data = await response.json();
        loadingMsg.remove();

        if (!response.ok) {
            throw new Error(data.detail || "Erro ao consultar a IA.");
        }

        adicionarMensagem("assistant", data.reply);

        conversationHistory.push({ role: "user", content: message });
        conversationHistory.push({ role: "assistant", content: data.reply });

    } catch (error) {
        loadingMsg.remove();
        adicionarMensagem("assistant", `⚠️ Não foi possível conectar ao servidor: ${error.message}`);
    } finally {
        sendBtn.disabled = false;
        userInput.focus();
    }
});