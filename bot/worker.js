const SHEET_ID = "1F54MQoTr2uTQOJYCXsZ4WOzKNyrsfOvr7yaq6Dzk-ys"
const SHEET_GID = "15320202"
const EMAIL_RE = /[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}/g
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (request.method !== "POST" || url.pathname !== "/telegram") {
      return new Response("ok")
    }
    if (request.headers.get("X-Telegram-Bot-Api-Secret-Token") !== env.WEBHOOK_SECRET) {
      return new Response("unauthorized", { status: 401 })
    }
    const update = await request.json()
    const message = update.message
    if (!message) return new Response("ok")
    try {
      await handle(env, message)
    } catch (error) {
      const chat = message.chat && message.chat.id
      if (chat) {
        await send(env, chat, "Не смог записать email, попробуйте ещё раз.")
      }
    }
    return new Response("ok")
  },
}

async function handle(env, message) {
  const chatId = message.chat.id
  const text = message.text || ""
  const emails = []
  for (const found of text.match(EMAIL_RE) || []) {
    if (!emails.some((item) => item.toLowerCase() === found.toLowerCase())) emails.push(found)
  }
  if (!emails.length) {
    await send(env, chatId, "Пришлите email — запишу его на лист «Задача 2».")
    return
  }
  const when = moscowNow()
  const who = senderLabel(message)
  const csv = await (await fetch(exportUrl(), { headers: { "User-Agent": UA } })).text()
  let row = nextRow(parseCsv(csv))
  for (const email of emails) {
    await writeRow(row, [email, when, who])
    row += 1
  }
  const listed = emails.join(", ")
  await send(env, chatId, "Записал " + listed + " на лист «Задача 2».")
}

function senderLabel(message) {
  const user = message.from || {}
  if (user.username) return "@" + user.username
  return String(user.id || "")
}

function moscowNow() {
  const date = new Date(Date.now() + 3 * 60 * 60 * 1000)
  const pad = (value) => String(value).padStart(2, "0")
  return (
    date.getUTCFullYear() +
    "-" +
    pad(date.getUTCMonth() + 1) +
    "-" +
    pad(date.getUTCDate()) +
    " " +
    pad(date.getUTCHours()) +
    ":" +
    pad(date.getUTCMinutes())
  )
}

function exportUrl() {
  return "https://docs.google.com/spreadsheets/d/" + SHEET_ID + "/export?format=csv&gid=" + SHEET_GID
}

function editUrl() {
  return "https://docs.google.com/spreadsheets/d/" + SHEET_ID + "/edit?gid=" + SHEET_GID
}

function parseCsv(text) {
  const rows = []
  let row = []
  let cell = ""
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          cell += '"'
          i += 1
        } else {
          quoted = false
        }
      } else {
        cell += char
      }
    } else if (char === '"') {
      quoted = true
    } else if (char === ",") {
      row.push(cell)
      cell = ""
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i += 1
      row.push(cell)
      cell = ""
      rows.push(row)
      row = []
    } else {
      cell += char
    }
  }
  if (cell.length || row.length) {
    row.push(cell)
    rows.push(row)
  }
  return rows
}

function nextRow(rows) {
  let last = 1
  rows.forEach((row, index) => {
    if ((row[0] || "").trim()) last = index + 1
  })
  return Math.max(last + 1, 2)
}

async function writeRow(rowNumber, values) {
  let lastError = null
  for (let attempt = 0; attempt < 2; attempt++) {
    const session = await loadSheet()
    const commands = values.map((value, column) => {
      const top = rowNumber - 1
      const inner = JSON.stringify([
        [SHEET_GID, top, top + 1, column, column + 1],
        [132274236, 3, [2, value], null, null, 0],
        [null, [[null, 513, [0], null, null, null, null, null, null, null, null, 0]]],
      ])
      return [21299578, inner]
    })
    const bundle = JSON.stringify([{ commands, sid: session.sid, reqId: 1 }])
    const boundary = "----sheetboundary"
    const body =
      "--" + boundary + '\r\nContent-Disposition: form-data; name="rev"\r\n\r\n' + session.rev + "\r\n" +
      "--" + boundary + '\r\nContent-Disposition: form-data; name="bundles"\r\n\r\n' + bundle + "\r\n" +
      "--" + boundary + "--\r\n"
    const params = new URLSearchParams({
      id: SHEET_ID,
      sid: session.sid,
      vc: "1",
      c: "1",
      w: "1",
      flr: "0",
      includes_info_params: "true",
      cros_files: "false",
      nded: "false",
    })
    const response = await fetch("https://docs.google.com/spreadsheets/d/" + SHEET_ID + "/save?" + params.toString(), {
      method: "POST",
      headers: {
        "Content-Type": "multipart/form-data; boundary=" + boundary,
        Origin: "https://docs.google.com",
        Referer: editUrl(),
        "User-Agent": UA,
        "X-Same-Domain": "1",
        Cookie: session.cookie,
      },
      body,
    })
    const text = await response.text()
    if (response.ok && accepted(text)) return
    lastError = new Error("sheet save " + response.status)
  }
  throw lastError
}

function accepted(text) {
  const raw = text.startsWith(")]}'") ? text.slice(4).trim() : text.trim()
  try {
    const data = JSON.parse(raw)
    return Array.isArray(data.ackMessages) && data.ackMessages.length > 0
  } catch {
    return false
  }
}

async function loadSheet() {
  let url = editUrl()
  let cookie = ""
  let html = ""
  for (let hop = 0; hop < 5; hop++) {
    const response = await fetch(url, {
      headers: { "User-Agent": UA, Cookie: cookie },
      redirect: "manual",
    })
    cookie = mergeCookies(cookie, response.headers.getSetCookie ? response.headers.getSetCookie() : [])
    if (response.status >= 300 && response.status < 400) {
      url = new URL(response.headers.get("location"), url).toString()
      continue
    }
    html = await response.text()
    break
  }
  const sid = html.match(/"sid":"([0-9a-f]{16})"/)
  const rev = html.match(/"revision":(\d+),"modelVersion"/)
  if (!sid || !rev) throw new Error("sheet session")
  return { sid: sid[1], rev: rev[1], cookie }
}

function mergeCookies(current, setCookies) {
  const jar = new Map()
  for (const part of current.split(";").map((item) => item.trim()).filter(Boolean)) {
    const eq = part.indexOf("=")
    if (eq > 0) jar.set(part.slice(0, eq), part.slice(eq + 1))
  }
  for (const header of setCookies) {
    const pair = header.split(";")[0]
    const eq = pair.indexOf("=")
    if (eq > 0) jar.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim())
  }
  return Array.from(jar.entries()).map(([name, value]) => name + "=" + value).join("; ")
}

async function send(env, chatId, text) {
  await fetch("https://api.telegram.org/bot" + env.TELEGRAM_TOKEN + "/sendMessage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text }),
  })
}
