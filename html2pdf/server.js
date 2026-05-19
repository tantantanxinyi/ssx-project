const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");
const htmlDocx = require("html-docx-js");
const app = express();
const port = 13111;

// Set view engine to EJS
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Static files
app.use(express.static("public"));

// Configure multer for file uploads
const upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype === "text/html" ||
      path.extname(file.originalname) === ".html"
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only HTML files are allowed"), false);
    }
  }
});

// Ensure uploads directory exists
if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

// Ensure public directory exists
if (!fs.existsSync("public")) {
  fs.mkdirSync("public");
}

// Ensure views directory exists
if (!fs.existsSync("views")) {
  fs.mkdirSync("views");
}

// Chrome executable path - auto-detect based on platform
function getChromePath() {
  // Try to use system Chrome first
  if (process.platform === "win32") {
    // Windows paths
    const possiblePaths = [
      "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
      "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
      process.env.LOCALAPPDATA + "\\Google\\Chrome\\Application\\chrome.exe"
    ];

    for (const path of possiblePaths) {
      if (fs.existsSync(path)) {
        return path;
      }
    }
  } else if (process.platform === "linux") {
    // Linux paths - expanded list (prioritize chromium for CentOS 7 compatibility)
    const possiblePaths = [
      "/usr/bin/chromium",
      "/usr/bin/chromium-browser",
      "/usr/lib/chromium-browser/chromium-browser",
      "/usr/lib64/chromium-browser/chromium-browser",
      "/usr/lib/chromium/chromium",
      "/usr/lib64/chromium/chromium",
      "/opt/chromium/chromium",
      "/usr/bin/google-chrome",
      "/usr/bin/google-chrome-stable",
      "/snap/bin/chromium",
      "/snap/bin/google-chrome",
      "/opt/google/chrome/chrome",
      "/usr/local/bin/chromium",
      "/usr/local/bin/google-chrome"
    ];

    for (const path of possiblePaths) {
      if (fs.existsSync(path)) {
        return path;
      }
    }

    // Try to find Chrome using which command
    try {
      const { execSync } = require("child_process");
      const chromePath = execSync(
        "which google-chrome-stable 2>/dev/null || which google-chrome 2>/dev/null || which chromium-browser 2>/dev/null || which chromium 2>/dev/null",
        { encoding: "utf8" }
      ).trim();
      if (chromePath && fs.existsSync(chromePath)) {
        return chromePath;
      }
    } catch (error) {
      // which command failed, continue to next check
    }
  } else if (process.platform === "darwin") {
    // macOS paths
    const possiblePaths = [
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Chromium.app/Contents/MacOS/Chromium"
    ];

    for (const path of possiblePaths) {
      if (fs.existsSync(path)) {
        return path;
      }
    }
  }

  // For puppeteer-core, we must have a valid path
  console.error("❌ No Chrome/Chromium installation found.");
  console.error("💡 For CentOS 7 (glibc 2.17), install Chromium instead:");
  console.error("   1. sudo yum install -y epel-release");
  console.error("   2. sudo yum install -y chromium");
  console.error("   3. Verify: which chromium && chromium --version");
  console.error("");
  console.error("💡 Alternative solutions:");
  console.error(
    "   - Use Docker: docker run -it -p 3000:3000 -v $(pwd):/app node:16-alpine sh"
  );
  console.error("   - Switch to full puppeteer (not core) in package.json");

  throw new Error(
    "Browser not found. For CentOS 7, install Chromium instead of Chrome."
  );
}

const chromePath = getChromePath();
console.log("✓ Using Chrome at:", chromePath);
// Convert HTML to PDF function
async function convertHtmlToPdf(htmlContent) {
  const launchOptions = {
    executablePath: chromePath,
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu"]
  };

  console.log(`Starting PDF conversion with Chrome: ${chromePath}`);
  const browser = await puppeteer.launch(launchOptions);

  const page = await browser.newPage();

  // 设置页面编码和字体，确保中文显示正常
  await page.setExtraHTTPHeaders({
    "Accept-Language": "zh-CN,zh;q=0.9"
  });

  await page.setContent(htmlContent, {
    waitUntil: "networkidle0",
    timeout: 60000
  });

  // 确保页面使用UTF-8编码
  await page.evaluate(() => {
    const metaCharset = document.createElement("meta");
    metaCharset.setAttribute("charset", "UTF-8");
    document.head.prepend(metaCharset);

    // 强制设置字体族，确保中文显示（优先使用Linux开源字体）
    //const style = document.createElement("style");
    // style.textContent = `
    //     * {
    //       font-family: 'WenQuanYi Micro Hei', 'WenQuanYi Zen Hei', 'Noto Sans CJK SC', 'DejaVu Sans', 'Liberation Sans', 'Arial Unicode MS', sans-serif !important;
    //     }
    //   `;
    //document.head.appendChild(style);
  });

  const pdfBuffer = await page.pdf({
    format: "A4",
    printBackground: true,
    margin: {
      top: "20mm",
      right: "20mm",
      bottom: "20mm",
      left: "20mm"
    }
  });

  await browser.close();
  return pdfBuffer;
}

// Routes

// Home page with upload form
app.get("/", (req, res) => {
  res.render("index");
});

// File upload endpoint
app.post("/convert", upload.single("htmlFile"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).send("No file uploaded");
    }

    console.log("✓ File uploaded:", req.file.originalname);

    // Read the uploaded HTML file
    const htmlContent = fs.readFileSync(req.file.path, "utf8");

    // Convert to PDF
    console.log("🔄 Converting HTML to PDF...");
    const pdfBuffer = await convertHtmlToPdf(htmlContent);

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    console.log("✅ PDF conversion completed");

    // Send PDF as response
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${req.file.originalname.replace(".html", ".pdf")}"`
    );
    res.send(pdfBuffer);
  } catch (error) {
    console.error("❌ Error:", error.message);

    // Clean up if file exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).send(`Error converting HTML to PDF: ${error.message}`);
  }
});

// API endpoint for HTML content
app.post("/htmlConvert/convert", express.json(), async (req, res) => {
  try {
    const { htmlContent, type, filename } = req.body;
    console.log("convert type", type);
    console.log(
      "Received HTML content:",
      htmlContent ? "Content length: " + htmlContent.length : "No content"
    );

    if (!htmlContent) {
      return res.status(400).json({ error: "No HTML content provided" });
    }

    console.log("✓ HTML content received for API conversion");
    if (type === "pdf") {
      // Convert to PDF
      const pdfBuffer = await convertHtmlToPdf(htmlContent);
      console.log("✅ API PDF conversion completed");

      // Send PDF as response
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${filename || "converted"}.pdf"`
      );
      res.send(pdfBuffer);
    } else {
      const docxBuffer = htmlDocx.asBlob(htmlContent);
      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      );
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${filename || "converted"}.docx"`
      );
      res.send(docxBuffer);
    }
  } catch (error) {
    console.error("❌ API Error:", error.message);
    res.status(500).send(`Error converting HTML to PDF: ${error.message}`);
  }
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "html2pdf-converter"
  });
});

// Start server
app.listen(port, () => {
  console.log(`✅ Server running on http://localhost:${port}`);
});
