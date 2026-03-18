const io = require("socket.io-client");
const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");

// --- Configuration ---
const BACKEND_URL = "http://localhost:5000"; // Update this to your deployed backend if needed
const SHOP_ID = process.argv[2]; // Pass your Shop ID as the first argument

if (!SHOP_ID) {
  console.error("\x1b[31mError: You must provide a Shop ID to start the Print Agent.\x1b[0m");
  console.log("Usage: node print-agent.js <YOUR_SHOP_ID>");
  process.exit(1);
}

console.log("\x1b[1m\x1b[34m" + `
   ███████╗██████╗ ███████╗██╗  ██╗
   ██╔════╝██╔══██╗██╔════╝╚██╗██╔╝
   ███████╗██████╔╝█████╗   ╚███╔╝ 
   ╚════██║██╔═══╝ ██╔══╝   ██╔██╗ 
   ███████║██║     ███████╗██╔╝ ██╗
   ╚══════╝╚═╝     ╚══════╝╚═╝  ╚═╝
   SPEX OFFICIAL REAL-TIME PRINT AGENT v1.0
` + "\x1b[0m");

const socket = io(BACKEND_URL);

socket.on("connect", () => {
  console.log("\x1b[32mCONNECTED TO SPEX BACKEND\x1b[0m");
  socket.emit("join-room", SHOP_ID);
  console.log(`LISTENING FOR JOBS IN SHOP: ${SHOP_ID}`);
});

socket.on("PRINT_JOB", async (job) => {
  console.log(`\x1b[36mRECEIVED NEW PRINT TASK: ${job.fileName}\x1b[0m`);
  console.log(`  Copies: ${job.copies} | Mode: ${job.color} | ID: ${job._id}`);

  try {
    const tempFilePath = path.join(__dirname, `temp_${job.fileName}`);
    console.log(`  Downloading file...`);
    const response = await axios({
      url: job.fileUrl,
      method: "GET",
      responseType: "stream",
    });

    const writer = fs.createWriteStream(tempFilePath);
    response.data.pipe(writer);

    writer.on("finish", () => {
      console.log(`  Download complete. Sending to default system printer...`);
      
      // REAL WINDOWS PRINT COMMAND (Silent enough for browser-less terminal)
      const command = `powershell -Command "Start-Process -FilePath '${tempFilePath}' -Verb Print -PassThru | % { $_.WaitForExit(); $_.Close() }"`;

      exec(command, (err) => {
        if (err) {
          console.error("\x1b[31mPRINT FAILED: Please make sure you have a default printer set in Windows.\x1b[0m", err);
        } else {
          console.log(`\x1b[32mPRINT JOB SENT SUCCESSFULLY!\x1b[0m`);
          // Cleanup
          setTimeout(() => {
            if (fs.existsSync(tempFilePath)) fs.unlinkSync(tempFilePath);
            console.log(`  Cleaned up temp files.`);
          }, 30000); // Wait 30s to allow printing to spool
        }
      });
    });

  } catch (err) {
    console.error("\x1b[31mERROR PROCESSING JOB:\x1b[0m", err.message);
  }
});

socket.on("disconnect", () => {
  console.log("\x1b[31mDISCONNECTED FROM BACKEND. RETRYING...\x1b[0m");
});

console.log("Press Ctrl+C to stop the agent.");
