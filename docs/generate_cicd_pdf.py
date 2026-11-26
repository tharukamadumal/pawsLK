import subprocess
import os

html_content = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>A Beginner's Visual Guide to CI/CD</title>
<style>
  @page {
    size: A4 portrait;
    margin: 12mm 14mm 12mm 14mm;
  }
  
  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    color: #1e293b;
    background-color: #ffffff;
    margin: 0;
    padding: 0;
    font-size: 13px;
    line-height: 1.5;
  }

  .page {
    page-break-after: always;
    break-after: page;
    box-sizing: border-box;
  }

  .page:last-child {
    page-break-after: avoid;
    break-after: avoid;
  }

  .page-footer {
    margin-top: 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid #e2e8f0;
    padding-top: 6px;
    font-size: 10px;
    color: #64748b;
  }

  /* Header styles */
  .badge {
    display: inline-block;
    padding: 4px 10px;
    background: #e0e7ff;
    color: #3730a3;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.5px;
    border-radius: 9999px;
    text-transform: uppercase;
  }

  .header {
    border-bottom: 2px solid #2563eb;
    padding-bottom: 12px;
    margin-bottom: 16px;
  }

  .header h1 {
    font-size: 24px;
    font-weight: 800;
    color: #0f172a;
    margin: 8px 0 4px 0;
    line-height: 1.2;
  }

  .header p {
    font-size: 13.5px;
    color: #475569;
    margin: 0;
  }

  h2 {
    font-size: 16px;
    font-weight: 700;
    color: #0f172a;
    margin: 16px 0 8px 0;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  h2 .icon-badge {
    width: 24px;
    height: 24px;
    background: #2563eb;
    color: #ffffff;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
  }

  /* Cards */
  .card {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 12px 14px;
    margin-bottom: 12px;
  }

  .card-blue {
    background: #f0fdf4;
    border-color: #bbf7d0;
  }

  .grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  .grid-3 {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 10px;
  }

  .grid-4 {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr 1fr;
    gap: 10px;
  }

  /* Diagram styles */
  .diagram-container {
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 12px;
    margin: 12px 0;
    box-shadow: 0 1px 3px rgba(0,0,0,0.04);
  }

  .diagram-title {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: #64748b;
    margin-bottom: 8px;
    text-align: center;
  }

  /* Flow pill / boxes */
  .flow-box {
    border-radius: 6px;
    padding: 8px 10px;
    font-size: 12px;
    border: 1px solid;
  }

  .tag-pill {
    display: inline-block;
    background: #fef3c7;
    border: 1px solid #fde047;
    color: #92400e;
    font-family: monospace;
    font-size: 11px;
    padding: 1px 6px;
    border-radius: 4px;
    font-weight: bold;
  }

  .code-pill {
    display: inline-block;
    background: #f1f5f9;
    border: 1px solid #cbd5e1;
    color: #0f172a;
    font-family: monospace;
    font-size: 11px;
    padding: 2px 6px;
    border-radius: 4px;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
    margin: 8px 0;
  }

  th {
    background: #f1f5f9;
    color: #334155;
    font-weight: 700;
    text-align: left;
    padding: 8px 10px;
    border-bottom: 2px solid #cbd5e1;
  }

  td {
    padding: 8px 10px;
    border-bottom: 1px solid #e2e8f0;
    vertical-align: top;
  }

  tr:nth-child(even) td {
    background: #f8fafc;
  }
</style>
</head>
<body>

<!-- PAGE 1: INTRODUCTION & HIGH-LEVEL OVERVIEW -->
<div class="page">
  <div class="header">
    <span class="badge">DevOps Visual Guide</span>
    <h1>CI/CD: From Local Code to Production</h1>
    <p>A Beginner's Guide to Git, Version Tags, Jenkins (CI), and Argo CD (CD)</p>
  </div>

  <div class="card" style="border-left: 4px solid #2563eb; background: #f8fafc;">
    <h3 style="margin: 0 0 6px 0; font-size: 14px; color: #1e3a8a;">💡 Why Does CI/CD Exist?</h3>
    <p style="margin: 0; font-size: 12.5px; color: #334155;">
      In the old days, developers wrote code on their laptops, bundled it manually, and emailed files or manually copied them via SSH into live servers. This caused constant errors, downtime, and the infamous excuse: <em>"It works on my machine!"</em><br>
      <strong>CI/CD eliminates human error</strong> by automating the entire assembly line: from testing every commit to safely deploying containerized applications into production.
    </p>
  </div>

  <div class="grid-2" style="margin-top: 12px;">
    <div class="card" style="border-left: 4px solid #0284c7; background: #f0f9ff;">
      <h3 style="margin: 0 0 4px 0; font-size: 13.5px; color: #0369a1;">1. Continuous Integration (CI)</h3>
      <p style="margin: 0 0 8px 0; font-size: 12px; color: #334155;">
        Developers regularly merge code into a central repository. Every commit automatically triggers:
      </p>
      <ul style="margin: 0; padding-left: 18px; font-size: 12px; color: #475569;">
        <li>Automated code linting & syntax checks</li>
        <li>Automated unit & integration test suites</li>
        <li>Building & packaging code into a <strong>Docker container image</strong></li>
        <li><strong>Primary Tool:</strong> Jenkins, GitHub Actions, GitLab CI</li>
      </ul>
    </div>

    <div class="card" style="border-left: 4px solid #10b981; background: #f0fdf4;">
      <h3 style="margin: 0 0 4px 0; font-size: 13.5px; color: #15803d;">2. Continuous Delivery / Deployment (CD)</h3>
      <p style="margin: 0 0 8px 0; font-size: 12px; color: #334155;">
        Takes the tested package and safely releases it to the live environment:
      </p>
      <ul style="margin: 0; padding-left: 18px; font-size: 12px; color: #475569;">
        <li>Monitors configuration changes in Git (GitOps)</li>
        <li>Deploys containers to Kubernetes with zero downtime</li>
        <li>Provides instant rollbacks if a release misbehaves</li>
        <li><strong>Primary Tool:</strong> Argo CD (for Kubernetes), Flux</li>
      </ul>
    </div>
  </div>

  <h2><span class="icon-badge">★</span> The High-Level Pipeline at a Glance</h2>

  <!-- HIGH-LEVEL SVG DIAGRAM -->
  <div class="diagram-container">
    <div class="diagram-title">Figure 1.1: The End-to-End Automated Pipeline</div>
    <svg viewBox="0 0 760 210" width="100%" height="210" xmlns="http://www.w3.org/2000/svg">
      <!-- Background Zone: CI -->
      <rect x="10" y="25" width="450" height="155" rx="8" fill="#eff6ff" stroke="#93c5fd" stroke-width="1.5" stroke-dasharray="4,4"/>
      <text x="25" y="44" font-size="11" font-weight="700" fill="#1e40af" letter-spacing="0.5">CONTINUOUS INTEGRATION (CI) — Jenkins</text>

      <!-- Background Zone: CD -->
      <rect x="475" y="25" width="275" height="155" rx="8" fill="#f0fdf4" stroke="#86efac" stroke-width="1.5" stroke-dasharray="4,4"/>
      <text x="490" y="44" font-size="11" font-weight="700" fill="#166534" letter-spacing="0.5">CONTINUOUS DELIVERY (CD) — Argo CD</text>

      <!-- Step 1: Local Machine -->
      <g transform="translate(25, 60)">
        <rect width="80" height="90" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <!-- Laptop icon -->
        <rect x="25" y="16" width="30" height="20" rx="2" fill="#3b82f6"/>
        <line x1="20" y1="36" x2="60" y2="36" stroke="#1d4ed8" stroke-width="2"/>
        <text x="40" y="52" font-size="11" font-weight="700" fill="#0f172a" text-anchor="middle">Local PC</text>
        <text x="40" y="66" font-size="9" fill="#64748b" text-anchor="middle">Code & Test</text>
        <rect x="10" y="72" width="60" height="13" rx="3" fill="#e2e8f0"/>
        <text x="40" y="82" font-size="8.5" font-family="monospace" fill="#334155" text-anchor="middle">git push</text>
      </g>

      <!-- Arrow 1 -->
      <path d="M 105 105 L 125 105" stroke="#64748b" stroke-width="2" marker-end="url(#arrowhead)"/>

      <!-- Step 2: Git Repo & Tag -->
      <g transform="translate(130, 60)">
        <rect width="90" height="90" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <!-- Git branch icon -->
        <circle cx="35" cy="22" r="4" fill="#f97316"/>
        <circle cx="55" cy="22" r="4" fill="#f97316"/>
        <circle cx="45" cy="36" r="4" fill="#f97316"/>
        <line x1="35" y1="22" x2="45" y2="36" stroke="#f97316" stroke-width="2"/>
        <line x1="55" y1="22" x2="45" y2="36" stroke="#f97316" stroke-width="2"/>
        <text x="45" y="54" font-size="11" font-weight="700" fill="#0f172a" text-anchor="middle">Git Repo</text>
        <text x="45" y="67" font-size="9" fill="#64748b" text-anchor="middle">Source of Truth</text>
        <rect x="12" y="72" width="66" height="13" rx="3" fill="#fef3c7" stroke="#fde047"/>
        <text x="45" y="82" font-size="8.5" font-family="monospace" font-weight="bold" fill="#b45309" text-anchor="middle">tag: v1.0.0</text>
      </g>

      <!-- Arrow 2 (Webhook) -->
      <path d="M 220 105 L 245 105" stroke="#64748b" stroke-width="2" marker-end="url(#arrowhead)"/>
      <text x="232" y="98" font-size="8" fill="#64748b" text-anchor="middle">Webhook</text>

      <!-- Step 3: Jenkins CI -->
      <g transform="translate(250, 60)">
        <rect width="95" height="90" rx="6" fill="#ffffff" stroke="#3b82f6" stroke-width="2"/>
        <!-- Jenkins gear icon -->
        <circle cx="47" cy="26" r="11" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5"/>
        <circle cx="47" cy="26" r="4" fill="#dc2626"/>
        <text x="47" y="52" font-size="11" font-weight="700" fill="#0f172a" text-anchor="middle">Jenkins (CI)</text>
        <text x="47" y="66" font-size="8.5" fill="#16a34a" text-anchor="middle">✓ Tests Passed</text>
        <rect x="8" y="72" width="79" height="13" rx="3" fill="#dbeafe"/>
        <text x="47" y="82" font-size="8.5" font-family="monospace" fill="#1e40af" text-anchor="middle">docker build</text>
      </g>

      <!-- Arrow 3 -->
      <path d="M 345 105 L 365 105" stroke="#64748b" stroke-width="2" marker-end="url(#arrowhead)"/>

      <!-- Step 4: Docker Registry -->
      <g transform="translate(370, 60)">
        <rect width="80" height="90" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <!-- Registry Box -->
        <rect x="25" y="16" width="30" height="20" rx="2" fill="#0284c7"/>
        <line x1="25" y1="23" x2="55" y2="23" stroke="#ffffff" stroke-width="1"/>
        <line x1="25" y1="29" x2="55" y2="29" stroke="#ffffff" stroke-width="1"/>
        <text x="40" y="52" font-size="11" font-weight="700" fill="#0f172a" text-anchor="middle">Registry</text>
        <text x="40" y="66" font-size="9" fill="#64748b" text-anchor="middle">Docker Hub</text>
        <rect x="6" y="72" width="68" height="13" rx="3" fill="#f1f5f9"/>
        <text x="40" y="82" font-size="8" font-family="monospace" fill="#334155" text-anchor="middle">app:v1.0.0</text>
      </g>

      <!-- Arrow 4 (Bridge CI to CD) -->
      <path d="M 450 105 L 485 105" stroke="#10b981" stroke-width="2.5" marker-end="url(#arrowhead-green)"/>
      <text x="468" y="98" font-size="8.5" font-weight="bold" fill="#15803d" text-anchor="middle">Sync</text>

      <!-- Step 5: Argo CD -->
      <g transform="translate(490, 60)">
        <rect width="105" height="90" rx="6" fill="#ffffff" stroke="#10b981" stroke-width="2"/>
        <!-- Argo Octopus circle -->
        <circle cx="52" cy="26" r="11" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.5"/>
        <circle cx="52" cy="26" r="4" fill="#f59e0b"/>
        <text x="52" y="52" font-size="11" font-weight="700" fill="#0f172a" text-anchor="middle">Argo CD (GitOps)</text>
        <text x="52" y="66" font-size="8.5" fill="#15803d" text-anchor="middle">✓ Sync Desired</text>
        <rect x="8" y="72" width="89" height="13" rx="3" fill="#dcfce7"/>
        <text x="52" y="82" font-size="8" font-family="monospace" fill="#166534" text-anchor="middle">Pulls from Git</text>
      </g>

      <!-- Arrow 5 -->
      <path d="M 595 105 L 615 105" stroke="#64748b" stroke-width="2" marker-end="url(#arrowhead)"/>

      <!-- Step 6: Kubernetes -->
      <g transform="translate(620, 60)">
        <rect width="115" height="90" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <!-- Kubernetes Wheel -->
        <circle cx="57" cy="26" r="11" fill="#e0e7ff" stroke="#4f46e5" stroke-width="1.5"/>
        <circle cx="57" cy="26" r="4" fill="#4f46e5"/>
        <text x="57" y="52" font-size="11" font-weight="700" fill="#0f172a" text-anchor="middle">Kubernetes</text>
        <text x="57" y="66" font-size="8.5" fill="#4338ca" text-anchor="middle">Live Cluster</text>
        <rect x="8" y="72" width="99" height="13" rx="3" fill="#e0e7ff"/>
        <text x="57" y="82" font-size="8" font-family="monospace" fill="#312e81" text-anchor="middle">Running v1.0.0</text>
      </g>

      <!-- Arrowhead definitions -->
      <defs>
        <marker id="arrowhead" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <polygon points="0 0, 6 3, 0 6" fill="#64748b"/>
        </marker>
        <marker id="arrowhead-green" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <polygon points="0 0, 6 3, 0 6" fill="#10b981"/>
        </marker>
      </defs>
    </svg>
  </div>

  <div class="grid-3" style="margin-top: 10px;">
    <div class="card" style="margin: 0; padding: 10px;">
      <strong style="color: #0f172a; font-size: 12px;">⚡ Automation</strong>
      <p style="margin: 3px 0 0 0; font-size: 11.5px; color: #475569;">No manual copying or SSH. Every release follows the exact same reliable steps.</p>
    </div>
    <div class="card" style="margin: 0; padding: 10px;">
      <strong style="color: #0f172a; font-size: 12px;">🛡️ Safety Net</strong>
      <p style="margin: 3px 0 0 0; font-size: 11.5px; color: #475569;">Broken code is caught by automated tests before it ever touches production servers.</p>
    </div>
    <div class="card" style="margin: 0; padding: 10px;">
      <strong style="color: #0f172a; font-size: 12px;">🔄 Traceability</strong>
      <p style="margin: 3px 0 0 0; font-size: 11.5px; color: #475569;">Every live container can be traced directly to a specific Git commit and version tag.</p>
    </div>
  </div>

  <div class="page-footer">
    <span>CI/CD Visual Guide • Beginner Edition</span>
    <span>Page 1 of 4</span>
  </div>
</div>

<!-- PAGE 2: THE 4 PILLARS & VERSION TAGS -->
<div class="page">
  <div class="header">
    <span class="badge">Architecture Deep Dive</span>
    <h1>The 4 Pillars of the Workflow</h1>
    <p>How Local Development, Git, Jenkins, and Argo CD interact seamlessly</p>
  </div>

  <div class="grid-2">
    <!-- Component 1 -->
    <div class="card" style="border-top: 3px solid #3b82f6;">
      <h3 style="margin: 0 0 4px 0; font-size: 13.5px; color: #1d4ed8;">💻 1. Local Machine (Developer)</h3>
      <p style="margin: 0 0 6px 0; font-size: 12px; color: #475569;">
        Where code is written, modified, and tested locally.
      </p>
      <ul style="margin: 0; padding-left: 18px; font-size: 11.5px; color: #334155;">
        <li><strong>Developer actions:</strong> Edit code, fix bugs, run local tests.</li>
        <li><strong>Save work:</strong> <span class="code-pill">git commit -m "fix: login auth"</span></li>
        <li><strong>Rule:</strong> Never deploy directly to production from a laptop. Always push to Git!</li>
      </ul>
    </div>

    <!-- Component 2 -->
    <div class="card" style="border-top: 3px solid #f97316;">
      <h3 style="margin: 0 0 4px 0; font-size: 13.5px; color: #c2410c;">🌿 2. Git & Version Tags</h3>
      <p style="margin: 0 0 6px 0; font-size: 12px; color: #475569;">
        The single source of truth for all application code.
      </p>
      <ul style="margin: 0; padding-left: 18px; font-size: 11.5px; color: #334155;">
        <li><strong>Branches:</strong> <span class="code-pill">main</span> (production), <span class="code-pill">develop</span> (testing).</li>
        <li><strong>Pull Requests (PR):</strong> Peer review before merging code.</li>
        <li><strong>Version Tags:</strong> Immutable snapshots for releases (e.g., <span class="tag-pill">v1.2.0</span>).</li>
      </ul>
    </div>

    <!-- Component 3 -->
    <div class="card" style="border-top: 3px solid #dc2626;">
      <h3 style="margin: 0 0 4px 0; font-size: 13.5px; color: #b91c1c;">⚙️ 3. Jenkins (The CI Engine)</h3>
      <p style="margin: 0 0 6px 0; font-size: 12px; color: #475569;">
        The automated factory worker executing tasks on code push.
      </p>
      <ul style="margin: 0; padding-left: 18px; font-size: 11.5px; color: #334155;">
        <li><strong>Trigger:</strong> Webhook fires whenever code or tags are pushed.</li>
        <li><strong>Verification:</strong> Runs test suites in a clean environment.</li>
        <li><strong>Packaging:</strong> Compiles Docker container image: <br><span class="code-pill">docker build -t myapp:v1.2.0 .</span></li>
        <li><strong>Push:</strong> Uploads image to Docker Hub / AWS ECR.</li>
      </ul>
    </div>

    <!-- Component 4 -->
    <div class="card" style="border-top: 3px solid #10b981;">
      <h3 style="margin: 0 0 4px 0; font-size: 13.5px; color: #15803d;">🐙⛵ 4. Argo CD (The CD Engine)</h3>
      <p style="margin: 0 0 6px 0; font-size: 12px; color: #475569;">
        The GitOps deployment controller inside Kubernetes.
      </p>
      <ul style="margin: 0; padding-left: 18px; font-size: 11.5px; color: #334155;">
        <li><strong>GitOps Philosophy:</strong> What is in Git is what runs in production.</li>
        <li><strong>Continuous Monitoring:</strong> Polls the configuration repo for new image tags.</li>
        <li><strong>Automatic Reconciliation:</strong> Safely performs rolling updates with zero server downtime.</li>
      </ul>
    </div>
  </div>

  <h2><span class="icon-badge">🔗</span> The Golden Thread: How Version Tags Connect Everything</h2>
  
  <p style="margin: 0 0 10px 0; font-size: 12.5px; color: #475569;">
    Beginners often ask: <em>"How does a line of code on my laptop end up inside the exact container running on Kubernetes?"</em> The answer is the <strong>Semantic Version Tag</strong> (e.g. <span class="tag-pill">v1.2.0</span>). It acts as the immutable identifier linking each stage:
  </p>

  <!-- DIAGRAM: VERSION TAG PROPAGATION -->
  <div class="diagram-container">
    <div class="diagram-title">Figure 2.1: Semantic Version Tag Propagation Across Systems</div>
    <svg viewBox="0 0 760 160" width="100%" height="160" xmlns="http://www.w3.org/2000/svg">
      <!-- Step 1: Git Tag -->
      <g transform="translate(15, 20)">
        <rect width="160" height="115" rx="6" fill="#fffbeb" stroke="#f59e0b" stroke-width="1.5"/>
        <text x="80" y="24" font-size="11" font-weight="700" fill="#92400e" text-anchor="middle">1. Git Release Tag</text>
        <text x="80" y="42" font-size="9.5" fill="#78350f" text-anchor="middle">Developer stamps release</text>
        <rect x="20" y="55" width="120" height="24" rx="4" fill="#ffffff" stroke="#fde047"/>
        <text x="80" y="71" font-size="11" font-family="monospace" font-weight="bold" fill="#b45309" text-anchor="middle">git tag v1.2.0</text>
        <text x="80" y="100" font-size="8.5" fill="#64748b" text-anchor="middle">Locks commit hash</text>
      </g>

      <!-- Arrow -->
      <path d="M 180 77 L 205 77" stroke="#f59e0b" stroke-width="2" marker-end="url(#arrowhead-amber)"/>

      <!-- Step 2: Docker Image Tag -->
      <g transform="translate(210, 20)">
        <rect width="160" height="115" rx="6" fill="#eff6ff" stroke="#3b82f6" stroke-width="1.5"/>
        <text x="80" y="24" font-size="11" font-weight="700" fill="#1e40af" text-anchor="middle">2. Docker Container Tag</text>
        <text x="80" y="42" font-size="9.5" fill="#1e3a8a" text-anchor="middle">Jenkins builds binary image</text>
        <rect x="15" y="55" width="130" height="24" rx="4" fill="#ffffff" stroke="#93c5fd"/>
        <text x="80" y="71" font-size="10.5" font-family="monospace" font-weight="bold" fill="#1d4ed8" text-anchor="middle">myapp:v1.2.0</text>
        <text x="80" y="100" font-size="8.5" fill="#64748b" text-anchor="middle">Pushed to Docker Registry</text>
      </g>

      <!-- Arrow -->
      <path d="M 375 77 L 400 77" stroke="#3b82f6" stroke-width="2" marker-end="url(#arrowhead-blue)"/>

      <!-- Step 3: GitOps Manifest -->
      <g transform="translate(405, 20)">
        <rect width="160" height="115" rx="6" fill="#f5f3ff" stroke="#8b5cf6" stroke-width="1.5"/>
        <text x="80" y="24" font-size="11" font-weight="700" fill="#5b21b6" text-anchor="middle">3. GitOps Manifest (YAML)</text>
        <text x="80" y="42" font-size="9.5" fill="#4c1d95" text-anchor="middle">Desired state updated</text>
        <rect x="12" y="55" width="136" height="24" rx="4" fill="#ffffff" stroke="#c4b5fd"/>
        <text x="80" y="71" font-size="9.5" font-family="monospace" font-weight="bold" fill="#6d28d9" text-anchor="middle">image: myapp:v1.2.0</text>
        <text x="80" y="100" font-size="8.5" fill="#64748b" text-anchor="middle">Committed to Config Repo</text>
      </g>

      <!-- Arrow -->
      <path d="M 570 77 L 595 77" stroke="#8b5cf6" stroke-width="2" marker-end="url(#arrowhead-purple)"/>

      <!-- Step 4: Running Pod -->
      <g transform="translate(600, 20)">
        <rect width="145" height="115" rx="6" fill="#f0fdf4" stroke="#10b981" stroke-width="1.5"/>
        <text x="72" y="24" font-size="11" font-weight="700" fill="#166534" text-anchor="middle">4. Production Pod</text>
        <text x="72" y="42" font-size="9.5" fill="#14532d" text-anchor="middle">Argo CD deploys into K8s</text>
        <rect x="12" y="55" width="121" height="24" rx="4" fill="#ffffff" stroke="#86efac"/>
        <text x="72" y="71" font-size="10" font-family="monospace" font-weight="bold" fill="#15803d" text-anchor="middle">Status: Synced ✓</text>
        <text x="72" y="100" font-size="8.5" fill="#64748b" text-anchor="middle">100% Traceable to Commit</text>
      </g>

      <!-- Markers -->
      <defs>
        <marker id="arrowhead-amber" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0 0, 6 3, 0 6" fill="#f59e0b"/></marker>
        <marker id="arrowhead-blue" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0 0, 6 3, 0 6" fill="#3b82f6"/></marker>
        <marker id="arrowhead-purple" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0 0, 6 3, 0 6" fill="#8b5cf6"/></marker>
      </defs>
    </svg>
  </div>

  <div class="card" style="background: #fffbeb; border-color: #fde68a; margin-top: 10px;">
    <strong style="color: #92400e; font-size: 12px;">💡 Semantic Versioning (SemVer) Primer:</strong>
    <p style="margin: 3px 0 0 0; font-size: 11.5px; color: #78350f;">
      Format: <strong>vMAJOR.MINOR.PATCH</strong> (e.g. <code>v1.2.3</code>)<br>
      • <strong>MAJOR (1):</strong> Breaking changes (incompatible with previous version).<br>
      • <strong>MINOR (2):</strong> New features added in a backward-compatible manner.<br>
      • <strong>PATCH (3):</strong> Backward-compatible bug fixes.
    </p>
  </div>

  <div class="page-footer">
    <span>CI/CD Visual Guide • Beginner Edition</span>
    <span>Page 2 of 4</span>
  </div>
</div>

<!-- PAGE 3: FULL ARCHITECTURAL LIFECYCLE -->
<div class="page">
  <div class="header">
    <span class="badge">Complete Journey</span>
    <h1>The End-to-End Workflow Diagram</h1>
    <p>Visualizing every step between developer laptop and live Kubernetes cluster</p>
  </div>

  <!-- LARGE ARCHITECTURE DIAGRAM -->
  <div class="diagram-container" style="padding: 10px 8px;">
    <div class="diagram-title">Figure 3.1: Complete Architectural Flow of Code & GitOps Delivery</div>
    <svg viewBox="0 0 760 380" width="100%" height="380" xmlns="http://www.w3.org/2000/svg">
      <!-- 3 TOP REPOSITORIES / SERVICES -->
      <!-- App Source Git Repo -->
      <g transform="translate(190, 15)">
        <rect width="165" height="58" rx="6" fill="#f8fafc" stroke="#f97316" stroke-width="1.5"/>
        <circle cx="20" cy="20" r="8" fill="#f97316"/>
        <text x="20" y="24" font-size="10" font-weight="bold" fill="#fff" text-anchor="middle">Git</text>
        <text x="36" y="24" font-size="11" font-weight="bold" fill="#0f172a">App Source Repo</text>
        <text x="12" y="44" font-size="9" font-family="monospace" fill="#64748b">github.com/org/app.git</text>
      </g>

      <!-- Docker Registry -->
      <g transform="translate(390, 15)">
        <rect width="165" height="58" rx="6" fill="#f8fafc" stroke="#0284c7" stroke-width="1.5"/>
        <circle cx="20" cy="20" r="8" fill="#0284c7"/>
        <text x="20" y="24" font-size="9" font-weight="bold" fill="#fff" text-anchor="middle">🐳</text>
        <text x="36" y="24" font-size="11" font-weight="bold" fill="#0f172a">Container Registry</text>
        <text x="12" y="44" font-size="9" font-family="monospace" fill="#64748b">docker.io/org/app:v1.2.0</text>
      </g>

      <!-- GitOps Config Repo -->
      <g transform="translate(585, 15)">
        <rect width="165" height="58" rx="6" fill="#f8fafc" stroke="#8b5cf6" stroke-width="1.5"/>
        <circle cx="20" cy="20" r="8" fill="#8b5cf6"/>
        <text x="20" y="24" font-size="10" font-weight="bold" fill="#fff" text-anchor="middle">Git</text>
        <text x="36" y="24" font-size="11" font-weight="bold" fill="#0f172a">GitOps Config Repo</text>
        <text x="12" y="44" font-size="9" font-family="monospace" fill="#64748b">k8s-manifests.git</text>
      </g>

      <!-- DEVELOPER LOCAL BOX -->
      <g transform="translate(10, 105)">
        <rect width="145" height="145" rx="8" fill="#ffffff" stroke="#3b82f6" stroke-width="2"/>
        <rect x="0" y="0" width="145" height="28" rx="7" fill="#3b82f6"/>
        <text x="72" y="18" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">Developer Machine</text>
        
        <text x="10" y="46" font-size="10" font-weight="bold" fill="#1e293b">1. Edit source files</text>
        <text x="10" y="66" font-size="9" font-family="monospace" fill="#475569">• git add .</text>
        <text x="10" y="82" font-size="9" font-family="monospace" fill="#475569">• git commit -m "..."</text>
        <text x="10" y="98" font-size="9" font-family="monospace" font-weight="bold" fill="#b45309">• git tag v1.2.0</text>
        <text x="10" y="114" font-size="9" font-family="monospace" fill="#1d4ed8">• git push --tags</text>
        <rect x="10" y="124" width="125" height="14" rx="3" fill="#eff6ff"/>
        <text x="72" y="134" font-size="8" fill="#1d4ed8" text-anchor="middle">Sends tag to GitHub</text>
      </g>

      <!-- JENKINS CI ENGINE BOX -->
      <g transform="translate(200, 105)">
        <rect width="180" height="240" rx="8" fill="#ffffff" stroke="#dc2626" stroke-width="2"/>
        <rect x="0" y="0" width="180" height="28" rx="7" fill="#dc2626"/>
        <text x="90" y="18" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">Jenkins CI Server</text>
        
        <!-- Pipeline stages inside Jenkins -->
        <rect x="10" y="38" width="160" height="34" rx="4" fill="#f8fafc" stroke="#e2e8f0"/>
        <circle cx="24" cy="55" r="7" fill="#10b981"/>
        <text x="24" y="58" font-size="8" fill="#fff" text-anchor="middle">✓</text>
        <text x="38" y="50" font-size="9.5" font-weight="bold" fill="#0f172a">Step A: Checkout & Test</text>
        <text x="38" y="64" font-size="8.5" fill="#64748b">Runs unit & lint tests</text>

        <rect x="10" y="78" width="160" height="34" rx="4" fill="#f8fafc" stroke="#e2e8f0"/>
        <circle cx="24" cy="95" r="7" fill="#10b981"/>
        <text x="24" y="98" font-size="8" fill="#fff" text-anchor="middle">✓</text>
        <text x="38" y="90" font-size="9.5" font-weight="bold" fill="#0f172a">Step B: Build Container</text>
        <text x="38" y="104" font-size="8.5" font-family="monospace" fill="#2563eb">docker build -t v1.2.0</text>

        <rect x="10" y="118" width="160" height="34" rx="4" fill="#f8fafc" stroke="#e2e8f0"/>
        <circle cx="24" cy="135" r="7" fill="#10b981"/>
        <text x="24" y="138" font-size="8" fill="#fff" text-anchor="middle">✓</text>
        <text x="38" y="130" font-size="9.5" font-weight="bold" fill="#0f172a">Step C: Push Image</text>
        <text x="38" y="144" font-size="8.5" fill="#64748b">Uploads to Docker Hub</text>

        <rect x="10" y="158" width="160" height="34" rx="4" fill="#f8fafc" stroke="#e2e8f0"/>
        <circle cx="24" cy="175" r="7" fill="#10b981"/>
        <text x="24" y="178" font-size="8" fill="#fff" text-anchor="middle">✓</text>
        <text x="38" y="170" font-size="9.5" font-weight="bold" fill="#0f172a">Step D: Update GitOps</text>
        <text x="38" y="184" font-size="8.5" font-family="monospace" fill="#7c3aed">bump image to v1.2.0</text>

        <rect x="10" y="200" width="160" height="28" rx="4" fill="#fee2e2"/>
        <text x="90" y="217" font-size="9" font-weight="bold" fill="#991b1b" text-anchor="middle">CI Finished Successfully</text>
      </g>

      <!-- KUBERNETES & ARGO CD CLUSTER BOX -->
      <g transform="translate(420, 105)">
        <rect width="330" height="240" rx="8" fill="#f0fdf4" stroke="#16a34a" stroke-width="2"/>
        <rect x="0" y="0" width="330" height="28" rx="7" fill="#16a34a"/>
        <text x="165" y="18" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">Production Kubernetes Cluster</text>

        <!-- Argo CD Controller Inside Cluster -->
        <g transform="translate(15, 38)">
          <rect width="300" height="75" rx="6" fill="#ffffff" stroke="#10b981" stroke-width="1.5"/>
          <text x="12" y="20" font-size="11" font-weight="bold" fill="#0f172a">🐙 Argo CD (GitOps Controller)</text>
          <text x="12" y="36" font-size="9.5" fill="#475569">• Continuous reconciliation loop (checks GitOps repo every 3m)</text>
          <text x="12" y="51" font-size="9.5" fill="#475569">• Detects diff: Desired = <strong style="color:#b45309">v1.2.0</strong>, Live = <strong style="color:#64748b">v1.1.0</strong></text>
          <text x="12" y="66" font-size="9.5" font-weight="bold" fill="#15803d">• Action: Trigger rolling restart to apply v1.2.0</text>
        </g>

        <!-- Live Pods -->
        <g transform="translate(15, 125)">
          <rect width="300" height="100" rx="6" fill="#ffffff" stroke="#cbd5e1"/>
          <text x="12" y="20" font-size="10.5" font-weight="bold" fill="#0f172a">Live Workload (Pods)</text>
          
          <!-- Pod 1 -->
          <g transform="translate(15, 32)">
            <rect width="80" height="55" rx="4" fill="#ecfdf5" stroke="#34d399"/>
            <text x="40" y="20" font-size="9" font-weight="bold" fill="#065f46" text-anchor="middle">Pod-1</text>
            <text x="40" y="34" font-size="8" font-family="monospace" fill="#047857" text-anchor="middle">app:v1.2.0</text>
            <text x="40" y="47" font-size="8" fill="#10b981" text-anchor="middle">● Running</text>
          </g>
          <!-- Pod 2 -->
          <g transform="translate(110, 32)">
            <rect width="80" height="55" rx="4" fill="#ecfdf5" stroke="#34d399"/>
            <text x="40" y="20" font-size="9" font-weight="bold" fill="#065f46" text-anchor="middle">Pod-2</text>
            <text x="40" y="34" font-size="8" font-family="monospace" fill="#047857" text-anchor="middle">app:v1.2.0</text>
            <text x="40" y="47" font-size="8" fill="#10b981" text-anchor="middle">● Running</text>
          </g>
          <!-- Pod 3 -->
          <g transform="translate(205, 32)">
            <rect width="80" height="55" rx="4" fill="#ecfdf5" stroke="#34d399"/>
            <text x="40" y="20" font-size="9" font-weight="bold" fill="#065f46" text-anchor="middle">Pod-3</text>
            <text x="40" y="34" font-size="8" font-family="monospace" fill="#047857" text-anchor="middle">app:v1.2.0</text>
            <text x="40" y="47" font-size="8" fill="#10b981" text-anchor="middle">● Running</text>
          </g>
        </g>
      </g>

      <!-- CONNECTING ARROWS WITH STEP LABELS -->
      <!-- Step 1 Arrow: Dev -> App Git -->
      <path d="M 85 105 L 85 44 L 180 44" fill="none" stroke="#2563eb" stroke-width="2" marker-end="url(#arrow-blue)"/>
      <rect x="95" y="34" width="70" height="16" rx="3" fill="#ffffff" stroke="#93c5fd"/>
      <text x="130" y="46" font-size="8.5" font-weight="bold" fill="#1e40af" text-anchor="middle">1. git push tag</text>

      <!-- Step 2 Arrow: App Git -> Jenkins Webhook -->
      <path d="M 272 73 L 272 100" fill="none" stroke="#dc2626" stroke-width="2" marker-end="url(#arrow-red)"/>
      <text x="290" y="90" font-size="8.5" font-weight="bold" fill="#dc2626">2. Webhook</text>

      <!-- Step 3 Arrow: Jenkins -> Docker Registry -->
      <path d="M 380 145 L 472 145 L 472 80" fill="none" stroke="#0284c7" stroke-width="2" marker-end="url(#arrow-sky)"/>
      <rect x="390" y="132" width="75" height="16" rx="3" fill="#ffffff" stroke="#7dd3fc"/>
      <text x="427.5" y="144" font-size="8.5" font-weight="bold" fill="#0369a1" text-anchor="middle">3. Push Image</text>

      <!-- Step 4 Arrow: Jenkins -> GitOps Repo -->
      <path d="M 380 200 L 665 200 L 665 80" fill="none" stroke="#8b5cf6" stroke-width="2" marker-end="url(#arrow-purple)"/>
      <rect x="520" y="188" width="115" height="16" rx="3" fill="#ffffff" stroke="#c4b5fd"/>
      <text x="577.5" y="200" font-size="8.5" font-weight="bold" fill="#6d28d9" text-anchor="middle">4. Update Manifest Tag</text>

      <!-- Step 5 Arrow: GitOps Repo -> Argo CD -->
      <path d="M 640 73 L 640 140" fill="none" stroke="#16a34a" stroke-width="2" marker-end="url(#arrow-green)"/>
      <text x="645" y="95" font-size="8.5" font-weight="bold" fill="#15803d">5. Poll / Sync</text>

      <!-- Step 6 Arrow: Registry -> K8s Pods -->
      <path d="M 450 73 L 450 140" fill="none" stroke="#0284c7" stroke-width="1.5" stroke-dasharray="3,3" marker-end="url(#arrow-sky)"/>
      <text x="400" y="95" font-size="8" fill="#0369a1">6. Pull image</text>

      <!-- Markers -->
      <defs>
        <marker id="arrow-blue" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0 0, 6 3, 0 6" fill="#2563eb"/></marker>
        <marker id="arrow-red" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0 0, 6 3, 0 6" fill="#dc2626"/></marker>
        <marker id="arrow-sky" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0 0, 6 3, 0 6" fill="#0284c7"/></marker>
        <marker id="arrow-purple" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0 0, 6 3, 0 6" fill="#8b5cf6"/></marker>
        <marker id="arrow-green" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0 0, 6 3, 0 6" fill="#16a34a"/></marker>
      </defs>
    </svg>
  </div>

  <div class="card" style="padding: 10px 14px; margin-top: 10px;">
    <strong style="font-size: 12.5px; color: #0f172a;">Step-by-Step Summary of the Flow:</strong>
    <ol style="margin: 4px 0 0 0; padding-left: 20px; font-size: 11.5px; color: #334155; line-height: 1.6;">
      <li><strong>Developer pushes tag:</strong> Developer completes feature, tags commit <span class="tag-pill">v1.2.0</span> and pushes to GitHub.</li>
      <li><strong>Git triggers Jenkins:</strong> GitHub fires an automated webhook notifying Jenkins of the new tag.</li>
      <li><strong>Jenkins builds & tests:</strong> Jenkins pulls code, verifies unit tests, and packages Docker image <span class="code-pill">app:v1.2.0</span> into Docker Hub.</li>
      <li><strong>Jenkins updates GitOps:</strong> Jenkins commits the updated tag (<span class="code-pill">image: app:v1.2.0</span>) to the Kubernetes Config repository.</li>
      <li><strong>Argo CD detects difference:</strong> Argo CD notices the config repo updated, pulls image <span class="code-pill">v1.2.0</span>, and updates Kubernetes Pods smoothly with zero downtime.</li>
    </ol>
  </div>

  <div class="page-footer">
    <span>CI/CD Visual Guide • Beginner Edition</span>
    <span>Page 3 of 4</span>
  </div>
</div>

<!-- PAGE 4: PUSH VS PULL & BEGINNER CHEATSHEET -->
<div class="page">
  <div class="header">
    <span class="badge">Best Practices & Reference</span>
    <h1>Why Argo CD + Jenkins? (Push vs. Pull Model)</h1>
    <p>Understanding modern GitOps vs traditional deployment scripts</p>
  </div>

  <div class="grid-2">
    <!-- Traditional Push -->
    <div class="card" style="background: #fff1f2; border: 1px solid #fecdd3;">
      <h3 style="margin: 0 0 4px 0; font-size: 13px; color: #9f1239;">❌ Traditional CI/CD (Push Model)</h3>
      <p style="margin: 0 0 6px 0; font-size: 11.5px; color: #475569;">
        Jenkins does everything: builds code AND directly logs into Kubernetes to deploy.
      </p>
      <!-- Mini Push SVG -->
      <svg viewBox="0 0 320 65" width="100%" height="65">
        <rect x="5" y="10" width="85" height="40" rx="4" fill="#fee2e2" stroke="#dc2626"/>
        <text x="47.5" y="32" font-size="10" font-weight="bold" fill="#991b1b" text-anchor="middle">Jenkins</text>
        <path d="M 95 30 L 210 30" stroke="#dc2626" stroke-width="2" marker-end="url(#arrow-red)"/>
        <text x="152.5" y="24" font-size="8.5" fill="#dc2626" text-anchor="middle">kubectl apply</text>
        <rect x="220" y="10" width="95" height="40" rx="4" fill="#ffffff" stroke="#cbd5e1"/>
        <text x="267.5" y="32" font-size="10" font-weight="bold" fill="#334155" text-anchor="middle">K8s Cluster</text>
      </svg>
      <ul style="margin: 4px 0 0 0; padding-left: 18px; font-size: 11px; color: #881337;">
        <li><strong>Security Risk:</strong> Production cluster credentials must be stored inside Jenkins.</li>
        <li><strong>Firewall Holes:</strong> Jenkins needs direct network access into internal cluster.</li>
        <li><strong>No Drift Detection:</strong> If someone manually alters a pod, Jenkins won't know.</li>
      </ul>
    </div>

    <!-- Modern GitOps Pull -->
    <div class="card" style="background: #f0fdf4; border: 1px solid #bbf7d0;">
      <h3 style="margin: 0 0 4px 0; font-size: 13px; color: #166534;">✅ Modern GitOps (Pull Model)</h3>
      <p style="margin: 0 0 6px 0; font-size: 11.5px; color: #475569;">
        Jenkins stops at Git. Argo CD lives inside the cluster and pulls desired state.
      </p>
      <!-- Mini Pull SVG -->
      <svg viewBox="0 0 320 65" width="100%" height="65">
        <rect x="5" y="10" width="85" height="40" rx="4" fill="#f5f3ff" stroke="#8b5cf6"/>
        <text x="47.5" y="32" font-size="10" font-weight="bold" fill="#6d28d9" text-anchor="middle">Git Repo</text>
        <path d="M 215 30 L 100 30" stroke="#16a34a" stroke-width="2" marker-end="url(#arrow-green)"/>
        <text x="157.5" y="24" font-size="8.5" fill="#16a34a" text-anchor="middle">Argo pulls</text>
        <rect x="220" y="10" width="95" height="40" rx="4" fill="#dcfce7" stroke="#16a34a"/>
        <text x="267.5" y="32" font-size="10" font-weight="bold" fill="#15803d" text-anchor="middle">Argo CD (In K8s)</text>
      </svg>
      <ul style="margin: 4px 0 0 0; padding-left: 18px; font-size: 11px; color: #14532d;">
        <li><strong>Maximum Security:</strong> Zero cluster credentials stored outside. No inbound ports.</li>
        <li><strong>Audit Trail:</strong> Every change is a Git commit with author, time, and diff.</li>
        <li><strong>Self-Healing:</strong> If someone manually modifies the cluster, Argo CD resets it!</li>
      </ul>
    </div>
  </div>

  <h2><span class="icon-badge">📋</span> Quick Cheatsheet for Beginners</h2>

  <table>
    <thead>
      <tr>
        <th style="width: 25%;">Stage / Tool</th>
        <th style="width: 35%;">Action or Command</th>
        <th style="width: 40%;">What Happens Behind the Scenes</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Local Dev</strong></td>
        <td><span class="code-pill">git commit -m "add feature"</span></td>
        <td>Saves snapshot to local history. Does NOT trigger any CI/CD yet.</td>
      </tr>
      <tr>
        <td><strong>Release Tag</strong></td>
        <td><span class="code-pill">git tag -a v1.0.0 -m "v1.0.0"</span><br><span class="code-pill">git push origin v1.0.0</span></td>
        <td>Creates an immutable release mark on Git remote. Triggers Jenkins webhook.</td>
      </tr>
      <tr>
        <td><strong>Jenkins (CI)</strong></td>
        <td><span class="code-pill">Jenkinsfile pipeline</span></td>
        <td>Runs automated unit tests. If tests pass, builds Docker container & pushes image.</td>
      </tr>
      <tr>
        <td><strong>Docker Image</strong></td>
        <td><span class="code-pill">myapp:v1.0.0</span></td>
        <td>Packaged artifact holding code, runtime & dependencies. Immutable snapshot.</td>
      </tr>
      <tr>
        <td><strong>Argo CD (CD)</strong></td>
        <td><span class="code-pill">argocd app sync</span> (automatic)</td>
        <td>Detects new manifest in GitOps repo. Performs rolling update on Kubernetes pods.</td>
      </tr>
    </tbody>
  </table>

  <div class="card" style="background: #f8fafc; border-left: 4px solid #f59e0b; margin-top: 12px;">
    <h3 style="margin: 0 0 4px 0; font-size: 12.5px; color: #92400e;">💡 5 Golden Rules for Beginners</h3>
    <ol style="margin: 0; padding-left: 18px; font-size: 11.5px; color: #334155; line-height: 1.5;">
      <li><strong>Git is the single source of truth:</strong> If it's not committed in Git, it shouldn't exist in production.</li>
      <li><strong>Never build images locally for production:</strong> Let Jenkins build them consistently in clean CI environments.</li>
      <li><strong>Never reuse Docker tags:</strong> Never use <code>latest</code> for production! Always use SemVer tags like <code>v1.0.0</code>.</li>
      <li><strong>Failing fast is good:</strong> If Jenkins fails a test, celebrate! The pipeline just saved you from a production outage.</li>
      <li><strong>Let Argo CD handle deployments:</strong> Developers shouldn't need SSH or direct Kubernetes cluster admin access.</li>
    </ol>
  </div>

  <div class="page-footer">
    <span>CI/CD Visual Guide • Beginner Edition</span>
    <span>Page 4 of 4</span>
  </div>
</div>

</body>
</html>
"""

html_path = "/tmp/cicd_guide.html"
pdf_path = "/home/tharuka/Documents/Tharuka/Personal/Projects/pawsLK/CICD_Beginners_Guide.pdf"

with open(html_path, "w") as f:
    f.write(html_content)

print("HTML written to:", html_path)

cmd = [
    "google-chrome",
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    f"--print-to-pdf={pdf_path}",
    "--no-pdf-header-footer",
    html_path
]

res = subprocess.run(cmd, capture_output=True, text=True)
print("Chrome return code:", res.returncode)
print("Chrome stderr:", res.stderr)

if os.path.exists(pdf_path):
    print("PDF generated successfully at:", pdf_path)
    print("Size:", os.path.getsize(pdf_path), "bytes")
else:
    print("PDF generation failed!")
