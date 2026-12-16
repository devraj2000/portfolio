(() => {
  const root = document.documentElement;
  const themeButtons = document.querySelectorAll('.theme-btn');
  const stored = localStorage.getItem('dr-portfolio-theme');
  const savedTheme = (stored === 'obsidian' || stored === 'midnight') ? stored : 'obsidian';

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    localStorage.setItem('dr-portfolio-theme', theme);
    themeButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themeValue === theme);
    });
  }

  applyTheme(savedTheme);
  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.themeValue));
  });

  // Mobile Menu
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  if (mobileBtn && mobileNav) {
    mobileBtn.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      mobileBtn.setAttribute('aria-expanded', String(open));
    });
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Copy Email
  const copyBtn = document.getElementById('copyEmailHero');
  const copyText = document.getElementById('copyEmailText');
  if (copyBtn && copyText) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('dvrj2580@gmail.com');
        const original = copyText.textContent;
        copyText.textContent = 'Copied to clipboard!';
        setTimeout(() => { copyText.textContent = original; }, 1800);
      } catch {
        window.location.href = 'mailto:dvrj2580@gmail.com';
      }
    });
  }

  // Cursor Glow
  const cursorGlow = document.getElementById('cursorGlow');
  if (cursorGlow && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('mousemove', (e) => {
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    }, { passive: true });
  }

  // Scroll Reveal
  const reveals = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  reveals.forEach((el) => observer.observe(el));

  // Hero Constellation Canvas
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  const mouse = { x: -9999, y: -9999 };
  const nodes = [];
  const NODE_COUNT = 46;

  function resize() {
    width = canvas.width = canvas.offsetWidth;
    height = canvas.height = canvas.offsetHeight;
  }

  function initNodes() {
    nodes.length = 0;
    for (let i = 0; i < NODE_COUNT; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 2 + 1.5
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const styles = getComputedStyle(root);
    const nodeColor = styles.getPropertyValue('--canvas-node').trim();
    const lineColor = styles.getPropertyValue('--canvas-line').trim();

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.x += n.vx;
      n.y += n.vy;

      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;

      const dxm = mouse.x - n.x;
      const dym = mouse.y - n.y;
      const distM = Math.hypot(dxm, dym);
      if (distM < 140) {
        n.x -= dxm * 0.008;
        n.y -= dym * 0.008;
      }

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = nodeColor;
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dist = Math.hypot(n.x - m.x, n.y - m.y);
        if (dist < 135) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.strokeStyle = lineColor;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => { resize(); initNodes(); });
  canvas.parentElement.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  }, { passive: true });
  canvas.parentElement.addEventListener('mouseleave', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  resize();
  initNodes();
  draw();

  // LeetCode Live Telemetry (with multi-endpoint fallback)
  const lcStatus = document.getElementById('leetcodeStatus');
  if (lcStatus) {
    const setLcStats = (total, easy, medium, hard, acceptance, rank) => {
      document.getElementById('lcTotal').textContent = total ?? '—';
      document.getElementById('lcEasy').textContent = easy ?? '—';
      document.getElementById('lcMedium').textContent = medium ?? '—';
      document.getElementById('lcHard').textContent = hard ?? '—';
      document.getElementById('lcAcceptance').textContent = acceptance != null ? `${acceptance}%` : '—';
      document.getElementById('lcRank').textContent = rank != null ? `#${Number(rank).toLocaleString()}` : '—';
      lcStatus.textContent = 'Live telemetry synced from LeetCode.';
    };

    fetch('https://leetcode-api-faisalshohag.vercel.app/1VQYUCEvKR')
      .then((res) => {
        if (!res.ok) throw new Error('Primary API failed');
        return res.json();
      })
      .then((data) => {
        if (data.errors || data.totalSolved == null) throw new Error('Invalid payload');
        const totalSubs = data.totalSubmissions?.[0]?.submissions || 0;
        const acSubs = data.matchedUserStats?.acSubmissionNum?.[0]?.submissions || 0;
        const acc = totalSubs > 0 ? ((acSubs / totalSubs) * 100).toFixed(1) : null;
        setLcStats(data.totalSolved, data.easySolved, data.mediumSolved, data.hardSolved, acc, data.ranking);
      })
      .catch(() =>
        fetch('https://alfa-leetcode-api.onrender.com/1VQYUCEvKR/solved')
          .then((res) => {
            if (!res.ok) throw new Error('Fallback API failed');
            return res.json();
          })
          .then((data) => {
            if (data.solvedProblem == null) throw new Error('Invalid fallback payload');
            setLcStats(data.solvedProblem, data.easySolved, data.mediumSolved, data.hardSolved, null, null);
          })
      )
      .catch(() => {
        lcStatus.textContent = 'Live API temporarily unavailable — click "View Profile" to open LeetCode directly.';
      });
  }

  // Floating AI Resume Assistant
  // Optional: paste your free Cloudflare Worker URL (Gemini/Groq proxy) below to enable live LLM responses.
  const AI_ENDPOINT = '';
  const aiToggle = document.getElementById('aiToggleBtn');
  const aiPanel = document.getElementById('aiPanel');
  const aiClose = document.getElementById('aiCloseBtn');
  const aiForm = document.getElementById('aiForm');
  const aiInput = document.getElementById('aiInput');
  const aiMessages = document.getElementById('aiMessages');
  const aiSuggestions = document.getElementById('aiSuggestions');

  if (aiToggle && aiPanel && aiForm) {
    const togglePanel = (open) => {
      aiPanel.hidden = !open;
      aiToggle.setAttribute('aria-expanded', String(open));
      if (open) aiInput.focus();
    };

    aiToggle.addEventListener('click', () => togglePanel(aiPanel.hidden));
    aiClose.addEventListener('click', () => togglePanel(false));

    const appendMsg = (text, who) => {
      const div = document.createElement('div');
      div.className = `ai-msg ${who === 'user' ? 'ai-user' : 'ai-bot'}`;
      div.textContent = text;
      aiMessages.appendChild(div);
      aiMessages.scrollTop = aiMessages.scrollHeight;
      return div;
    };

    const localResumeReply = (q) => {
      const s = q.toLowerCase();
      if (s.includes('experience') || s.includes('work') || s.includes('company') || s.includes('rapid') || s.includes('cognizant')) {
        return 'Devraj has 4.5+ years of experience: currently Senior Java Developer at Rapid Care Transcription (Apr 2025–Present) building AI healthcare platforms (ExpressCode, DOVE, ExpressEditor), previously Software Engineer at Cognizant (Dec 2021–Apr 2024) where he drove an 80% unit-test coverage uplift, and Linux Server Admin at Poornam Info Vision (2021).';
      }
      if (s.includes('stack') || s.includes('skill') || s.includes('java') || s.includes('react') || s.includes('tech')) {
        return 'Core stack: Java 11+ (Expert), Spring Boot, Spring Security, Microservices, REST APIs, React JS, MySQL/H2, AWS (EC2, S3, Lambda), Docker, Git/CI-CD, Salesforce (Apex, SOQL, LWC), JUnit/Mockito, SonarQube, and Gen-AI / Speech-to-Text APIs.';
      }
      if (s.includes('cert') || s.includes('aws') || s.includes('salesforce')) {
        return 'Certifications: AWS Certified Cloud Practitioner, Salesforce Certified Platform Developer I (2023), Generative AI Intermediate – Voyager (2023), Project Management Foundation – PMI (2024), and ADM RBP Junior Software Engineer (2021).';
      }
      if (s.includes('project') || s.includes('expresscode') || s.includes('dove')) {
        return 'Key projects: ExpressCode (AI-assisted ICD/CPT medical coding with HIPAA & RBAC), DOVE (AI clinical document review & PDC identification), ExpressEditor (Windows transcription backend with Google STT & IBM Watson), and Book-Store Distributed App at Cognizant.';
      }
      if (s.includes('edu') || s.includes('mba') || s.includes('b.tech') || s.includes('college')) {
        return 'Education: MBA in Information Technology from Amity University (Jan 2024–Feb 2026) and B.Tech. in Computer Engineering from Hooghly Engineering & Technology College (2017–2021).';
      }
      if (s.includes('contact') || s.includes('email') || s.includes('phone') || s.includes('hire') || s.includes('linkedin')) {
        return 'You can reach Devraj at dvrj2580@gmail.com, +91-6295733175, or on LinkedIn at linkedin.com/in/devraj-roy-13b360175/.';
      }
      if (s.includes('leetcode') || s.includes('dsa')) {
        return 'Check out Devraj\'s LeetCode profile at leetcode.com/u/1VQYUCEvKR/ — live stats are also displayed in the Skills section!';
      }
      return 'I can answer questions about Devraj\'s 4.5+ years of experience, Java/Spring Boot & React stack, AWS & Salesforce certifications, projects (ExpressCode, DOVE), education, or contact info!';
    };

    const handleQuestion = async (question) => {
      appendMsg(question, 'user');
      const thinking = appendMsg('Thinking...', 'bot');

      if (AI_ENDPOINT) {
        try {
          const res = await fetch(AI_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question })
          });
          if (res.ok) {
            const data = await res.json();
            if (data.reply) {
              thinking.textContent = data.reply;
              return;
            }
          }
        } catch {
          // Fall back to local resume Q&A
        }
      }
      thinking.textContent = localResumeReply(question);
    };

    aiForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = aiInput.value.trim();
      if (!q) return;
      aiInput.value = '';
      handleQuestion(q);
    });

    aiSuggestions.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => handleQuestion(btn.dataset.q));
    });
  }
})();
