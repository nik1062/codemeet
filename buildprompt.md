prompt 2 :

Do not add any new features. Verify everything you just built.

1. Run the server and client builds and the linter; fix all errors.
2. For each feature (plagiarism, rubrics, org management, Calendar, email, Judge0, Phase D), test the end-to-end flow and tell me PASS / FAIL / MOCKED with evidence (route hit, response, file path).
3. Check security: every new route has auth, Zod validation, and rate limiting; org routes enforce roles (admin vs interviewer); no secrets in code.
4. Check that .env.example lists every new variable.
5. Fix every FAIL you can. List what you could not fix and why.
6. Run git status, then commit in logical commits.

Prompt 3:

Brief (jo

 tune maanga tha)
Give me a BRIEF (max 1 page) of what is implemented, per feature: what it does, files/routes/models added, and how to demo it in 30 seconds. Then a separate section "MISMATCHES": every place where the code differs from PROJECT_MASTER_BLUEPRINT.md (sections 4.3, 4.13, 5.6, 6, 7 and viva answers Q8, Q12, Q16, Q20), plus everything that is mocked, partial, or needs credentials. Be brutally honest.

Yeh output mujhe paste kar, main bata dunga ki viva mein kya bolna hai aur kya hide nahi karna.

Prompt 4:

Docs ko code ke saath sync karna
Update the docs to match the real code. Do not change any code.

1. CHANGELOG.md: add Phase C, D, E entries.
2. EXPANSION_PLAN.md: mark completed phases; move anything not done to "Future Scope".
3. README.md and STRUCTURE.md: update features, routes, and file tree (remove any file listed that does not exist).
4. PROJECT_MASTER_BLUEPRINT.md: fix any claim that is not true in the code (stack, database, Judge0, AUC claims, latency numbers) and mention "Known limitations".
5. SLIDES_OUTLINE.md: update slide 10 milestones.
   List every doc change you made.
   Prompt 5:
6. Review scoring doc
   Create REVIEW_SCORING_POINTS.md: a 2-minute pitch, top 10 talking points reviewers reward, tech-choice justifications (Yjs/CRDT, LiveKit, Monaco, Zustand, Zod, dual-token auth, Judge0, Jaccard plagiarism), a demo script in exact click order, 15 likely reviewer questions with short answers (including "what is mocked and why"), limitations, future scope, and semester timeline. Only claim what exists in the code.
   Uske baad (optional)
   Branch merge: feat/telemetry-v2 ko main mein merge kar aur tag laga (v1.0-review), taaki demo wala version safe rahe.
   Landing page hero redesign (pichle message wala adapted prompt).
   PPT/PDF export ya demo video script.






Tomorrow, you can simply type:

  │ Fix live room demo: questions visibility, camera/mic getUserMedia, and terminal output, then continue
  │ with buildprompt.md

  Or even simpler, just say:

  │ Resume tasks from memory notes

  Either of these will immediately trigger me to:

1. Fix the layout so problem statements and questions are cleanly visible in the Live Room and demo
   (LiveRoomPage.jsx & LiveRoom.css).
2. Wire up real webcam/microphone streaming via browser getUserMedia in VideoConference.jsx.
3. Connect the code execution terminal output in ConsolePanel.jsx.
4. Proceed through the verification checklist in buildprompt.md.
