# Knowledge base for the resume chatbot.
# Source of truth: Deepak Kumar's resume ONLY. Each "##" section is one retrievable chunk.
# To update the chatbot, edit this file and restart the server.

## Profile and summary
Keywords: who, about yourself, introduce, background, resume, cv, summary, overview, tell me, role, what do you do, deepak, profile, person, information, info, detail
Deepak Kumar is an AI/ML Engineer (the headline on his resume). He builds production AI systems: real-time dispatch optimisers, on-call agents that debug live incidents, and fine-tuned LLMs, shipped with FastAPI, Docker and CI/CD.
Work: AI/ML Engineer Intern at Fairdeal.market (06/2026 – 11/2026) and Data Scientist Intern at Learnbay Pvt. Ltd. (12/2025 – 03/2026).
At Fairdeal.market he built a minute-by-minute OR-Tools dispatch optimiser handling 3,300+ orders/day, and an RCA investigator (Hawkeye) that debugs live production incidents without exposing real customer data.
He is hands-on with LLM fine-tuning (LoRA, DPO), RAG, agentic AI and MLOps, using Python, FastAPI, MongoDB, Docker and CI/CD.
Education: B.Tech in Computer Science (2023 – 2026, CGPA 8.0 / 10) and a Diploma in Electronics Engineering (2019 – 2022).
He is open to AI/ML and SDE (software development engineer) roles.

## Contact details and links
Keywords: contact, email, reach, hire, phone, number, call, linkedin, github, profile, social, connect, resume, resume link, cv, download, pdf, link, links, portfolio
Email: [deepakkumar.blyy@gmail.com](mailto:deepakkumar.blyy@gmail.com)
Phone: [+91 79021 86774](tel:+917902186774)
LinkedIn: [linkedin.com/in/its-deepak-kumar](https://linkedin.com/in/its-deepak-kumar)
GitHub: [github.com/Iamdeepaksaxena](https://github.com/Iamdeepaksaxena)
Resume (PDF, English): [Download Deepak's resume](assets/Deepak_Kumar_Resume.pdf)
He is open to AI/ML and SDE roles.

## All projects and links
Keywords: project, projects, portfolio, work, built, repos, repositories, github, links, all, list, show, shipped
Deepak has six projects on his portfolio:
1. LaYRA - fine-tuned TinyLlama-1.1B for agriculture with DAPT, SFT and DPO (LoRA). Code: his GitHub profile [github.com/Iamdeepaksaxena](https://github.com/Iamdeepaksaxena)
2. TravelMind - multi-agent AI travel planner (4 parallel LangGraph agents). [Live demo](https://travel-mind-multi-agent-ai-travel-p.vercel.app) and [code](https://github.com/Iamdeepaksaxena/TravelMind-Multi-Agent-AI-Travel-Planner)
3. JobFlow (repo: JobHunt) - AI job-hunting orchestrator for Claude Code. [Code](https://github.com/Iamdeepaksaxena/JobHunt)
4. Fact-Checking Web App - AI "truth layer" that verifies claims in PDFs against live web data. [Code](https://github.com/Iamdeepaksaxena/Fact-Checking-Web-App)
5. Customer Churn Prediction - end-to-end ML + MLOps pipeline. [Code](https://github.com/Iamdeepaksaxena/Customer-Churn-Prediction-MLOps)
6. Advanced Movie Recommendation Engine - RAG-based explainable movie suggestions. [Code](https://github.com/Iamdeepaksaxena/Advanced-Movie-Recommendation-Engine)

## Work experience overview
Keywords: experience, work, job, jobs, career, company, companies, employer, internship, interns, intern, history, timeline, where worked
Deepak has two roles on his resume, both internships.
1) AI/ML Engineer Intern at Fairdeal.market, 06/2026 – 11/2026.
2) Data Scientist Intern at Learnbay Pvt. Ltd., 12/2025 – 03/2026.

## Fairdeal.market - Hawkeye AI on-call agent
Keywords: fairdeal, hawkeye, rca, root cause, incident, debugging, on-call, pii, masking, mongodb, grafana, playbooks, achievements, impact
At Fairdeal.market (AI/ML Engineer Intern, 06/2026 – 11/2026), Deepak reduced manual RCA (root cause analysis) investigation effort by 70% by building Hawkeye, an AI on-call agent that traces root causes across MongoDB, Grafana and backend code, with 8-type PII masking and GitHub-PR playbooks.

## Fairdeal.market - real-time dispatch optimisation
Keywords: fairdeal, dispatch, rider, assignment, auto-assignment, routing, vrp, or-tools, ortools, osrm, fastapi, optimisation, optimization, warehouses, orders, sla, achievements, impact
At Fairdeal.market, Deepak raised rider auto-assignment from 34% to ~97% (18 warehouses, 3,300+ orders/day) by rebuilding real-time dispatch with FastAPI, OR-Tools VRP and OSRM, re-planning every minute under SLA.

## Fairdeal.market - SKU data entry OCR pipeline
Keywords: fairdeal, sku, ocr, rapidocr, onnx, claude, vision, bedrock, aws, agents, product data, photos, data entry, automation, achievements, impact
At Fairdeal.market, Deepak cut SKU data entry from 30 minutes to under 5 seconds by building a RapidOCR/ONNX pipeline with 4 parallel Claude vision agents on AWS Bedrock that extract product data from photos.

## Fairdeal.market - ordering tier prediction model
Keywords: fairdeal, lightgbm, prediction, tier, classification, machine learning, model, shops, features, orders, macro-f1, f1, fastapi, serving
At Fairdeal.market, Deepak predicted the next-month ordering tier (5 classes) for 14.9K shops by training a class-weighted LightGBM on 28 features from 361K+ orders, served via FastAPI. The resume does not state the macro-F1 score for this model.

## Learnbay - customer churn model
Keywords: learnbay, churn, xgboost, roc-auc, auc, recall, precision, benchmarking, models, knn, svc, logistic regression, decision tree, random forest, data scientist, achievements, accuracy
At Learnbay Pvt. Ltd. (Data Scientist Intern, 12/2025 – 03/2026), Deepak achieved 94.08% ROC-AUC, 82.13% recall and 89.47% precision on customer churn by benchmarking 6 tuned, cross-validated models (KNN, SVC, Logistic Regression, Decision Tree, Random Forest, XGBoost) and selecting XGBoost.

## Learnbay - MLOps automation
Keywords: learnbay, mlops, dvc, mlflow, docker, flask, github actions, ci/cd, cicd, automation, pipeline, workflow, api
At Learnbay, Deepak shortened manual ML preparation time by 30% by automating workflows with DVC and MLflow, and by shipping a Dockerised Flask API through GitHub Actions CI/CD.

## Project LaYRA - overview and training
Keywords: project, projects, layra, llm, fine-tuning, finetuning, tinyllama, lora, peft, trl, dpo, sft, dapt, agriculture, gpu, tesla t4, dataset, training, language model
LaYRA (Language Model for Yield Reasoning in Agriculture) is a project built with TinyLlama, HF Transformers, PEFT (LoRA), TRL and DPO. Deepak fine-tuned TinyLlama-1.1B for agriculture using a three-stage pipeline: DAPT, SFT and DPO, with LoRA on dual Tesla T4 GPUs. It was trained on 25,000+ samples (10K DAPT + 15K SFT) and a custom 908-pair preference dataset.

## Project LaYRA - results
Keywords: layra, results, evaluation, metrics, reward accuracy, rouge, bertscore, semantic similarity, dpo, alignment, improvement
In LaYRA, aligning the model with DPO reached 91.67% reward accuracy. It was evaluated with ROUGE-1/2/L and BERTScore F1, improving semantic similarity from 0.45 to 0.82 BERTScore F1 after DPO.

## Project TravelMind - overview and results
Keywords: project, projects, travelmind, travel, planner, multi-agent, agents, langgraph, groq, fastapi, rest api, postgresql, flights, hotels, weather, currency, trip, refusals, plans, grounded
TravelMind is a Multi-Agent AI Travel Planner built with LangGraph, Groq, FastAPI, REST API, PostgreSQL, Docker, CI/CD, Jenkins, SonarQube and pytest. Deepak built a grounded AI trip planner with 4 parallel LangGraph agents integrating real flight, hotel, weather and currency APIs through FastAPI, achieving 98.7% complete plans (77/78) and 95% correct refusals (19/20).

## Project TravelMind - CI/CD and testing
Keywords: travelmind, ci/cd, cicd, jenkins, sonarqube, docker, tests, testing, pytest, automated tests, pipeline, releases, quality
For TravelMind, Deepak established a Jenkins + SonarQube CI/CD pipeline with Docker and 373 automated tests passing on every build to ensure reliable releases.

## Project Fact-Checking Web App
Keywords: project, projects, fact-checking, fact checking, facts, claims, truth layer, pdf, streamlit, openai, web search, verification, verified, inaccurate, false, hallucination, misinformation
Fact-Checking Web App (an AI "Truth Layer") is a Streamlit app built with Python, OpenAI/LLM-based extraction and PyPDF2. The user uploads a PDF; the app extracts factual claims (statistics, dates, financial figures, technical claims), cross-checks them against live web data and classifies each as Verified, Inaccurate (partially correct or outdated) or False (no supporting evidence), then shows a structured report. It aims to catch outdated or hallucinated claims in marketing or informational content. Code: [github.com/Iamdeepaksaxena/Fact-Checking-Web-App](https://github.com/Iamdeepaksaxena/Fact-Checking-Web-App).

## Project Customer Churn Prediction - end-to-end MLOps
Keywords: project, projects, churn, customer churn, mlops, dvc, mlflow, docker, flask, github actions, ci/cd, pipeline, xgboost, random forest, knn, svc, logistic regression, decision tree, telecom, retraining
Customer Churn Prediction is an end-to-end Machine Learning + MLOps project that predicts whether a customer is likely to churn. It covers data ingestion and validation, preprocessing, feature engineering, model training and comparison (KNN, SVC, Logistic Regression, Decision Tree, Random Forest, XGBoost), evaluation, experiment tracking with MLflow, a reproducible pipeline with DVC, CI/CD with GitHub Actions, containerisation with Docker and deployment through a Flask API. The pipeline was retrained after 10 months to validate that the MLOps setup works. Code: [github.com/Iamdeepaksaxena/Customer-Churn-Prediction-MLOps](https://github.com/Iamdeepaksaxena/Customer-Churn-Prediction-MLOps).

## Project TravelMind - live demo
Keywords: travelmind, live, demo, deployed, vercel, link, website
TravelMind has a [live demo](https://travel-mind-multi-agent-ai-travel-p.vercel.app) and its code is at [github.com/Iamdeepaksaxena/TravelMind-Multi-Agent-AI-Travel-Planner](https://github.com/Iamdeepaksaxena/TravelMind-Multi-Agent-AI-Travel-Planner).

## Project JobFlow - AI job-hunting orchestrator
Keywords: project, projects, jobflow, jobhunt, job hunt, job search, orchestrator, claude code, agentic, playwright, linkedin, naukri, wellfound, foundit, instahyre, excel, hr emails, automation
JobFlow (repository name JobHunt) is an AI job-hunting orchestrator for Claude Code. Given a resume and the user's preferences, Claude Code drives LinkedIn (jobs and hiring posts), Naukri, Wellfound, Foundit and Instahyre live in a browser rather than using a fixed scraper, keeps only the jobs that fit, writes them to an Excel tracker with apply links, and finds HR and team emails for each company, checking likely addresses against the company's mail server. Small fixed Python tools handle logins, the browser (Playwright), Excel and email checks. It never applies to jobs, sends emails, messages anyone, or types or stores passwords. Code: [github.com/Iamdeepaksaxena/JobHunt](https://github.com/Iamdeepaksaxena/JobHunt).

## Project Movie Recommendation Engine
Keywords: project, projects, movie, movies, recommendation, recommender, rag, langchain, openai, gpt-4o-mini, huggingface, embeddings, chroma, gradio, semantic search, explainable
Advanced Movie Recommendation Engine is a Retrieval-Augmented Generation (RAG) app that gives context-aware, explainable movie suggestions from natural-language requests. It is built with LangChain, OpenAI GPT-4o-mini for reasoning, HuggingFace embeddings with a Chroma vector store for semantic search, and a Gradio interface, working directly from a movies.csv dataset. Code: [github.com/Iamdeepaksaxena/Advanced-Movie-Recommendation-Engine](https://github.com/Iamdeepaksaxena/Advanced-Movie-Recommendation-Engine).

## Technical skills - programming and data
Keywords: skills, skill, technical, technologies, tech stack, stack, tools, languages, programming, python, sql, pandas, numpy, postgresql, dsa, data structures, algorithms
Programming & Data: Python, SQL, Pandas, NumPy, PostgreSQL, Data Structures & Algorithms.

## Technical skills - machine learning and AI
Keywords: skills, skill, technical, technologies, tech stack, ml, machine learning, deep learning, scikit-learn, tensorflow, lightgbm, nlp, transformers, cnn, rnn, lstm, neural networks
ML & AI: Scikit-learn, TensorFlow, LightGBM, NLP, Transformers, CNNs, RNNs, LSTMs.

## Technical skills - generative and agentic AI
Keywords: skills, skill, technical, technologies, genai, generative, agentic, llm, claude, claude code, agent sdk, hugging face, langchain, langgraph, rag, multi-agent, prompt engineering, tool calling, lora, dpo, peft
Generative & Agentic AI: Claude Code, Claude Agent SDK, Hugging Face, LangChain, LangGraph, RAG, Multi-Agent Systems, Agentic AI, Prompt Engineering, Tool Calling, LoRA, DPO, PEFT.

## Technical skills - optimisation and backend
Keywords: skills, skill, technical, technologies, backend, optimisation, optimization, or-tools, vrp, osrm, fastapi, flask, mongodb, rest apis, api, database
Optimization & Backend: Google OR-Tools (VRP), OSRM, FastAPI, Flask, MongoDB, REST APIs.

## Technical skills - cloud and DevOps
Keywords: skills, skill, technical, technologies, cloud, devops, aws, ec2, s3, iam, bedrock, sagemaker, docker, mlflow, dvc, git, github, linux, github actions, jenkins, sonarqube, ci/cd, cicd, mlops
Cloud & DevOps: AWS (EC2, S3, IAM, Bedrock, SageMaker), Docker, MLflow, DVC, Git, GitHub, Linux, GitHub Actions, Jenkins, SonarQube, CI/CD.

## Education - B.Tech
Keywords: education, study, studied, degree, btech, b.tech, bachelor, college, university, cgpa, graduation, qualification, academic, computer science
Bachelor of Technology in Computer Science from Dr. A. P. J. Abdul Kalam Technical University, 2023 – 2026. CGPA: 8.0 / 10.

## Education - Diploma
Keywords: education, study, studied, diploma, polytechnic, electronics, percentage, marks, qualification, academic, pilibhit
Diploma in Electronics Engineering from Government Polytechnic Pilibhit, 2019 – 2022. Percentage: 77.74%.

## Certifications and extracurricular
Keywords: certification, certifications, certificate, certificates, course, courses, ibm, hackerrank, star, stars, extracurricular, achievements, coding profile
HackerRank: 5 Star (SQL), 4 Star (Python). Machine Learning and Deep Learning – IBM. Data Science Methodology – IBM.
