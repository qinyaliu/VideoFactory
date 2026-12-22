const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const videoRoot = path.resolve(__dirname, "..");
const projectRoot = path.resolve(videoRoot, "..");

const indexFile = path.join(__dirname, "index.html");
const planFile = path.join(videoRoot, "src", "preview-plan.json");
const generatorFile = path.join(__dirname, "generate_preview_audio.py");

const pythonExe = "python";

const remotionCmd = path.join(
  videoRoot,
  "node_modules",
  ".bin",
  "remotion.cmd",
);
const outputFolder = path.join(projectRoot, "Output");
const outputFile = path.join(outputFolder, "SentencePreview.mp4");
const pageUrl = "http://127.0.0.1:3210";
const studioUrl = "http://127.0.0.1:3000";

let studioProcess = null;
let producing = false;

const status = {
  state: "starting",
  message: "Starting the video tools…",
  error: "",
};

function sendJson(response, code, data) {
  response.writeHead(code, { "Content-Type": "application/json" });
  response.end(JSON.stringify(data));
}

function run(command, args, cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      windowsHide: true,
      shell: true,
      stdio: ["ignore", "pipe", "pipe"],
    });

    let log = "";
    child.stdout.on("data", (chunk) => {
      log += chunk.toString();
      if (log.length > 12000) log = log.slice(-12000);
    });
    child.stderr.on("data", (chunk) => {
      log += chunk.toString();
      if (log.length > 12000) log = log.slice(-12000);
    });

    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve(log);
      else reject(new Error(log || `${command} exited with code ${code}`));
    });
  });
}

async function studioIsRunning() {
  try {
    const response = await fetch(studioUrl);
    return response.ok;
  } catch {
    return false;
  }
}

async function startStudio() {
  if (await studioIsRunning()) return;

  studioProcess = spawn(
    remotionCmd,
    ["studio", "--no-open", "--port=3000"],
    {
      cwd: videoRoot,
      windowsHide: true,
      shell: true,
      stdio: "ignore",
    },
  );

  for (let attempt = 0; attempt < 60; attempt++) {
    if (await studioIsRunning()) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  throw new Error("Remotion Studio did not start. Check the Video project.");
}

function readRequestBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 5_000_000) {
        reject(new Error("The plan is too large."));
        request.destroy();
      }
    });
    request.on("end", () => resolve(body));
    request.on("error", reject);
  });
}

async function produce(plan) {
  producing = true;
  try {
    status.state = "voice";
    status.message = "Creating a voice clip for each sentence…";
    status.error = "";

    await fs.promises.writeFile(
      planFile,
      JSON.stringify(plan, null, 2),
      "utf8",
    );
    await fs.promises.mkdir(outputFolder, { recursive: true });

    await run(pythonExe, [generatorFile], videoRoot);

    status.state = "rendering";
    status.message = "Building the sentence-synced video…";

    await run(
      remotionCmd,
      ["render", "src/index.ts", "SentencePreview", outputFile],
      videoRoot,
    );

    status.state = "complete";
    status.message = "Your video is ready.";
  } catch (error) {
    status.state = "error";
    status.message = "Production stopped.";
    status.error = error.message;
  } finally {
    producing = false;
  }
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, pageUrl);

  if (request.method === "GET" && url.pathname === "/") {
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    fs.createReadStream(indexFile).pipe(response);
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/status") {
    sendJson(response, 200, { ...status, producing });
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/video") {
    if (!fs.existsSync(outputFile)) {
      sendJson(response, 404, { error: "No finished video yet." });
      return;
    }
    response.writeHead(200, { "Content-Type": "video/mp4" });
    fs.createReadStream(outputFile).pipe(response);
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/produce") {
    if (producing) {
      sendJson(response, 409, { error: "A video is already being made." });
      return;
    }

    try {
      const plan = JSON.parse(await readRequestBody(request));
      if (!plan.title || !Array.isArray(plan.scenes) || !plan.scenes.length) {
        throw new Error("The plan needs a title and at least one scene.");
      }
      if (!plan.scenes.every((scene) => Array.isArray(scene.beats) && scene.beats.length)) {
        throw new Error("Every scene needs at least one sentence beat.");
      }

      sendJson(response, 202, { message: "Production started." });
      void produce(plan);
    } catch (error) {
      sendJson(response, 400, { error: error.message });
    }
    return;
  }

  sendJson(response, 404, { error: "Page not found." });
});

server.listen(3210, "127.0.0.1", async () => {
  try {
    await startStudio();
    status.state = "ready";
    status.message = "Ready for an approved script and beat plan.";
    if (process.platform === "win32") {
      spawn("cmd.exe", ["/c", "start", "", pageUrl], {
        windowsHide: true,
        stdio: "ignore",
      });
    }
  } catch (error) {
    status.state = "error";
    status.message = "Could not start the video tools.";
    status.error = error.message;
  }
});

function stopServer() {
  if (studioProcess) studioProcess.kill();
  server.close();
}

process.on("SIGINT", stopServer);
process.on("SIGTERM", stopServer);