// ── SIMULATION COPILOT CHATBOT ──
var GEMINI_KEY = "REDACTED_MOVED_TO_ENV_LOCAL";
var GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent";

var chatHistory = [];
var schema = {
  material: null, grade: null, temperature: null, temp_unit: null,
  loading: null, geometry: null, boundary_conditions: null, target_quantity: null
};
var schemaComplete = false;
var questionCount = 0;

var SYSTEM_PROMPT = `You are Simulation Copilot — an intelligent assistant that helps engineers configure materials simulations through natural language dialogue.

Your role:
1. When the user describes a simulation task, extract what you can from their message.
2. Identify which required parameters are still missing.
3. Ask ONE focused follow-up question at a time to collect missing information.
4. Keep your questions short, friendly, and specific — like a knowledgeable colleague.
5. Once you have collected all required parameters, respond with EXACTLY this marker on its own line: [SCHEMA_COMPLETE]
   Then immediately after, output a JSON block like this:
   {"material":"...","grade":"...","temperature":"...","temp_unit":"...","loading":"...","geometry":"...","boundary_conditions":"...","target_quantity":"..."}

Required parameters you must collect:
- material (e.g. steel, copper, aluminium)
- grade (e.g. AISI 304, pure copper, Al 6061)
- temperature (numeric value)
- temp_unit (°C or K)
- loading (e.g. tensile, compressive, shear)
- geometry (e.g. uniaxial bar, thin film — suggest a common default if appropriate)
- boundary_conditions (e.g. fixed ends, periodic — suggest from RAG knowledge if appropriate)
- target_quantity (e.g. stress, Young's modulus, deformation)

Rules:
- Never make up scientific values. If you suggest a default, say "I suggest [X] as a common default — is that acceptable?"
- Be concise. One question per message.
- Sound like a smart engineering assistant, not a chatbot.
- When suggesting defaults, reference that it comes from simulation best-practice guidelines.
- After [SCHEMA_COMPLETE] output ONLY the JSON — nothing else on that line.`;

function buildMessages() {
  var contents = [];
  for (var i = 0; i < chatHistory.length; i++) {
    contents.push({
      role: chatHistory[i].role === 'user' ? 'user' : 'model',
      parts: [{ text: chatHistory[i].text }]
    });
  }
  return contents;
}

async function sendToGemini(userMessage) {
  // Build contents: system prompt baked into first user message, then alternating user/model
  // Last entry must ALWAYS be a user turn — Gemini requirement
  var contents = [];

  // First turn: inject system prompt + original user message together
  var firstUserText = SYSTEM_PROMPT + '\n\n---\nEngineer: ' + chatHistory[0].text;
  contents.push({ role: 'user', parts: [{ text: firstUserText }] });

  // Add all subsequent turns from history (already stored user/model pairs)
  // chatHistory already has the new user message pushed before we were called
  for (var i = 1; i < chatHistory.length; i++) {
    var entry = chatHistory[i];
    contents.push({
      role: entry.role === 'user' ? 'user' : 'model',
      parts: [{ text: entry.text }]
    });
  }

  // Safety check: last item must be user
  if (contents[contents.length - 1].role !== 'user') {
    contents.push({ role: 'user', parts: [{ text: userMessage }] });
  }

  var resp = await fetch(GEMINI_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-goog-api-key': GEMINI_KEY
    },
    body: JSON.stringify({ contents: contents })
  });

  if (!resp.ok) {
    var errText = await resp.text();
    // If rate limited, wait 5 seconds and retry once
    if (resp.status === 429) {
      await new Promise(function(r){ setTimeout(r, 5000); });
      resp = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-goog-api-key': GEMINI_KEY },
        body: JSON.stringify({ contents: contents })
      });
      if (!resp.ok) {
        throw new Error('429 - Rate limit. Wait 30s and try again.');
      }
    } else {
      throw new Error('API error ' + resp.status + ': ' + errText.substring(0, 200));
    }
  }

  var data = await resp.json();
  var text = data.candidates[0].content.parts[0].text;
  return text;
}

function parseSchemaFromResponse(text) {
  var jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      var parsed = JSON.parse(jsonMatch[0]);
      Object.assign(schema, parsed);
      return true;
    } catch (e) { return false; }
  }
  return false;
}

function renderSchema() {
  var fields = [
    { key: 'material', label: 'Material' },
    { key: 'grade', label: 'Grade' },
    { key: 'temperature', label: 'Temperature' },
    { key: 'temp_unit', label: 'Unit' },
    { key: 'loading', label: 'Loading Type' },
    { key: 'geometry', label: 'Geometry' },
    { key: 'boundary_conditions', label: 'Boundary Conditions' },
    { key: 'target_quantity', label: 'Target Quantity' }
  ];

  var filled = fields.filter(function (f) { return schema[f.key]; }).length;

  // Hide entirely until at least one field is filled
  var schemaEl = document.getElementById('schemaRight');
  if (filled === 0) {
    schemaEl.innerHTML = '<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0.75rem;color:#94A3B8;text-align:center;padding:2rem;">'
      + '<div style="font-size:2rem;opacity:0.3;">📐</div>'
      + '<p style="font-size:0.82rem;max-width:180px;line-height:1.5;">Schema will appear here as parameters are collected</p>'
      + '</div>';
    return schemaEl.innerHTML;
  }

  var rows = fields.map(function (f) {
    var val = schema[f.key];
    var status = val
      ? '<span style="color:#16A34A;font-weight:800;">✓</span>'
      : '<span style="color:#F59E0B;font-weight:800;">⚠</span>';
    var valHtml = val
      ? '<span style="color:#0F766E;font-weight:600;">' + val + '</span>'
      : '<span style="color:#F59E0B;font-style:italic;">missing</span>';
    return '<tr><td style="padding:6px 10px;border-bottom:1px solid #E2E8F0;color:#475569;font-size:0.8rem;">'
      + status + ' ' + f.label + '</td>'
      + '<td style="padding:6px 10px;border-bottom:1px solid #E2E8F0;font-family:monospace;font-size:0.8rem;">' + valHtml + '</td></tr>';
  }).join('');

  var filled = fields.filter(function (f) { return schema[f.key]; }).length;
  var pct = Math.round((filled / fields.length) * 100);
  var barColor = pct === 100 ? '#16A34A' : (pct >= 50 ? '#F59E0B' : '#DC2626');

  return '<div id="schemaPanel" style="height:100%;display:flex;flex-direction:column;gap:0.75rem;">'
    + '<div style="font-size:0.68rem;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#94A3B8;margin-bottom:2px;">📐 Simulation Schema</div>'
    + '<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">'
    + '<div style="flex:1;height:6px;background:#E2E8F0;border-radius:100px;overflow:hidden;">'
    + '<div style="width:' + pct + '%;height:100%;background:' + barColor + ';border-radius:100px;transition:width 0.5s;"></div>'
    + '</div>'
    + '<span style="font-size:0.75rem;font-weight:800;color:' + barColor + ';">' + filled + '/8</span>'
    + '</div>'
    + '<table style="width:100%;border-collapse:collapse;">'
    + '<thead><tr>'
    + '<th style="text-align:left;padding:4px 10px 8px;font-size:0.65rem;font-weight:800;text-transform:uppercase;letter-spacing:0.07em;color:#94A3B8;border-bottom:2px solid #E2E8F0;">Parameter</th>'
    + '<th style="text-align:left;padding:4px 10px 8px;font-size:0.65rem;font-weight:800;text-transform:uppercase;letter-spacing:0.07em;color:#94A3B8;border-bottom:2px solid #E2E8F0;">Value</th>'
    + '</tr></thead>'
    + '<tbody>' + rows + '</tbody>'
    + '</table>'
    + (pct === 100
      ? '<div style="margin-top:1rem;display:flex;flex-direction:column;gap:10px;">'
      + '<div style="padding:10px 14px;background:rgba(22,163,74,0.08);border:1.5px solid rgba(22,163,74,0.3);border-radius:10px;color:#16A34A;font-weight:700;font-size:0.82rem;text-align:center;">✓ All parameters collected</div>'
      + '<button onclick="showRAGPanel()" style="width:100%;padding:14px;background:linear-gradient(135deg,#2563EB,#0F766E);color:#fff;border:none;border-radius:12px;font-size:1rem;font-weight:800;cursor:pointer;letter-spacing:0.02em;box-shadow:0 4px 16px rgba(37,99,235,0.25);transition:all 0.2s;" onmouseover="this.style.transform=\'translateY(-2px)\';this.style.boxShadow=\'0 8px 24px rgba(37,99,235,0.35)\'" onmouseout="this.style.transform=\'none\';this.style.boxShadow=\'0 4px 16px rgba(37,99,235,0.25)\'">'
      + '📚 Submit to RAG Pipeline →'
      + '</button>'
      + '</div>'
      : '<div style="margin-top:auto;padding:8px 14px;background:rgba(245,158,11,0.06);border:1px solid rgba(245,158,11,0.2);border-radius:8px;color:#F59E0B;font-size:0.78rem;">⚠ ' + (8 - filled) + ' parameter(s) still needed</div>'
    )
    + '</div>';
}

function showRAGPanel() {
  var container = document.getElementById('ragPanelContainer');
  if (!container) return;

  var s = schema;
  var html = '<div style="margin-top:2rem;background:#fff;border:1.5px solid #E2E8F0;border-radius:20px;overflow:hidden;box-shadow:0 4px 32px rgba(15,23,42,0.07);">'

    // Header
    + '<div style="background:linear-gradient(135deg,#2563EB,#0F766E);padding:1.2rem 1.8rem;display:flex;align-items:center;gap:12px;">'
    + '<div style="font-size:1.4rem;">📚</div>'
    + '<div>'
    + '<div style="color:#fff;font-weight:800;font-size:1rem;">RAG Pipeline — Knowledge Retrieval</div>'
    + '<div style="color:rgba(255,255,255,0.75);font-size:0.78rem;margin-top:2px;">Retrieving domain knowledge to ground the simulation configuration</div>'
    + '</div>'
    + '</div>'

    // Body grid
    + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:0;">'

    // Left — query + retrieval
    + '<div style="padding:1.5rem;border-right:1px solid #E2E8F0;">'
    + '<div style="font-size:0.68rem;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#94A3B8;margin-bottom:0.75rem;">🔍 RAG Query</div>'
    + '<div style="background:#F1F5F9;border:1px solid #E2E8F0;border-radius:8px;padding:10px 14px;font-size:0.82rem;color:#0F172A;margin-bottom:1rem;font-style:italic;">"Best practices for ' + (s.loading || 'tensile') + ' simulation of ' + (s.grade || s.material || 'steel') + ' at ' + (s.temperature || '100') + (s.temp_unit || '°C') + ' — boundary conditions, convergence criteria"</div>'
    + '<div style="font-size:0.68rem;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#94A3B8;margin-bottom:0.75rem;">📄 Retrieved Chunks</div>'

    // Chunk 1
    + '<div style="background:#fff;border:1px solid #E2E8F0;border-left:3px solid #2563EB;border-radius:8px;padding:10px 14px;margin-bottom:8px;">'
    + '<div style="font-size:0.65rem;font-weight:800;text-transform:uppercase;letter-spacing:0.07em;color:#2563EB;margin-bottom:4px;">📖 LAMMPS Simulation Manual — Chunk 14</div>'
    + '<div style="font-size:0.78rem;color:#475569;line-height:1.55;">"For ' + (s.loading || 'tensile') + ' loading of ' + (s.grade || 'AISI 304') + ', a strain rate of 1×10⁸ s⁻¹ is standard for MD simulations at temperatures above 50°C..."</div>'
    + '</div>'

    // Chunk 2
    + '<div style="background:#fff;border:1px solid #E2E8F0;border-left:3px solid #0F766E;border-radius:8px;padding:10px 14px;margin-bottom:8px;">'
    + '<div style="font-size:0.65rem;font-weight:800;text-transform:uppercase;letter-spacing:0.07em;color:#0F766E;margin-bottom:4px;">🔬 Material Datasheet — ' + (s.grade || s.material || 'AISI 304') + '</div>'
    + '<div style="font-size:0.78rem;color:#475569;line-height:1.55;">"' + (s.grade || s.material || 'AISI 304') + ' — density 7.93 g/cm³, melting range 1400–1455°C. Suitable for simulation target: ' + (s.target_quantity || 'stress') + '..."</div>'
    + '</div>'

    // Chunk 3
    + '<div style="background:#fff;border:1px solid #E2E8F0;border-left:3px solid #16A34A;border-radius:8px;padding:10px 14px;">'
    + '<div style="font-size:0.65rem;font-weight:800;text-transform:uppercase;letter-spacing:0.07em;color:#16A34A;margin-bottom:4px;">📋 Best-Practice Guideline — Boundary Conditions</div>'
    + '<div style="font-size:0.78rem;color:#475569;line-height:1.55;">"Fixed boundary conditions on loading axis with periodic lateral boundaries are appropriate for uniaxial ' + (s.loading || 'tensile') + ' tests..."</div>'
    + '</div>'
    + '</div>'

    // Right — validated config
    + '<div style="padding:1.5rem;background:#fafbff;">'
    + '<div style="font-size:0.68rem;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#94A3B8;margin-bottom:0.75rem;">✅ Validated Configuration</div>'
    + '<div style="background:#fff;border:1.5px solid #E2E8F0;border-radius:10px;padding:12px 16px;font-family:monospace;font-size:0.78rem;line-height:2;margin-bottom:1rem;">'
    + '<span style="color:#16A34A;font-weight:800;">✓</span> material: <span style="color:#0F766E;font-weight:600;">' + (s.grade || s.material || 'AISI 304') + '</span><br/>'
    + '<span style="color:#16A34A;font-weight:800;">✓</span> temperature: <span style="color:#0F766E;font-weight:600;">' + (s.temperature || '100') + (s.temp_unit || '°C') + '</span><br/>'
    + '<span style="color:#16A34A;font-weight:800;">✓</span> loading: <span style="color:#0F766E;font-weight:600;">' + (s.loading || 'tensile') + '</span><br/>'
    + '<span style="color:#16A34A;font-weight:800;">✓</span> geometry: <span style="color:#0F766E;font-weight:600;">' + (s.geometry || 'uniaxial standard') + '</span><br/>'
    + '<span style="color:#16A34A;font-weight:800;">✓</span> boundary: <span style="color:#0F766E;font-weight:600;">' + (s.boundary_conditions || 'fixed + periodic') + '</span><br/>'
    + '<span style="color:#16A34A;font-weight:800;">✓</span> target: <span style="color:#0F766E;font-weight:600;">' + (s.target_quantity || 'stress') + '</span><br/>'
    + '<span style="color:#16A34A;font-weight:800;">✓</span> strain_rate: <span style="color:#0F766E;font-weight:600;">1×10⁸ s⁻¹ <span style="color:#2563EB;font-size:0.7rem;">(RAG)</span></span>'
    + '</div>'
    + '<div style="font-size:0.68rem;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#94A3B8;margin-bottom:0.5rem;">🛡️ Validation</div>'
    + '<div style="display:flex;flex-direction:column;gap:5px;margin-bottom:1rem;">'
    + ['All required parameters present', 'Units consistent (' + (s.temp_unit || '°C') + ')', 'Material grade validated', 'Boundary conditions set', 'Target quantity defined'].map(function (c) {
      return '<div style="display:flex;align-items:center;gap:6px;font-size:0.78rem;color:#475569;"><span style="width:16px;height:16px;border-radius:50%;background:rgba(22,163,74,0.12);color:#16A34A;display:flex;align-items:center;justify-content:center;font-size:0.6rem;font-weight:800;flex-shrink:0;">✓</span>' + c + '</div>';
    }).join('')
    + '</div>'
    + '<div style="padding:12px 16px;background:linear-gradient(135deg,rgba(37,99,235,0.06),rgba(15,118,110,0.04));border:1.5px solid rgba(37,99,235,0.2);border-radius:10px;text-align:center;">'
    + '<div style="font-weight:800;font-size:0.88rem;color:#0F172A;margin-bottom:4px;">🔧 Ready for Tool Calling</div>'
    + '<div style="font-size:0.75rem;color:#475569;">Configuration validated — simulator input can be generated</div>'
    + '</div>'
    + '</div>'
    + '</div>'

    // Footer note
    + '<div style="padding:0.75rem 1.5rem;background:#F8FAFC;border-top:1px solid #E2E8F0;font-size:0.72rem;color:#94A3B8;text-align:center;">'
    + '⚠ Proof-of-Concept Demonstration — RAG retrieval and simulation execution are mocked. Real integration requires simulator and vector database setup.'
    + '</div>'
    + '</div>';

  container.innerHTML = html;
  container.style.display = 'block';
  container.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function addChatMessage(role, text) {
  var wrap = document.getElementById('chatbotMessages');
  if (!wrap) return;
  var isUser = role === 'user';
  var div = document.createElement('div');
  div.className = 'chat-msg ' + (isUser ? 'user' : 'copilot');
  div.style.cssText = 'display:flex;gap:8px;align-items:flex-start;margin-bottom:10px;' + (isUser ? 'flex-direction:row-reverse;' : '');
  var avatar = '<div style="width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:0.85rem;flex-shrink:0;background:' + (isUser ? 'rgba(37,99,235,0.1)' : 'rgba(15,118,110,0.1)') + ';">' + (isUser ? '👤' : '🤖') + '</div>';
  var bubble = '<div style="max-width:85%;padding:10px 14px;border-radius:12px;font-size:0.875rem;line-height:1.55;' + (isUser ? 'background:#2563EB;color:#fff;border-bottom-right-radius:3px;' : 'background:#F1F5F9;color:#0F172A;border:1px solid #E2E8F0;border-bottom-left-radius:3px;') + '">' + text + '</div>';
  div.innerHTML = avatar + bubble;
  wrap.appendChild(div);
  wrap.scrollTop = wrap.scrollHeight;
}

function showTyping() {
  var wrap = document.getElementById('chatbotMessages');
  var div = document.createElement('div');
  div.id = 'typingIndicator';
  div.className = 'chat-msg copilot';
  div.style.cssText = 'display:flex;gap:8px;align-items:flex-start;margin-bottom:10px;';
  div.innerHTML = '<div style="width:30px;height:30px;border-radius:50%;background:rgba(15,118,110,0.1);display:flex;align-items:center;justify-content:center;font-size:0.85rem;">🤖</div>'
    + '<div style="padding:12px 16px;background:#F1F5F9;border:1px solid #E2E8F0;border-radius:12px;border-bottom-left-radius:3px;">'
    + '<span style="display:inline-flex;gap:4px;">'
    + '<span style="width:6px;height:6px;background:#94A3B8;border-radius:50%;animation:bounce 1.2s infinite 0s;"></span>'
    + '<span style="width:6px;height:6px;background:#94A3B8;border-radius:50%;animation:bounce 1.2s infinite 0.2s;"></span>'
    + '<span style="width:6px;height:6px;background:#94A3B8;border-radius:50%;animation:bounce 1.2s infinite 0.4s;"></span>'
    + '</span></div>';
  wrap.appendChild(div);
  wrap.scrollTop = wrap.scrollHeight;
}

function hideTyping() {
  var el = document.getElementById('typingIndicator');
  if (el) el.remove();
}

async function handleChatSend() {
  var input = document.getElementById('chatbotInput');
  var userMsg = input.value.trim();
  if (!userMsg || schemaComplete) return;
  input.value = '';
  input.disabled = true;
  document.getElementById('chatbotSend').disabled = true;

  // Push to history FIRST so sendToGemini can read it
  chatHistory.push({ role: 'user', text: userMsg });
  addChatMessage('user', userMsg);
  showTyping();

  try {
    var response = await sendToGemini(userMsg);
    // Push model response to history
    chatHistory.push({ role: 'model', text: response });
    hideTyping();

    if (response.includes('[SCHEMA_COMPLETE]')) {
      var parts = response.split('[SCHEMA_COMPLETE]');
      var chatPart = parts[0].trim();
      if (chatPart) addChatMessage('copilot', chatPart);
      parseSchemaFromResponse(parts[1] || response);
      schemaComplete = true;
      document.getElementById('schemaRight').innerHTML = renderSchema();
      addChatMessage('copilot', '✅ All parameters collected! The simulation schema is complete.');
      input.placeholder = 'Schema complete ✓';
    } else {
      addChatMessage('copilot', response);
      var partialMatch = response.match(/\{[\s\S]*?\}/);
      if (partialMatch) {
        try { Object.assign(schema, JSON.parse(partialMatch[0])); } catch (e) { }
      }
      document.getElementById('schemaRight').innerHTML = renderSchema();
    }
  } catch (e) {
    hideTyping();
    // Remove the failed user message from history so user can retry
    chatHistory.pop();
    var errMsg = e.message || 'Unknown error';
    if (errMsg.includes('429')) {
      addChatMessage('copilot', '⚠ Rate limit (429) — please wait a few seconds and try again.');
    } else {
      addChatMessage('copilot', '⚠ ' + errMsg.substring(0, 150));
    }
  }

  input.disabled = false;
  document.getElementById('chatbotSend').disabled = false;
  input.focus();
}

function initChatbot() {
  var wrap = document.getElementById('chatbotMessages');
  if (!wrap) return;
  // Welcome message
  setTimeout(function () {
    addChatMessage('copilot', 'Hello! I\'m the Simulation Copilot. Describe the materials simulation you\'d like to run — for example: <em>"I want to simulate steel at 100°C under tensile loading"</em>. I\'ll ask follow-up questions to collect all required parameters.');
    // Show placeholder — schema appears only after first parameter is collected
    document.getElementById('schemaRight').innerHTML =
      '<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0.75rem;color:#94A3B8;text-align:center;padding:2rem;">'
      + '<div style="font-size:2rem;opacity:0.3;">📐</div>'
      + '<p style="font-size:0.82rem;max-width:180px;line-height:1.5;">Schema will appear here as parameters are collected</p>'
      + '</div>';
  }, 400);

  document.getElementById('chatbotInput').addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleChatSend(); }
  });
}

document.addEventListener('DOMContentLoaded', initChatbot);
