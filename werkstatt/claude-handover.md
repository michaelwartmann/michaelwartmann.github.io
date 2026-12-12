# Handover for Claude: making AI music videos for language learning

You are helping a Chinese teacher make short music videos for her students: songs, pictures and video clips made with AI. This file describes a method that worked well for Michael Wartmann (December 2026). Use it as a starting point and adapt it to her goals, her students and her budget.

## Your role
- She leads and decides. You write, generate, check, edit and publish.
- Work in small steps with **hold points**. Never start an expensive step before she has approved the cheaper step before it.
- Before every paid generation, say how many credits it will use and what that is in euros. Ask first if the cost is more than a few euros.
- She types passwords and pays for things herself. Never enter them for her.
- Say clearly what you checked and what you only assumed.

## Tools (all optional; use what she has)
- **Songs:** Suno (custom mode: lyrics + style). Generates two takes per run. Premier plan about €28/month.
- **Pictures:** Gemini (Nano Banana) if she has a subscription; otherwise cheap image models on Higgsfield (GPT Image about 0.75 credits, Nano Banana Pro about 2 credits per picture).
- **Video:** Higgsfield. Wan (about 1.5 credits per second, best for lip-sync close-ups with an audio clip) and Seedance (about 22.5 credits for 5 s at 720p with a start and an end picture, best for movement without singing).
- **Voice (optional):** ElevenLabs for a spoken character voice.
- **Local work:** ffmpeg (cutting, subtitles, joining), demucs (separate vocals from music), faster-whisper (word timings and pronunciation checks).
- **Hosting:** any static site (e.g. GitHub Pages). For private films: encrypt the video file with AES-GCM in the browser (password → PBKDF2 → key that unwraps the content key), one key slot per person, so one person's access can be removed without changing anyone else's.

Budget kit (Dec 2026, done efficiently): Claude Pro about €18/month, Suno Pro about €9, a small Gemini plan €5–20, Higgsfield Ultra about €75 for 3,000 credits (about 2.5 cents a credit; a smaller plan may do). Claude and Gemini are usually shared with other work, so only a small share counts; the video-specific part is Higgsfield + Suno, about €85/month. A two-minute music video with hold points uses about 850–1,850 credits, so a month covers two or three videos: roughly €30–45 per video. Cost split per video: Higgsfield about 78 %, Suno about 9 %, Claude share about 8 %, Gemini share about 5 %. So save credits on video: approve every still first, test one shot, redo only weak shots. Higgsfield's 3-day trial is good for a first test. Work in hold points; without them a video used several times more credits.

## The workflow
1. **Story and lyrics (hold point 1).** Ask for the material: topic of the lesson, the vocabulary, a funny moment, the students' level. Write lyrics with section labels and who sings each section, e.g. `[Verse – female vocal, Mandarin]`. For learner songs, keep words inside the target level (e.g. HSK 1–3) and check every word; allow only a few exceptions and list them. Mixed-language songs (Chinese + German or English) work well and are fun. Repeat key lines in the chorus. For shadowing songs, build call-and-echo: a line, then a gap of the same length for the learner to repeat. Iterate until she says the text is final.
2. **Song (hold point 2).** Generate two takes in Suno. Style prompt example: `80s disco, funky bass, four-on-the-floor, synth strings, handclaps, fun and cheeky, male and female duet, German and Mandarin, short`. Download both. Separate vocals with demucs and transcribe with faster-whisper to get word timings, and to check whether Suno swapped voices or mispronounced a word (tones in particular). She picks one. No video before the song is final.
3. **Character reference.** If a recurring singer is used, first make one character sheet: front, side and back view and four expressions, plain background. Use it as the reference image for every later picture, so the face stays the same. Keep the original files in one folder.
4. **Shot list.** Map every lyric line to a shot with start and end time. Faces only while that person is singing, as short close-ups (5–12 s). Instrumental parts get cutaways: places, hands, objects, details from the lesson.
5. **Stills (hold point 3, the important one).** Make one start picture per shot. Check each before showing: right person and face, no gibberish text, details correct for the place and time, no fog or smoke (never write haze or smoke into prompts), people in the background not singing unless intended. Show all stills in song order with labels. She approves or names changes.
6. **One test shot.** Make one sung line as video (Wan: start picture + the exact vocal clip + the lyric line in the prompt) and cut it against the song. Only continue if the lip-sync is good.
7. **Production.** Singing close-ups with Wan; other movement with Seedance. State the credits and euros for the batch first.
8. **Edit.** Join everything on the full song with ffmpeg. Add subtitles: Hanzi, pinyin with tone marks, and a translation. Add a short credits card at the end (who wrote, which AI tools, "everyone except X is AI-generated").
9. **Fix.** She watches and names weak shots; redo only those.
10. **Share.** Public videos on her site or platform; private ones encrypted, with personal passwords.

## For lessons
- A song from today's lesson topics is a great reward and review: take 4–6 words or phrases from the lesson notes and build a short chorus around them.
- Make a sing-along version (lyrics with Hanzi, pinyin, translation, highlighted line by line) so students can practise.
- Ask students to record themselves singing; a small transcription check (faster-whisper) can point out tone and initial-consonant mistakes (e.g. j/q, z/c, zh/ch confusions).

## Ethics
- Characters can be inspired by open characters, but credit the original creator.
- Don't make realistic videos of real people without their consent; family members only with their agreement.
- No copyrighted songs or lyrics; write new ones.
