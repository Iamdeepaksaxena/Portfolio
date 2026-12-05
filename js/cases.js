/* Case studies. Every fact below is taken from the project's own GitHub README. */
(function () {
  'use strict';
  var B = 'https://raw.githubusercontent.com/Iamdeepaksaxena/';
  var LY = 'LaYRA-Language-model-for-Yield-Reasoning-in-Agriculture';
  var C = {
    layra: {
      title: `LaYRA`, sub: `Language Model for Yield Reasoning in Agriculture`, readme: `https://github.com/Iamdeepaksaxena/` + LY,
      stats: [[`91.67%`, `DPO reward accuracy`], [`0.4478 → 0.8211`, `BERTScore F1 (DAPT → DPO)`], [`908`, `preference pairs`]],
      blocks: [
        [`Overview`, [[`p`, `LaYRA (Language Model for Yield Reasoning in Agriculture) is a domain-specific Large Language Model developed by fine-tuning TinyLlama/TinyLlama-1.1B-intermediate-step-1431k-3T through a three-stage training pipeline: Domain-Adaptive Pretraining (DAPT), Instruction Fine-Tuning (SFT) and Direct Preference Optimization (DPO).`],
          [`p`, `The model specializes in agricultural reasoning and question answering by learning domain-specific terminology, crop management, soil science, irrigation, fertilizers, pests, diseases and modern farming practices.`],
          [`img`, B + LY + `/main/assets/Architecture.png`, `Architecture (from the README)`]]],
        [`Features`, [[`ul`, [`Agriculture-specific Large Language Model`, `TinyLlama-1.1B based architecture`, `Domain-Adaptive Pretraining (DAPT)`, `Instruction Fine-Tuning (SFT)`, `Direct Preference Optimization (DPO)`, `Agricultural question answering`, `Crop and soil knowledge`, `Pest and disease understanding`, `Irrigation and fertilizer guidance`, `ROUGE and BERTScore evaluation`, `Parameter-Efficient Fine-Tuning (LoRA)`, `Hugging Face Transformers ecosystem`]]]],
        [`Training pipeline`, [[`table`, [`Stage`, `Dataset`, `Samples`], [
          [`Domain-Adaptive Pretraining (DAPT)`, `AnmolNimmala0/agri-slm-corpus`, `10,000`],
          [`Instruction Fine-Tuning (SFT)`, `KisanVaani/agriculture-qa-english-only`, `15,000`],
          [`Direct Preference Optimization (DPO)`, `Generated Preference Dataset`, `908 preference pairs`]]],
          [`img`, B + LY + `/main/assets/LaYRA_Training_Pipeline.png`, `Training pipeline (from the README)`]]],
        [`Model workflow`, [[`p`, `The workflow begins with an agricultural query, followed by prompt processing, tokenization, agriculture-specific reasoning using LaYRA, and natural language response generation.`],
          [`img`, B + LY + `/main/assets/Model_Workflow.png`, `Model workflow (from the README)`]]],
        [`Datasets`, [[`table`, [`Training stage`, `Dataset`], [[`Domain-Adaptive Pretraining`, `AnmolNimmala0/agri-slm-corpus`], [`Instruction Fine-Tuning`, `KisanVaani/agriculture-qa-english-only`], [`Direct Preference Optimization`, `Preference pairs generated from KisanVaani/agriculture-qa-english-only`]]],
          [`p`, `Detailed dataset documentation is available in data/dataset_description.md and data/dataset_sources.md.`]]],
        [`Training summary`, [[`table`, [`Training stage`, `Dataset`, `Epochs`, `Training loss`, `Training time`], [
          [`DAPT`, `AnmolNimmala0/agri-slm-corpus (10,000 samples)`, `5`, `1.7232`, `8h 16m 28s`],
          [`SFT`, `KisanVaani/agriculture-qa-english-only (15,000 samples)`, `2`, `0.1024`, `2h 12m 04s`],
          [`DPO`, `Generated Preference Dataset (908 pairs) derived from KisanVaani/agriculture-qa-english-only`, `2`, `0.4783`, `27m 10s`]]],
          [`p`, `Training highlight: the DPO stage achieved 91.67% reward accuracy, demonstrating successful preference alignment between preferred and rejected responses.`]]],
        [`Evaluation`, [[`p`, `LaYRA was evaluated using standard Natural Language Generation (NLG) metrics to assess semantic similarity and response quality across the different stages of fine-tuning.`],
          [`table`, [`Model`, `BERTScore F1`, `ROUGE-1`, `ROUGE-2`, `ROUGE-L`], [[`TinyLlama-DAPT`, `0.4478`, `0.0670`, `0.0121`, `0.0487`], [`TinyLlama-SFT`, `0.7019`, `0.1485`, `0.0519`, `0.1222`], [`TinyLlama-DPO`, `0.8211`, `0.1028`, `0.0185`, `0.0763`]]],
          [`p`, `The results demonstrate substantial improvements in semantic understanding after Instruction Fine-Tuning (SFT) and further enhancement through Direct Preference Optimization (DPO). While SFT achieves the highest ROUGE scores, DPO produces the best semantic similarity, reflected by the highest BERTScore.`],
          [`img`, B + LY + `/main/assets/ROUGE_and_BERT_F1_Score.png`, `ROUGE and BERTScore F1 (from the README)`],
          [`img`, B + LY + `/main/assets/ROUGE_Score_Comparison.png`, `ROUGE score comparison (from the README)`]]],
        [`Technology stack`, [[`table`, [`Category`, `Technologies`], [[`Programming language`, `Python`], [`Deep learning`, `PyTorch`], [`LLM framework`, `Hugging Face Transformers`], [`Fine-tuning`, `PEFT (LoRA)`], [`Preference alignment`, `TRL (DPO)`], [`Dataset library`, `Hugging Face Datasets`], [`Evaluation`, `ROUGE, BERTScore F1`], [`Kaggle`, `Jupyter Notebook`]]]]],
        [`Training environment`, [[`p`, `LaYRA was trained using Kaggle Notebooks with the following computational resources.`], [`table`, [`Resource`, `Specification`], [[`Platform`, `Kaggle Notebooks`], [`GPU`, `Tesla T4 2X`], [`GPU memory`, `15 GB × 2 (30 GB total VRAM)`], [`CPU`, `4 vCPUs`], [`CPU memory`, `30 GB RAM`], [`Disk memory`, `57.6 GB`]]]]],
        [`Repository structure`, [[`code`, `LaYRA/
├── notebooks/   01_domain_adaptive_pretraining.ipynb
│                02_instruction_finetuning.ipynb
│                03_preference_alignment_dpo.ipynb
│                04_model_evaluation.ipynb
├── data/        dataset_description.md, dataset_sources.md
├── assets/      Architecture, training pipeline, workflow and metric charts
├── metrics/     evaluation CSVs and evaluation_summary.md
├── examples/    sample_questions.md, sample_outputs.md, comparison.md
├── LICENSE
├── README.md
└── requirements.txt`]]],
        [`Project notebooks`, [[`table`, [`Notebook`, `Description`], [[`01_domain_adaptive_pretraining.ipynb`, `Domain-Adaptive Pretraining`], [`02_instruction_finetuning.ipynb`, `Supervised Instruction Fine-Tuning`], [`03_preference_alignment_dpo.ipynb`, `Direct Preference Optimization`], [`04_model_evaluation.ipynb`, `Model Evaluation`], [`05_inference_demo.ipynb`, `Inference Examples`]]]]],
        [`License`, [[`p`, `Licensed under the Apache License 2.0.`]]]
      ]
    },
    travelmind: {
      title: `TravelMind`, sub: `Multi-Agent AI Travel Planner`, readme: `https://github.com/Iamdeepaksaxena/TravelMind-Multi-Agent-AI-Travel-Planner`, live: `https://travel-mind-multi-agent-ai-travel-p.vercel.app`,
      stats: [[`77 / 78`, `trip requests planned (98.7%)`], [`19 / 20`, `invalid requests refused (95%)`], [`368`, `offline unit tests`]],
      blocks: [
        [`Overview`, [[`p`, `TravelMind is an end-to-end multi-agent AI platform that automates travel planning. Specialised agents (built with LangGraph) check flights and fares, hotels, weather and exchange rates in parallel, then a planner agent (an LLM served by Groq) writes a complete trip plan. You can keep chatting in the same thread to change the date, the budget or the length of the trip.`],
          [`p`, `The backend is FastAPI with PostgreSQL for saved trips, and the web UI is plain HTML, CSS and JavaScript with an interactive 3D globe that draws your flight route. It is ready to deploy on Vercel.`],
          [`img`, B + `TravelMind-Multi-Agent-AI-Travel-Planner/main/assets/System_architecture.png`, `System architecture (from the README)`]]],
        [`Screenshots`, [[`p`, `The README shows the trip summary, flights, hotels and weather views, and links a demo video.`],
          [`img`, B + `TravelMind-Multi-Agent-AI-Travel-Planner/main/assets/TripSummary.png`, `Trip summary (from the README)`],
          [`img`, B + `TravelMind-Multi-Agent-AI-Travel-Planner/main/assets/FlightDetails.png`, `Flights (from the README)`],
          [`img`, B + `TravelMind-Multi-Agent-AI-Travel-Planner/main/assets/HotelDetails.png`, `Hotels (from the README)`],
          [`img`, B + `TravelMind-Multi-Agent-AI-Travel-Planner/main/assets/WeatherDetails.png`, `Weather (from the README)`]]],
        [`Features`, [[`ul`, [
          `3D globe UI: drag to spin it; when you plan a trip it flies to your route and animates a flight arc from origin to destination.`,
          `Parallel multi-agent pipeline: flights, hotels, weather and currency agents run at the same time, then one planner writes the final answer (streamed live).`,
          `Chat-style follow-ups: after a plan, ask for another date, a cheaper stay or one more day in the same conversation; questions are answered from the saved plan.`,
          `Boarding-pass flight cards (outbound and return, with the other flights of the same day), hotel cards with Map and Website buttons, weather tiles and an exchange-rate card.`,
          `Private trip history: every browser gets its own saved trips; nobody sees anyone else's.`,
          `Honest by design: it refuses what it cannot do instead of inventing an answer.`,
          `Tested: 368 offline unit tests, an API health-check script and a live evaluation script.`]]]],
        [`How it works`, [[`ol`, [
          `Understand and validate. Rules plus one LLM call turn the message into a trip (origin, destination, dates or month, trip length, budget). Past dates, fictional places and non-trip messages are refused here, before any API is used.`,
          `Four agents run in parallel (LangGraph): flight_agent, hotel_agent, weather_agent and currency_agent. They call APIs directly; no LLM is involved in fetching data.`,
          `final_agent (LLM) writes the plan from the fetched data only, streamed to the browser token by token.`,
          `PostgreSQL keeps the LangGraph checkpoints and a per-browser trip history, which is what makes follow-up chat possible.`]]]],
        [`Safeguards (no made-up answers)`, [[`table`, [`Situation`, `What TravelMind does`], [
          [`Date in the past, or an impossible date (31 Feb)`, `Refuses with a clear reason (HTTP 400)`],
          [`Not a trip request, a fictional place (Atlantis, Narnia), same origin and destination`, `Refuses before using any API`],
          [`Only a month is given (January 2027)`, `Never invents a day; plans for the month and links to month-wide fare search`],
          [`Exact date that is today or tomorrow`, `Shows real live flights`],
          [`Any later date or a month`, `Does not show today's flights as if they matched. Shows an outbound and a return flight (return = trip length later) with airline, flight number, departure time, stops, duration and fare, chosen for your date or, for a month, the cheapest outbound + return together (suggested date). No data for your date: the nearest day with a flight. No data at all: a note with real Google Flights / Skyscanner links`],
          [`Weather for a future trip`, `Shows the typical weather of that month (average of past years, never a fake forecast)`],
          [`Hotels`, `Shows only the name and address returned by the API; no invented prices or amenities`],
          [`LLM or API temporarily down`, `Says the planner is unavailable (HTTP 503) instead of guessing`]]]]],
        [`Tech stack`, [[`table`, [`Layer`, `Technology`], [
          [`Agents / orchestration`, `LangGraph`], [`LLM`, `Groq (openai/gpt-oss-120b, falls back to gpt-oss-20b when rate-limited)`], [`Backend`, `FastAPI, Uvicorn`], [`Database`, `PostgreSQL (LangGraph checkpoints + trip history)`],
          [`Live data`, `AviationStack (live flights, today and tomorrow), Travelpayouts (day-by-day fares), Geoapify (hotels, geocoding), WeatherAPI (current weather), Open-Meteo (typical monthly weather), open.er-api.com (currency)`],
          [`Frontend`, `HTML, CSS, vanilla JavaScript, canvas 3D globe (no frameworks)`], [`Hosting`, `Vercel (static UI + Python serverless function)`], [`CI/CD (optional)`, `Jenkins + SonarQube`]]]]],
        [`API`, [[`table`, [`Method`, `Endpoint`, `Description`], [
          [`POST`, `/api/travel`, `Plan a trip; returns the finished plan as JSON.`],
          [`POST`, `/api/travel/stream`, `Same, streamed as newline-delimited JSON events (intent, route, node, token, final, error). Send the thread_id of an earlier plan to continue that chat.`],
          [`GET`, `/api/threads`, `The current browser's saved trips`], [`GET`, `/api/threads/{id}`, `One saved trip (only if it belongs to this browser)`], [`GET`, `/api/health`, `Health check`]]],
          [`p`, `The browser sends an anonymous X-Client-Id header (generated once and kept in localStorage) so each browser only sees its own trips. Errors always look like {"success": false, "error": "..."}: 400 means the request can't be planned (the message says why), 503 means the planner is temporarily unavailable.`]]],
        [`Testing and evaluation`, [[`ul`, [
          `python -m pytest runs 368 offline unit tests (date rules, request validation, follow-ups, routing, fares, weather, currency, hotels) in a couple of seconds.`,
          `python scripts/check_apis.py calls every external service once and reports which ones work.`,
          `python scripts/evaluate.py runs 98 real queries (78 trip requests in many phrasings and 20 requests that must be refused) through the live system and writes eval_results.json. It counts LLM tokens and stops before Groq's daily limit; run it again later and it resumes where it stopped.`]],
          [`p`, `Last full run on the author's own test set: 77 of 78 trip requests produced a complete plan (98.7%) and 19 of 20 invalid requests were correctly refused (95%). The two misses were bugs found by this run and fixed afterwards. "Complete" means no error and all six plan sections present; it does not grade the quality of the writing.`]]],
        [`Project structure`, [[`code`, `TravelMind-Multi-Agent-AI-Travel-Planner/
├── agent/            agent.py (LangGraph pipeline, LLM setup, saved trips, follow-up chat)
│                     validation.py (request understanding, follow-up merging, refusal rules)
├── api/index.py      Vercel serverless entrypoint
├── assets/           screenshots, diagrams, Jenkins / LangSmith / SonarQube images, demo video
├── backend/fastapi.py   FastAPI app (API + serves public/ locally)
├── common/           custom_exceptions.py, logger.py
├── custom_jenkins/Dockerfile   Jenkins image (with Docker)
├── public/           web UI: index.html, styles.css, app.js, globe.js, globe-data.js, parsers.js
├── scripts/          deploy_ec2.sh, check_apis.py, evaluate.py, make_land_mask.py
├── tests/            pytest suite (offline, no API keys needed)
├── tools/            currency_tool, fare_tool, flight_tool, maps_tool, weather_tool
├── Dockerfile        the app image (used by the EC2 deploy)
├── Jenkinsfile
├── pytest.ini, requirements.txt, requirements-dev.txt, setup.py, vercel.json
└── README.md`]]],
        [`Run it locally`, [[`ol`, [
          `Clone the repository and create a virtual environment (python -m venv venv).`,
          `Install dependencies: pip install -r requirements.txt`,
          `Create a .env file with GROQ_API_KEY, DATABASE_URL (PostgreSQL), WEATHER_API_KEY, GEOAPIFY_API_KEY, AVIATIONSTACK_API_KEY and TRAVELPAYOUTS_TOKEN. Optional: DEFAULT_ORIGIN_IATA, GROQ_MODEL, GROQ_FALLBACK_MODEL, LANGSMITH_TRACING.`,
          `Check that every API works: python scripts/check_apis.py`,
          `Run: uvicorn backend.fastapi:app --reload and open http://localhost:8000. The FastAPI backend also serves the web UI, so there is only one terminal to run.`,
          `Optional tests: pip install -r requirements-dev.txt, then python -m pytest`]],
          [`p`, `Free-tier limits noted in the README: Groq allows about 200,000 tokens per model per day (one plan uses roughly 2,500), and AviationStack's free plan only returns live flights from today until tomorrow.`]]],
        [`Deploy to Vercel`, [[`p`, `The UI in public/ is served as static files and the FastAPI app runs as a serverless function (api/index.py), so one Vercel project hosts everything.`],
          [`ol`, [`Push the repository to GitHub and import it in Vercel (framework preset: Other; leave build command and output directory empty).`, `Add the environment variables (GROQ_API_KEY, DATABASE_URL, WEATHER_API_KEY, GEOAPIFY_API_KEY and AVIATIONSTACK_API_KEY are required; TRAVELPAYOUTS_TOKEN is recommended; DEFAULT_ORIGIN_IATA, GROQ_MODEL and GROQ_FALLBACK_MODEL are optional; LANGSMITH_TRACING=false is recommended).`, `Deploy, then open /api/health on the deployed app, which should return {"status":"ok"...}, and try a trip.`]],
          [`ul`, [`Use a database that stays online, such as Neon or Supabase; Render's free PostgreSQL expires after a short time.`, `A plan takes about 20 to 30 seconds; the function is configured with maxDuration: 60 in vercel.json (the Hobby plan maximum).`, `Anyone with the URL can use the API keys, so add rate limiting or authentication before sharing it widely.`]]]],
        [`CI/CD with Jenkins and SonarQube`, [[`p`, `The README documents a full pipeline, set up on Ubuntu via WSL with Docker Engine:`],
          [`ul`, [
            `Jenkins runs in a Docker container (image jenkins-dind, built from custom_jenkins/Dockerfile) with Python installed inside it, and is connected to GitHub with a personal access token (repo and repo_hook permissions).`,
            `A pipeline job runs the Jenkinsfile. The stages are Clone → Run Tests → SonarQube → Deploy. Out of the box it only clones, tests and scans, so it runs without any hosting account; deploying is opt-in.`,
            `SonarQube runs in its own container (sonarqube-dind) for code-quality analysis. Jenkins uses the SonarScanner and SonarQualityGates plugins, and both containers share a Docker network (dind-network) so the Jenkinsfile can reach SonarQube by container name.`,
            `Run Tests: the offline pytest suite runs inside the Jenkins container, and a failing test stops the pipeline before anything is deployed.`,
            `Deploy to Vercel: a Vercel Deploy Hook is stored as a Jenkins secret; the stage calls it, then checks /api/health of the live site until it answers (up to 3 minutes).`,
            `Deploy to AWS EC2: the app runs as one Docker container on a small EC2 server (Ubuntu 24.04 LTS, free-tier eligible type, Elastic IP). Jenkins connects over SSH and runs scripts/deploy_ec2.sh, which pulls the latest code, rebuilds the image, replaces the container and waits for /api/health. This stage is commented out in the Jenkinsfile until the server exists.`,
            `Triggering: because a Jenkins running inside WSL cannot be reached by a GitHub webhook, the job uses Build Triggers → Poll SCM with H/5 * * * *.`,
            `Clean up: terminate the EC2 instance and release the Elastic IP when done with the demo, and set a Budget alert in AWS Billing.`]]]]
      ]
    },
    jobflow: {
      title: `JobFlow`, sub: `AI job-hunting orchestrator for Claude Code`, readme: `https://github.com/Iamdeepaksaxena/JobHunt`,
      stats: [[`5`, `job sites`], [`2`, `Excel sheets (Jobs, Contacts)`], [`0`, `auto-applies`]],
      blocks: [
        [`Overview`, [[`p`, `Give it your resume and what you want. It searches LinkedIn (jobs and hiring posts by people), Naukri, Wellfound, Foundit and Instahyre, keeps only the jobs that fit you, puts them in an Excel sheet with the apply link, and finds HR / team emails for every company.`],
          [`p`, `It is not a fixed scraper. Job sites change all the time, so Claude Code drives the sites live on each run, reads what is really there and adapts. A few small fixed tools handle the parts that never change (logins, browser, Excel, email checks).`]]],
        [`What it never does`, [[`p`, `Apply to jobs, send emails, message or follow anyone, or type / store your passwords.`]]],
        [`What you need`, [[`ul`, [`Claude Code (the folder is meant to be opened in it)`, `Python 3.10+ and Chromium`, `Accounts on the sites you want to use: LinkedIn, Naukri and Wellfound need a one-time login; Foundit and Instahyre need none`, `Developed and tested on Windows 11. The tools are written to also work on macOS / Linux, but that is untested.`]]]],
        [`Quick start`, [[`ol`, [
          `Get the folder and open it in Claude Code.`,
          `Install: pip install -r requirements.txt, then python -m playwright install chromium`,
          `Tell it who you are: put your resume (PDF, DOCX or text) in the resume/ folder and run /setup. Claude reads your resume, asks a few short questions (target roles, cities, experience level, how far back to search, deal-breakers) and writes PROFILE.md (who you are and what you want) and rules.yaml (search settings).`,
          `Log in once per site (you type the password in the browser window; nothing else ever sees it): python tools/login.py all`,
          `Run it: /jobhunt for all sites plus emails; /jobhunt days=3 to look back 3 days for one run; /jobhunt linkedin naukri for only some sites; /jobhunt emails only to find emails for jobs already in the sheet.`]],
          [`p`, `Claude prints each kept job live and ends with a report. The results are in a new folder under trackers/ with its JobTracker.xlsx.`]]],
        [`What you get`, [[`ul`, [
          `Sheet "Jobs": Applied (No/Yes/Skipped dropdown), job title, company, location, experience, source, posted, apply link, HR name, HR email, email status, other company email, and Notes (Strong | Good | Stretch: why it fits you).`,
          `Sheet "Contacts": up to 10 people per company, HR people first, with the best email for each and its status.`,
          `Your own edits to Applied and Notes are kept on the next run.`]]]],
        [`Settings you change`, [[`table`, [`Setting (rules.yaml)`, `Meaning`], [
          [`posted_within_days`, `How far back: 1, 3, 7, 15 or 30 (or /jobhunt days=3 for one run)`],
          [`experience_max`, `Most years of experience a job may ask`],
          [`keywords, locations, exclude_words, skip_topics`, `What and where to search, what to skip`],
          [`sources`, `Turn a site on or off`],
          [`emails.max_emails_per_company`, `Hard limit of addresses per company (default 10, HR people first)`]]],
          [`p`, `The people part lives in PROFILE.md.`]]],
        [`How it works`, [[`flow`, [`/jobhunt`, `Claude reads PROFILE.md + resume + rules.yaml + PIPELINE.md`, `Helpers run in parallel, one per site (each follows runbooks/<site>.md)`, `Every kept job is written by tools/sheet.py into JobTracker.xlsx`, `Email helper: LinkedIn people (HR first) → likely addresses → mail-server check`, `Report: found / skipped and why / could not verify`]],
          [`table`, [`Folder / file`, `What it is`], [
            [`PROFILE.md, resume/`, `You (private)`], [`rules.yaml`, `Search settings`], [`PIPELINE.md`, `The whole run, step by step, written once (Claude follows it)`], [`CLAUDE.md`, `Guardrails and tool reference`],
            [`runbooks/`, `What works on each site today (Claude updates these when a site changes)`],
            [`tools/`, `login.py (logins), pw.py + browserd.py (one reusable browser window per site), sheet.py (the only Excel writer), emailtools.py (domains, patterns, mail-server check), keepalive.py (keeps logins fresh)`],
            [`trackers/`, `One folder per run with JobTracker.xlsx, rules_snapshot.yaml, report.md and runs/`], [`data/`, `Saved logins and cookies (private, never share)`]]]]],
        [`Honest limits (from the README)`, [[`ul`, [
          `Few matches is normal. Rules are strict (role, city, posting date, years of experience, skills); a day's search often yields a handful of jobs.`,
          `Sites differ. Instahyre shows no posted date (jobs are kept and marked "date unknown"). Wellfound may block automation. LinkedIn rate-limits, so Claude goes slowly and stops on a captcha. Naukri's login token lasts about an hour but renews itself while you use the site.`,
          `Emails are guesses until checked. Claude builds likely addresses from names and asks the company's mail server whether each exists. If your internet provider blocks port 25 the status says "unverified"; a "catch-all" server accepts every address, so it cannot be verified either.`,
          `Optional, on Windows: python tools/keepalive.py naukri wellfound refreshes sessions; schedule it every 30 minutes with Task Scheduler (cron on macOS / Linux). It never logs in; if a login has ended it writes data/NEEDS_LOGIN.txt.`,
          `If Excel has the sheet open, new rows go to JobTracker_pending.xlsx; close Excel and run python tools/sheet.py sync.`]]]],
        [`Privacy and respect for the sites`, [[`p`, `Sessions are saved as files in data/ (browser profiles and cookie files). They work like a password for those accounts and are not encrypted. .gitignore already excludes data/, resume/, PROFILE.md and JobTracker*.xlsx, and they should never be shared.`],
          [`p`, `Use it for your own job search at a human pace, check each site's terms, and do not use it for bulk scraping or reselling data.`]]],
        [`Tech stack`, [[`chips`, [`Claude Code`, `Python 3.10+`, `Playwright / Chromium`, `Excel (JobTracker.xlsx)`, `rules.yaml`]]]]
      ]
    },
    factcheck: {
      title: `Fact-Checking Web App`, sub: `AI "Truth Layer" for documents`, readme: `https://github.com/Iamdeepaksaxena/Fact-Checking-Web-App`,
      stats: [[`3`, `verdict classes`], [`PDF`, `input`], [`Live`, `web cross-check`]],
      blocks: [
        [`Overview`, [[`p`, `A Streamlit-based AI-powered fact-checking system that reads PDFs, extracts factual claims, and verifies them using live web data. The goal is to detect outdated, false, or unsupported claims in marketing or informational content.`],
          [`img`, B + `Fact-Checking-Web-App/main/assets/Image1.png`, `App screenshot (from the README)`]]],
        [`Problem statement`, [[`p`, `Modern marketing and content often contains:`], [`ul`, [`Outdated statistics`, `Hallucinated AI-generated claims`, `Misleading financial / technical data`]], [`p`, `This tool acts as a "Truth Layer", automatically verifying claims against live web data.`]]],
        [`Features`, [[`ul`, [
          `PDF upload interface (Streamlit).`,
          `Automatic claim extraction: stats, dates, financial figures and technical claims.`,
          `Live web verification: cross-checks claims using web search / APIs.`,
          `Claim classification: Verified (matches real data), Inaccurate (partially correct / outdated), False (no supporting evidence).`,
          `Structured report output with a clear breakdown of all claims.`,
          `Fast and lightweight pipeline.`]]]],
        [`System architecture`, [[`flow`, [`PDF upload`, `Text extraction (PyPDF / pdfminer)`, `Claim extraction (LLM / NLP rules)`, `Web search (Google / SerpAPI / Tavily)`, `Verification engine`, `Result classification`, `Streamlit dashboard output`]]]],
        [`Tech stack`, [[`table`, [`Part`, `Technology`], [[`Frontend`, `Streamlit`], [`Backend`, `Python`], [`AI / NLP`, `OpenAI / LLM-based extraction`], [`PDF processing`, `PyPDF2`], [`Deployment`, `Streamlit Cloud`]]]]],
        [`Project structure`, [[`code`, `fact-checking-app/
├── app.py                  main Streamlit app
├── utils/
│   ├── pdf_extractor.py    extract text from PDF
│   ├── claim_extractor.py  extract factual claims
│   └── verifier.py         web verification logic
├── requirements.txt
├── .env
├── README.md
└── assets/`]]],
        [`Setup`, [[`ol`, [`Clone the repository and create a virtual environment.`, `Install dependencies: pip install -r requirements.txt`, `Create a .env file with OPENAI_API_KEY.`, `Run the app: streamlit run app.py`]]]],
        [`Planned improvements (from the README)`, [[`ol`, [`Real-time browser agent (instead of static API search)`, `Multi-source credibility scoring`, `Browser automation (Playwright)`, `Citation-backed report generation (PDF export)`, `GEO analytics integration (LLM visibility tracking product extension)`]]]],
        [`Tech stack summary`, [[`chips`, [`Streamlit`, `Python`, `OpenAI / LLM extraction`, `PyPDF2`, `Streamlit Cloud`]]]]
      ]
    },
    churn: {
      title: `Customer Churn Prediction`, sub: `End-to-end ML + MLOps pipeline`, readme: `https://github.com/Iamdeepaksaxena/Customer-Churn-Prediction-MLOps`,
      stats: [[`86.23%`, `XGBoost accuracy`], [`94.08%`, `ROC-AUC`], [`89.47%`, `precision`]],
      blocks: [
        [`Overview`, [[`p`, `An end-to-end Machine Learning + MLOps project that predicts whether a customer is likely to churn. It demonstrates a complete production-ready ML workflow:`],
          [`ul`, [`Data ingestion and validation`, `Data preprocessing`, `Feature engineering`, `Model training and comparison`, `Model evaluation`, `Experiment tracking using MLflow`, `Pipeline automation using DVC`, `CI/CD automation using GitHub Actions`, `Containerization using Docker`, `Model deployment using Flask API`]],
          [`img`, B + `Customer-Churn-Prediction-MLOps/main/assets/Customer_churn_ui.png`, `Prediction UI (from the repository assets)`]]],
        [`Model retraining`, [[`p`, `The model was retrained after 10 months to validate that the MLOps pipeline was working correctly. The retraining process was tested successfully using the existing dataset.`]]],
        [`Project workflow`, [[`flow`, [`Customer data`, `Data ingestion`, `Data preprocessing`, `Feature engineering`, `Model training`, `Model evaluation`, `MLflow experiment tracking`, `Flask deployment`, `Docker container`, `CI/CD pipeline`]]]],
        [`Project structure`, [[`code`, `Customer-Churn-Prediction-MLOps/
├── .github/workflows/ci-cd.yml   GitHub Actions CI/CD pipeline
├── .dvc
├── data/Telcom Data.csv          customer churn dataset
├── models/                       trained ML models
├── reports/                      model evaluation reports
├── src/
│   ├── data_ingestion.py         data loading pipeline
│   ├── data_preprocessing.py     data cleaning and transformation
│   ├── feature_engineering.py    feature creation
│   ├── model_building.py         model training pipeline
│   └── model_evaluation.py       performance evaluation
├── templates/                    index.html (prediction UI), result.html (result page)
├── static/css/style.css
├── app.py                        Flask application
├── Dockerfile                    Docker configuration
├── dvc.yaml                      DVC pipeline configuration
├── params.yaml                   model parameters
├── mlflow.db                     MLflow tracking database
└── requirements.txt`]]],
        [`Reproducible pipeline with DVC`, [[`p`, `DVC (Data Version Control) creates a reproducible machine learning pipeline. Run the complete pipeline with dvc repro and visualize it with dvc dag.`], [`flow`, [`data_ingestion`, `data_preprocessing`, `feature_engineering`, `model_building`, `model_evaluation`]],
          [`img`, B + `Customer-Churn-Prediction-MLOps/main/assets/mlflow_dashboard.png`, `MLflow dashboard (from the repository assets)`]]],
        [`Models compared`, [[`p`, `The project experiments with multiple classification algorithms to identify the model that performs best for customer churn prediction: K-Nearest Neighbors (KNN), Support Vector Classifier (SVC), Logistic Regression, Decision Tree, Random Forest and XGBoost. Each was evaluated on Accuracy, Precision, Recall and ROC-AUC.`],
          [`table`, [`Model`, `Accuracy`, `Precision`, `Recall`, `ROC-AUC`], [
            [`KNN`, `75.94%`, `80.00%`, `69.18%`, `83.55%`], [`SVC`, `81.93%`, `82.76%`, `80.68%`, `81.93%`], [`Logistic Regression`, `78.21%`, `75.61%`, `83.29%`, `86.79%`],
            [`Decision Tree`, `80.53%`, `82.64%`, `77.29%`, `85.64%`], [`Random Forest`, `85.22%`, `86.49%`, `83.48%`, `93.34%`], [`XGBoost (selected)`, `86.23%`, `89.47%`, `82.13%`, `94.08%`]]],
          [`p`, `The README notes that these values are based on the evaluation results obtained during model experimentation.`]]],
        [`Final model: XGBoost`, [[`p`, `XGBoost was selected as the final model because it achieved the highest accuracy (86.23%), the highest precision (89.47%), the highest ROC-AUC (94.08%) and a competitive recall (82.13%). Although Random Forest achieved a slightly higher recall of 83.48%, XGBoost performed better overall across the other major evaluation metrics, giving the best overall balance of predictive performance for this project.`],
          [`p`, `XGBoost is a powerful gradient-boosting algorithm that works particularly well with structured / tabular datasets and can capture complex relationships between customer features and churn behavior. The README is explicit that XGBoost is not universally better than every other algorithm: performance depends on the dataset, feature engineering, hyperparameters and evaluation criteria, and for this dataset it produced the best overall results among the evaluated models. Evaluation reports and metrics are stored in reports/.`]]],
        [`Evaluation metrics`, [[`ul`, [`Accuracy: the percentage of total predictions that were classified correctly.`, `Precision: how many customers predicted as churners actually belonged to the churn class.`, `Recall: how many of the actual churners were correctly identified by the model.`, `ROC-AUC: how effectively the model distinguishes between customers who churn and customers who do not; a higher AUC generally indicates better classification ability across different decision thresholds.`]]]],
        [`Experiment tracking with MLflow`, [[`ul`, [`Tracking model experiments`, `Logging parameters`, `Recording evaluation metrics`, `Comparing different models`]], [`p`, `Run the MLflow UI with mlflow ui and open http://127.0.0.1:5000.`]]],
        [`Flask application`, [[`p`, `Start it with python app.py. The application provides a web interface where customer details can be entered to predict churn probability.`]]],
        [`Docker deployment`, [[`code`, `docker build -t customer-churn-prediction .
docker run -p 5000:5000 customer-churn-prediction`]]],
        [`CI/CD pipeline (GitHub Actions)`, [[`p`, `Continuous Integration is triggered on every push and pull request. The pipeline installs dependencies, runs code quality checks, runs automated tests and validates the project build.`],
          [`p`, `Continuous Deployment runs after a successful CI: the Docker image is built automatically, pushed to DockerHub (itsdeepakkumar/customer_churn) and a deployment-ready container is generated. GitHub Actions authenticates with two repository secrets, DOCKER_USERNAME and DOCKER_PASSWORD.`]]],
        [`Tech stack`, [[`table`, [`Area`, `Tools`], [[`Programming`, `Python`], [`Machine learning`, `Scikit-learn, XGBoost, Pandas, NumPy`], [`MLOps`, `DVC, MLflow, GitHub Actions, Docker`], [`Deployment`, `Flask, HTML/CSS`], [`Version control`, `Git, GitHub`]]]]],
        [`Key highlights`, [[`ul`, [`End-to-end ML pipeline automation`, `Reproducible experiments using DVC`, `Model tracking with MLflow`, `Automated CI/CD workflow`, `Dockerized ML application`, `Production-style project structure`]]]]
      ]
    },
    movie: {
      title: `Movie Recommendation Engine`, sub: `RAG-based, explainable movie suggestions`, readme: `https://github.com/Iamdeepaksaxena/Advanced-Movie-Recommendation-Engine`,
      stats: [[`RAG`, `retrieval-augmented`], [`GPT-4o-mini`, `reasoning model`], [`Gradio`, `interface`]],
      blocks: [
        [`Overview`, [[`p`, `An advanced AI movie recommendation engine built with LangChain, OpenAI, HuggingFace Embeddings and Gradio, delivering context-aware, intelligent and explainable movie suggestions using Retrieval-Augmented Generation (RAG).`],
          [`img`, B + `Advanced-Movie-Recommendation-Engine/main/assets/image.png`, `App screenshot (from the README)`]]],
        [`Features`, [[`ul`, [`Intelligent movie suggestions based on natural language input`, `Uses LangChain and OpenAI GPT-4o-mini for reasoning`, `HuggingFace Embeddings + Chroma vector store for semantic search`, `Simple, interactive Gradio interface`, `Works directly from your movies.csv dataset`]]]],
        [`Installation`, [[`ol`, [`Clone the repository.`, `Create a virtual environment (recommended).`, `Install dependencies: pip install -r requirements.txt`, `Create a .env file in the project root with OPENAI_API_KEY.`, `Run the app: python recommendation.py`]]]],
        [`Tech stack`, [[`chips`, [`LangChain`, `OpenAI GPT-4o-mini`, `HuggingFace Embeddings`, `Chroma`, `Gradio`]]]]
      ]
    }
  };

  var modal = document.getElementById('cs-modal'), content = document.getElementById('cs-content');
  if (!modal) return;
  var panel = modal.querySelector('.cs-panel'), lastBtn = null;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  function render(id) {
    var d = C[id]; content.textContent = '';
    var card = document.getElementById('pj-' + id);
    var acc = card ? getComputedStyle(card).getPropertyValue('--ca') : '';
    if (acc) panel.style.setProperty('--ca', acc);
    content.appendChild(el('span', 'cs-eyebrow', 'Case study'));
    var h = el('h2', 'cs-h', d.title); h.id = 'cs-title'; content.appendChild(h);
    content.appendChild(el('p', 'cs-sub', d.sub));
    var st = el('div', 'cs-stats');
    d.stats.forEach(function (s) { var b = el('div', 'cs-stat'); b.appendChild(el('b', '', s[0])); b.appendChild(el('small', '', s[1])); st.appendChild(b); });
    content.appendChild(st);
    d.blocks.forEach(function (sec) {
      var s = el('section', 'cs-sec'); s.appendChild(el('h3', '', sec[0]));
      sec[1].forEach(function (b) {
        var k = b[0];
        if (k === 'p') s.appendChild(el('p', '', b[1]));
        else if (k === 'ul' || k === 'ol') { var l = el(k); b[1].forEach(function (x) { l.appendChild(el('li', '', x)); }); s.appendChild(l); }
        else if (k === 'code') { var pre = el('pre', 'cs-code'); pre.appendChild(el('code', '', b[1])); s.appendChild(pre); }
        else if (k === 'chips') { var c = el('div', 'cs-chips'); b[1].forEach(function (x) { c.appendChild(el('span', '', x)); }); s.appendChild(c); }
        else if (k === 'flow') { var f = el('div', 'cs-flow'); b[1].forEach(function (x, i) { if (i) f.appendChild(el('i', '', '↓')); f.appendChild(el('span', '', x)); }); s.appendChild(f); }
        else if (k === 'table') {
          var w = el('div', 'cs-tw'), t = el('table'), th = el('thead'), tr = el('tr');
          b[1].forEach(function (x) { tr.appendChild(el('th', '', x)); }); th.appendChild(tr); t.appendChild(th);
          var tb = el('tbody'); b[2].forEach(function (r) { var q = el('tr'); r.forEach(function (x) { q.appendChild(el('td', '', x)); }); tb.appendChild(q); });
          t.appendChild(tb); w.appendChild(t); s.appendChild(w);
        } else if (k === 'img') {
          var fg = el('figure', 'cs-fig'), im = el('img'); im.src = b[1]; im.alt = b[2]; im.loading = 'lazy';
          im.onerror = function () { fg.remove(); };
          fg.appendChild(im); fg.appendChild(el('figcaption', '', b[2])); s.appendChild(fg);
        }
      });
      content.appendChild(s);
    });
    var ft = el('div', 'cs-foot');
    var a = el('a', 'pj-gh', 'Read the full README on GitHub →'); a.href = d.readme; a.target = '_blank'; a.rel = 'noopener'; ft.appendChild(a);
    if (d.live) { var l = el('a', 'pj-live'); l.href = d.live; l.target = '_blank'; l.rel = 'noopener'; l.appendChild(el('i')); l.appendChild(document.createTextNode('Live demo')); ft.appendChild(l); }
    content.appendChild(ft);
    panel.scrollTop = 0;
  }
  function open(id, btn) { lastBtn = btn; render(id); modal.hidden = false; document.body.classList.add('cs-open'); requestAnimationFrame(function () { modal.classList.add('on'); panel.focus(); }); }
  function close() { modal.classList.remove('on'); document.body.classList.remove('cs-open'); setTimeout(function () { modal.hidden = true; }, 220); if (lastBtn) lastBtn.focus(); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-case]'); if (b) { open(b.getAttribute('data-case'), b); return; }
    if (e.target.closest('[data-close]')) close();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });
})();
